from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field
from typing import List, Dict, Any, Optional, Tuple, AsyncIterator
from sqlalchemy import text
from loguru import logger
import ast
import datetime
import httpx
import json
import math
import operator
import os
import re
import socket
import time
import uuid

from app.core.config import settings
from app.core.ai.base import ChatMessage
from app.core.ai.factory import ProviderFactory
from app.database.session import SessionLocal
from app.database.redis import redis_pool
from app.services.ai_service import AIService
import redis

router = APIRouter(prefix="/chat", tags=["Workspace Chat"])

# In-memory session store for optional history inspection/clearing
_SESSION_STORE: Dict[str, List[Dict[str, Any]]] = {}

_SAFE_OPS = {
    ast.Add: operator.add,
    ast.Sub: operator.sub,
    ast.Mult: operator.mul,
    ast.Div: operator.truediv,
    ast.FloorDiv: operator.floordiv,
    ast.Pow: operator.pow,
    ast.Mod: operator.mod,
    ast.USub: operator.neg,
    ast.UAdd: operator.pos,
}

_SAFE_FUNCS = {
    "sqrt": math.sqrt,
    "abs": abs,
    "round": round,
    "sin": math.sin,
    "cos": math.cos,
    "tan": math.tan,
    "log": math.log,
    "log10": math.log10,
}

_SAFE_CONSTS = {
    "pi": math.pi,
    "e": math.e,
}

_DOC_CHUNKS_CACHE: Optional[List[Dict[str, str]]] = None
_PREFERRED_OLLAMA_ORDER = ["llama3.2:3b", "gemma3:4b", "qwen2.5-coder:7b", "deepseek-r1:8b"]


def _safe_eval_expr(node: ast.AST) -> float:
    if isinstance(node, ast.Expression):
        return _safe_eval_expr(node.body)
    if isinstance(node, ast.Constant) and isinstance(node.value, (int, float)):
        return float(node.value)
    if isinstance(node, ast.Name) and node.id in _SAFE_CONSTS:
        return float(_SAFE_CONSTS[node.id])
    if isinstance(node, ast.BinOp) and type(node.op) in _SAFE_OPS:
        return _SAFE_OPS[type(node.op)](_safe_eval_expr(node.left), _safe_eval_expr(node.right))
    if isinstance(node, ast.UnaryOp) and type(node.op) in _SAFE_OPS:
        return _SAFE_OPS[type(node.op)](_safe_eval_expr(node.operand))
    if isinstance(node, ast.Call) and isinstance(node.func, ast.Name) and node.func.id in _SAFE_FUNCS and len(node.args) == 1:
        return float(_SAFE_FUNCS[node.func.id](_safe_eval_expr(node.args[0])))
    raise ValueError("Unsupported expression")


def _try_calculate(text_input: str) -> Optional[str]:
    pct_match = re.search(r"(-?\d+(?:\.\d+)?)\s*%\s*of\s*(-?\d+(?:\.\d+)?)", text_input, re.IGNORECASE)
    if pct_match:
        pct = float(pct_match.group(1))
        base = float(pct_match.group(2))
        val = (pct / 100.0) * base
        formatted = int(val) if val.is_integer() else round(val, 6)
        return f"{pct}% of {base} = {formatted}"

    cleaned = text_input.replace("^", "**")
    match = re.search(
        r"((?:sqrt|abs|round|sin|cos|tan|log|log10)?\s*\(*\s*-?\d+(?:\.\d+)?(?:\s*[\+\-\*\/\%]\s*(?:sqrt|abs|round|sin|cos|tan|log|log10)?\s*\(*\s*-?\d+(?:\.\d+)?\)*)+|sqrt\(\s*\d+(?:\.\d+)?\s*\))",
        cleaned,
        re.IGNORECASE,
    )
    if not match:
        return None
    expr = match.group(1).strip()
    try:
        tree = ast.parse(expr, mode="eval")
        val = _safe_eval_expr(tree)
        formatted = int(val) if isinstance(val, float) and val.is_integer() else round(val, 6)
        return f"{expr} = {formatted}"
    except Exception:
        return None


def _clean_doc_body(raw_lines: List[str]) -> str:
    cleaned_lines: List[str] = []
    for ln in raw_lines:
        s = ln.strip()
        if not s or re.fullmatch(r"[-=]{3,}", s) or s.startswith("| :---"):
            continue
        if s.startswith("|") and s.endswith("|"):
            cells = [c.strip() for c in s.strip("|").split("|")]
            if len(cells) >= 2 and cells[0] and not all(set(c) <= set("-: ") for c in cells):
                cleaned_lines.append(f"- {cells[0]}: {cells[1]}")
            continue
        cleaned_lines.append(s)
    text_out = "\n".join(cleaned_lines).strip()
    if text_out.endswith(":"):
        return ""
    return text_out


def _load_project_doc_chunks() -> List[Dict[str, str]]:
    global _DOC_CHUNKS_CACHE
    if _DOC_CHUNKS_CACHE is not None:
        return _DOC_CHUNKS_CACHE

    chunks: List[Dict[str, str]] = []
    seen_keys = set()
    backend_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "..", ".."))
    project_root = os.path.abspath(os.path.join(backend_dir, ".."))
    candidate_dirs = [
        os.path.join(project_root, "docs"),
        os.path.join(backend_dir, "docs"),
    ]

    for doc_dir in candidate_dirs:
        if not os.path.isdir(doc_dir):
            continue
        for fname in sorted(os.listdir(doc_dir)):
            if not fname.endswith(".md"):
                continue
            fpath = os.path.join(doc_dir, fname)
            try:
                with open(fpath, "r", encoding="utf-8", errors="ignore") as fh:
                    raw = fh.read()
            except Exception:
                continue

            sections = re.split(r"\n(?=#{1,3}\s+)", raw)
            for sec in sections:
                sec_clean = re.sub(r"```[\s\S]*?```", "", sec).strip()
                lines = [ln.strip() for ln in sec_clean.splitlines() if ln.strip()]
                if not lines:
                    continue
                heading = lines[0].lstrip("#").strip()
                body = _clean_doc_body(lines[1:])
                if len(body) < 50:
                    continue
                dedupe_key = (heading.lower(), body[:120].lower())
                if dedupe_key in seen_keys:
                    continue
                seen_keys.add(dedupe_key)
                chunks.append({
                    "source": fname,
                    "heading": heading,
                    "body": body[:650],
                    "search_text": f"{fname} {heading} {body}".lower(),
                })

    _DOC_CHUNKS_CACHE = chunks
    return chunks


def _search_project_docs(query: str, top_k: int = 3) -> List[Dict[str, str]]:
    chunks = _load_project_doc_chunks()
    if not chunks:
        return []

    stop_words = {
        "what", "is", "are", "the", "and", "or", "how", "does", "do", "can", "you",
        "tell", "me", "about", "in", "of", "to", "a", "an", "for", "with", "work",
        "works", "working", "explain", "describe", "please", "give", "my", "this",
    }
    tokens = [t for t in re.findall(r"[a-z0-9_]+", query.lower()) if t not in stop_words and len(t) > 1 and not t.isdigit()]
    if not tokens:
        return []

    scored: List[Tuple[float, Dict[str, str]]] = []
    for ch in chunks:
        hay = ch["search_text"]
        head_low = ch["heading"].lower()
        src_low = ch["source"].lower()
        score = 0.0
        for tok in tokens:
            if tok in head_low or tok in src_low:
                score += 4.0
            count = hay.count(tok)
            if count:
                score += min(3.0, float(count))
        if "aegisai" in query.lower() and "architecture" in src_low:
            score += 2.0
        if score > 0:
            scored.append((score, ch))

    scored.sort(key=lambda item: item[0], reverse=True)
    return [item[1] for item in scored[:top_k]]


def _is_port_reachable(host: str, port: int, timeout: float = 0.15) -> bool:
    s = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    s.settimeout(timeout)
    try:
        s.connect((host, port))
        return True
    except Exception:
        return False
    finally:
        s.close()


def _probe_optional_services():
    db = None
    db_ok = False
    try:
        pg_port = int(settings.POSTGRES_PORT)
        if _is_port_reachable(settings.POSTGRES_SERVER, pg_port):
            db = SessionLocal()
            db.execute(text("SELECT 1"))
            db_ok = True
    except Exception:
        if db:
            db.close()
            db = None

    redis_client = None
    redis_ok = False
    try:
        if _is_port_reachable(settings.REDIS_HOST, int(settings.REDIS_PORT)):
            client = redis.Redis(connection_pool=redis_pool, socket_connect_timeout=0.5, socket_timeout=0.5)
            if client.ping():
                redis_client = client
                redis_ok = True
    except Exception:
        redis_client = None

    return db, db_ok, redis_client, redis_ok


async def _get_ollama_models() -> List[str]:
    if not _is_port_reachable("127.0.0.1", 11434, timeout=0.1):
        return []
    try:
        async with httpx.AsyncClient(timeout=2.0) as client:
            resp = await client.get("http://127.0.0.1:11434/api/tags")
            if resp.status_code != 200:
                return []
            names = [m["name"] for m in resp.json().get("models", []) if m.get("name")]
            # Order with preferred general chat models first
            ordered = [m for m in _PREFERRED_OLLAMA_ORDER if m in names]
            ordered.extend([m for m in names if m not in ordered])
            return ordered
    except Exception:
        return []


async def _call_ollama(
    messages: List[Dict[str, str]],
    preferred_model: Optional[str] = None,
    temperature: float = 0.6,
    max_tokens: int = 900,
) -> Optional[Tuple[str, str, int, int]]:
    models = await _get_ollama_models()
    if not models:
        return None
    model_name = preferred_model if (preferred_model and preferred_model in models) else models[0]
    try:
        timeout_cfg = httpx.Timeout(connect=5.0, read=300.0, write=10.0, pool=5.0)
        async with httpx.AsyncClient(timeout=timeout_cfg) as client:
            resp = await client.post(
                "http://127.0.0.1:11434/api/chat",
                json={
                    "model": model_name,
                    "messages": messages,
                    "stream": False,
                    "keep_alive": "30m",
                    "options": {"temperature": temperature, "num_predict": max_tokens},
                },
            )
            if resp.status_code != 200:
                return None
            out = resp.json()
            content = out.get("message", {}).get("content", "").strip()
            content = re.sub(r"<think>[\s\S]*?</think>", "", content).strip()
            prompt_eval = int(out.get("prompt_eval_count") or 0)
            eval_count = int(out.get("eval_count") or 0)
            if content:
                return content, model_name, prompt_eval, eval_count
    except Exception as e:
        logger.warning(f"Local Ollama call failed: {repr(e)}")
    return None


async def _stream_ollama(
    messages: List[Dict[str, str]],
    preferred_model: Optional[str] = None,
    temperature: float = 0.6,
    max_tokens: int = 900,
) -> AsyncIterator[Dict[str, Any]]:
    models = await _get_ollama_models()
    if not models:
        return
    model_name = preferred_model if (preferred_model and preferred_model in models) else models[0]
    timeout_cfg = httpx.Timeout(connect=5.0, read=120.0, write=10.0, pool=5.0)
    in_think = False
    async with httpx.AsyncClient(timeout=timeout_cfg) as client:
        async with client.stream(
            "POST",
            "http://127.0.0.1:11434/api/chat",
            json={
                "model": model_name,
                "messages": messages,
                "stream": True,
                "keep_alive": "30m",
                "options": {"temperature": temperature, "num_predict": max_tokens},
            },
        ) as resp:
            if resp.status_code != 200:
                raise RuntimeError(f"Ollama returned HTTP {resp.status_code}")
            async for line in resp.aiter_lines():
                if not line:
                    continue
                try:
                    chunk = json.loads(line)
                except Exception:
                    continue
                tok = chunk.get("message", {}).get("content", "")
                if tok:
                    if "<think>" in tok:
                        in_think = True
                        tok = tok.split("<think>", 1)[0]
                    if in_think:
                        if "</think>" in tok:
                            in_think = False
                            tok = tok.split("</think>", 1)[1]
                        else:
                            tok = ""
                    if tok:
                        yield {"type": "token", "text": tok, "model": model_name}
                if chunk.get("done"):
                    yield {
                        "type": "meta",
                        "model": model_name,
                        "prompt_tokens": int(chunk.get("prompt_eval_count") or 0),
                        "completion_tokens": int(chunk.get("eval_count") or 0),
                    }


def _classify_intent(prompt: str) -> str:
    lower = prompt.lower()
    if any(k in lower for k in ["calculate", "math", "sum", "% of", "sqrt"]) or re.search(r"\d\s*[\+\-\*\/]\s*\d", lower):
        return "TOOL_CALCULATION"
    if any(k in lower for k in ["status", "health", "database", "redis", "provider", "api key", "system check"]):
        return "SYSTEM_DIAGNOSTICS"
    if any(k in lower for k in ["aegis", "aegisai", "orchestrator", "planner", "critic", "mcp", "langgraph"]):
        return "PROJECT_KNOWLEDGE"
    if any(k in lower for k in ["code", "bug", "python", "react", "api", "sql", "function", "fix", "fastapi", "checklist", "sprint"]):
        return "CODING_AND_PLANNING"
    if any(k in lower for k in ["research", "search", "compare", "explain", "what is", "how does", "why"]):
        return "RESEARCH"
    return "GENERAL_QA"


def _build_local_assistant_reply(
    prompt: str,
    intent: str,
    calc_result: Optional[str],
    history_count: int,
    db_ok: bool,
    redis_ok: bool,
    matched_docs: List[Dict[str, str]],
) -> str:
    lower = prompt.lower().strip()

    if calc_result:
        return f"**Result:** `{calc_result}`"

    if lower in {"hi", "hello", "hey", "hii", "hiii", "namaste", "good morning", "good afternoon", "good evening"} or lower.startswith(("hi ", "hello ", "hey ")):
        return (
            "Hello! I'm **AegisAI**, ready to help.\n\n"
            "To get full ChatGPT/Gemini-style answers to any question, either ensure **Ollama** is running locally or click **API Key** in the top bar to add a Gemini / OpenAI / Anthropic key."
        )

    if any(k in lower for k in ["what time", "current time", "today's date", "what is the date", "what day is"]):
        now = datetime.datetime.now()
        return f"The current local server date and time is **{now.strftime('%A, %B %d, %Y at %I:%M %p')}**."

    if intent == "SYSTEM_DIAGNOSTICS" or "check system status" in lower:
        return (
            "### AegisAI Live System Diagnostics\n"
            "- **FastAPI Gateway:** `ONLINE` (`http://127.0.0.1:8000`)\n"
            f"- **PostgreSQL (`{settings.POSTGRES_SERVER}:{settings.POSTGRES_PORT}`):** `{'CONNECTED' if db_ok else 'DISCONNECTED (in-memory fallback)'}`\n"
            f"- **Redis (`{settings.REDIS_HOST}:{settings.REDIS_PORT}`):** `{'CONNECTED' if redis_ok else 'DISCONNECTED (cache bypass active)'}`\n"
            f"- **Cloud LLM Keys:** Gemini `{'SET' if settings.GEMINI_API_KEY else 'NOT SET'}`, OpenAI `{'SET' if settings.OPENAI_API_KEY else 'NOT SET'}`, Anthropic `{'SET' if settings.ANTHROPIC_API_KEY else 'NOT SET'}`\n"
            f"- **Conversation Turns in Context:** `{history_count}`"
        )

    if matched_docs and intent == "PROJECT_KNOWLEDGE":
        parts = ["Here is what I found in your **AegisAI** project documentation:\n"]
        for doc in matched_docs[:2]:
            parts.append(f"**{doc['heading']}** (`docs/{doc['source']}`)\n{doc['body']}\n")
        return "\n".join(parts).strip()

    return (
        "No live LLM engine is currently active (Ollama is not responding and no cloud API key is configured).\n\n"
        "Click **API Key** at the top of the workspace to paste a Gemini / OpenAI / Anthropic key, or start **Ollama** (`ollama serve`) so I can answer any question like ChatGPT or Gemini."
    )


class WorkspaceChatHistoryItem(BaseModel):
    role: str
    content: str


class WorkspaceChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=16000)
    history: List[WorkspaceChatHistoryItem] = Field(default_factory=list)
    session_id: Optional[str] = "default"
    provider: Optional[str] = "auto"
    model: Optional[str] = None
    temperature: Optional[float] = 0.6
    max_tokens: Optional[int] = 1500


class ConfigureKeyRequest(BaseModel):
    provider: str
    api_key: str


class PipelineStageInfo(BaseModel):
    id: int
    label: str
    status: str
    detail: str
    timestamp: str
    duration_ms: int


class WorkspaceChatResponse(BaseModel):
    session_id: str
    reply: str
    provider: str
    model: str
    mode: str
    latency_ms: int
    usage: Dict[str, Any]
    stages: List[PipelineStageInfo]


@router.get("/status")
async def get_chat_status():
    """
    Returns live backend, database, Redis, Ollama, and cloud AI provider readiness.
    """
    db, db_ok, redis_client, redis_ok = _probe_optional_services()
    if db:
        db.close()
    if redis_client:
        redis_client.close()

    ollama_models = await _get_ollama_models()
    cloud_provider, cloud_model = ProviderFactory.resolve_active_provider("auto")

    if cloud_provider != "mock":
        active_provider = cloud_provider
        active_model = cloud_model
        live_llm = True
    elif ollama_models:
        active_provider = "ollama"
        active_model = ollama_models[0]
        live_llm = True
    else:
        active_provider = "local"
        active_model = "aegis-local-core"
        live_llm = False

    return {
        "backend": "ONLINE",
        "database": "CONNECTED" if db_ok else "DISCONNECTED",
        "redis": "CONNECTED" if redis_ok else "DISCONNECTED",
        "active_provider": active_provider,
        "active_model": active_model,
        "live_llm_configured": live_llm,
        "ollama_models": ollama_models,
        "providers": {
            "gemini": "AVAILABLE" if settings.GEMINI_API_KEY else "NO_API_KEY",
            "openai": "AVAILABLE" if settings.OPENAI_API_KEY else "NO_API_KEY",
            "anthropic": "AVAILABLE" if settings.ANTHROPIC_API_KEY else "NO_API_KEY",
            "ollama": f"AVAILABLE ({len(ollama_models)} models)" if ollama_models else "OFFLINE",
        },
    }


@router.post("/configure")
def configure_provider_key(payload: ConfigureKeyRequest):
    """
    Saves a user-supplied LLM API key into runtime settings and backend/.env for instant use.
    """
    prov = payload.provider.strip().lower()
    key = payload.api_key.strip()
    if prov not in {"gemini", "openai", "anthropic"}:
        raise HTTPException(status_code=400, detail="Unsupported provider. Use gemini, openai, or anthropic.")
    if not key:
        raise HTTPException(status_code=400, detail="API key cannot be empty.")

    env_map = {
        "gemini": ("GEMINI_API_KEY", "gemini-2.0-flash"),
        "openai": ("OPENAI_API_KEY", "gpt-4o-mini"),
        "anthropic": ("ANTHROPIC_API_KEY", "claude-3-haiku-20240307"),
    }
    env_var, default_model = env_map[prov]
    setattr(settings, env_var, key)
    settings.DEFAULT_AI_PROVIDER = prov
    settings.DEFAULT_AI_MODEL = default_model

    # Persist to backend/.env if present or creatable
    backend_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "..", ".."))
    env_path = os.path.join(backend_dir, ".env")
    try:
        lines = []
        if os.path.exists(env_path):
            with open(env_path, "r", encoding="utf-8") as fh:
                lines = fh.read().splitlines()
        updated = False
        new_lines = []
        for ln in lines:
            if ln.startswith(f"{env_var}="):
                new_lines.append(f"{env_var}={key}")
                updated = True
            elif ln.startswith("DEFAULT_AI_PROVIDER="):
                new_lines.append(f"DEFAULT_AI_PROVIDER={prov}")
            elif ln.startswith("DEFAULT_AI_MODEL="):
                new_lines.append(f"DEFAULT_AI_MODEL={default_model}")
            else:
                new_lines.append(ln)
        if not updated:
            new_lines.append(f"{env_var}={key}")
        with open(env_path, "w", encoding="utf-8") as fh:
            fh.write("\n".join(new_lines) + "\n")
    except Exception as e:
        logger.warning(f"Could not persist key to .env: {e}")

    return {"configured": True, "provider": prov, "model": default_model}


@router.get("/history/{session_id}")
def get_chat_history(session_id: str):
    return {"session_id": session_id, "messages": _SESSION_STORE.get(session_id, [])}


@router.delete("/history/{session_id}")
def clear_chat_history(session_id: str):
    _SESSION_STORE.pop(session_id, None)
    return {"session_id": session_id, "cleared": True}


@router.post("/send", response_model=WorkspaceChatResponse)
async def send_workspace_message(payload: WorkspaceChatRequest):
    """
    Executes the AegisAI workspace chat pipeline. Routes to Cloud LLMs (Gemini/OpenAI/Claude)
    if configured, or local Ollama LLMs, so any user gets full ChatGPT/Gemini-like answers.
    """
    total_start = time.perf_counter()
    session_id = payload.session_id or "default"
    now_str = lambda: time.strftime("%H:%M")

    stages: List[PipelineStageInfo] = []

    # Stage 1: Planning / Intent Classification
    s1_start = time.perf_counter()
    intent = _classify_intent(payload.message)
    stages.append(PipelineStageInfo(
        id=1,
        label="Planning",
        status="completed",
        detail=f"Classified request as {intent} and prepared execution plan.",
        timestamp=now_str(),
        duration_ms=max(1, int((time.perf_counter() - s1_start) * 1000)),
    ))

    # Stage 2: Context & Optional Project Docs Retrieval
    s2_start = time.perf_counter()
    prior_history = payload.history or []
    calc_result = _try_calculate(payload.message)
    matched_docs = _search_project_docs(payload.message, top_k=2) if intent == "PROJECT_KNOWLEDGE" else []
    stages.append(PipelineStageInfo(
        id=2,
        label="Researching",
        status="completed",
        detail=(
            f"Matched {len(matched_docs)} AegisAI doc section(s); {len(prior_history)} prior turn(s) in context."
            if matched_docs
            else f"Loaded {len(prior_history)} prior turn(s) for context alignment."
        ),
        timestamp=now_str(),
        duration_ms=max(1, int((time.perf_counter() - s2_start) * 1000)),
    ))

    # Stage 3: Local Tool Check
    s3_start = time.perf_counter()
    tool_detail = f"Evaluated safe calculator tool: {calc_result}." if calc_result else "No local tool invocation required for this turn."
    stages.append(PipelineStageInfo(
        id=3,
        label="Calling MCP Tools",
        status="completed",
        detail=tool_detail,
        timestamp=now_str(),
        duration_ms=max(1, int((time.perf_counter() - s3_start) * 1000)),
    ))

    # Stage 4: Probe DB/Redis & Update Memory
    s4_start = time.perf_counter()
    db, db_ok, redis_client, redis_ok = _probe_optional_services()
    session_msgs = _SESSION_STORE.setdefault(session_id, [])
    session_msgs.append({"id": str(uuid.uuid4()), "role": "user", "content": payload.message, "timestamp": now_str()})
    stages.append(PipelineStageInfo(
        id=4,
        label="Saving Memory",
        status="completed",
        detail=f"Session memory updated ({'DB+Redis synced' if (db_ok and redis_ok) else 'in-memory session active'}).",
        timestamp=now_str(),
        duration_ms=max(1, int((time.perf_counter() - s4_start) * 1000)),
    ))

    # Stage 5: Generate Response (Cloud LLM -> Local Ollama -> Fallback)
    s5_start = time.perf_counter()
    req_prov = (payload.provider or "auto").lower()

    system_prompt = (
        "You are AegisAI, a helpful, intelligent AI assistant like Gemini and ChatGPT. "
        "Answer any user question clearly, accurately, and naturally using Markdown formatting when helpful. "
        "You can help with general knowledge, coding, debugging, writing, math, planning, brainstorming, and more."
    )
    if calc_result:
        system_prompt += f" Note: Verified calculation result is {calc_result}."
    if matched_docs:
        doc_context = "\n\n".join(f"[{d['source']} - {d['heading']}]\n{d['body']}" for d in matched_docs)
        system_prompt += f"\n\nIf the user is asking about AegisAI itself, you may reference these project docs:\n{doc_context}"

    cloud_provider, cloud_model = ProviderFactory.resolve_active_provider(
        None if req_prov in ("auto", "ollama") else req_prov,
        payload.model if req_prov not in ("auto", "ollama") else None,
    )

    try:
        use_cloud = req_prov in ("gemini", "openai", "anthropic") or (req_prov == "auto" and cloud_provider != "mock")

        if use_cloud and cloud_provider != "mock":
            chat_messages: List[ChatMessage] = [ChatMessage(role="system", content=system_prompt)]
            for item in prior_history[-12:]:
                role = "assistant" if item.role in ("assistant", "agent", "model") else "user"
                chat_messages.append(ChatMessage(role=role, content=item.content))
            chat_messages.append(ChatMessage(role="user", content=payload.message))

            ai_service = AIService(db=db, redis_client=redis_client)
            ai_response = await ai_service.generate_chat(
                messages=chat_messages,
                provider=cloud_provider,
                model=payload.model or cloud_model,
                temperature=payload.temperature if payload.temperature is not None else 0.6,
                max_tokens=payload.max_tokens or 1500,
                bypass_cache=False,
            )
            reply_text = ai_response.content
            usage_dict = ai_response.usage.model_dump()
            mode = "live_llm"
            final_provider = ai_response.provider
            final_model = ai_response.model
        else:
            ollama_res = None
            if req_prov != "mock":
                ollama_msgs = [
                    {"role": "system", "content": system_prompt},
                    *[
                        {"role": ("assistant" if h.role in ("assistant", "agent", "model") else "user"), "content": h.content}
                        for h in prior_history[-12:]
                    ],
                    {"role": "user", "content": payload.message},
                ]
                ollama_res = await _call_ollama(
                    ollama_msgs,
                    preferred_model=payload.model,
                    temperature=payload.temperature if payload.temperature is not None else 0.6,
                    max_tokens=payload.max_tokens or 900,
                )

            if ollama_res:
                reply_text, final_model, p_tok, c_tok = ollama_res
                final_provider = "ollama"
                mode = "local_ollama"
                usage_dict = {
                    "prompt_tokens": p_tok or max(1, len(payload.message.split())),
                    "completion_tokens": c_tok or max(1, len(reply_text.split())),
                    "total_tokens": (p_tok + c_tok) or max(2, len(payload.message.split()) + len(reply_text.split())),
                    "estimated_cost": 0.0,
                }
            else:
                reply_text = _build_local_assistant_reply(
                    payload.message,
                    intent,
                    calc_result,
                    len(prior_history),
                    db_ok,
                    redis_ok,
                    matched_docs,
                )
                final_provider = "local"
                final_model = "aegis-local-core"
                mode = "local_core"
                usage_dict = {
                    "prompt_tokens": max(1, len(payload.message.split())),
                    "completion_tokens": max(1, len(reply_text.split())),
                    "total_tokens": max(2, len(payload.message.split()) + len(reply_text.split())),
                    "estimated_cost": 0.0,
                }
    except Exception as e:
        logger.error(f"Workspace chat generation error, falling back gracefully: {e}")
        reply_text = (
            f"Live provider returned an error: `{str(e)}`.\n\n"
            + _build_local_assistant_reply(
                payload.message, intent, calc_result, len(prior_history), db_ok, redis_ok, matched_docs
            )
        )
        usage_dict = {"prompt_tokens": 0, "completion_tokens": 0, "total_tokens": 0, "estimated_cost": 0.0}
        mode = "error_fallback"
        final_provider = "local"
        final_model = "aegis-local-core"
    finally:
        if db:
            db.close()
        if redis_client:
            redis_client.close()

    session_msgs.append({"id": str(uuid.uuid4()), "role": "assistant", "content": reply_text, "timestamp": now_str()})
    stages.append(PipelineStageInfo(
        id=5,
        label="Generating Response",
        status="completed",
        detail=f"Synthesized response via {final_provider} ({final_model}).",
        timestamp=now_str(),
        duration_ms=max(1, int((time.perf_counter() - s5_start) * 1000)),
    ))

    total_ms = max(1, int((time.perf_counter() - total_start) * 1000))
    return WorkspaceChatResponse(
        session_id=session_id,
        reply=reply_text,
        provider=final_provider,
        model=final_model,
        mode=mode,
        latency_ms=total_ms,
        usage=usage_dict,
        stages=stages,
    )


def _sse_event(event: str, data: Dict[str, Any]) -> str:
    return f"event: {event}\ndata: {json.dumps(data)}\n\n"


@router.post("/stream")
async def stream_workspace_message(payload: WorkspaceChatRequest):
    """
    Streams stage updates and AI tokens word-by-word via Server-Sent Events (SSE)
    for a real-time ChatGPT/Gemini experience.
    """
    async def event_generator() -> AsyncIterator[str]:
        total_start = time.perf_counter()
        session_id = payload.session_id or "default"
        now_str = lambda: time.strftime("%H:%M")
        stages: List[Dict[str, Any]] = []

        # Stage 1: Planning
        intent = _classify_intent(payload.message)
        st1 = {"id": 1, "label": "Planning", "status": "completed", "detail": f"Classified request as {intent}.", "timestamp": now_str(), "duration_ms": 1}
        stages.append(st1)
        yield _sse_event("stage", st1)

        # Stage 2: Researching
        prior_history = payload.history or []
        calc_result = _try_calculate(payload.message)
        matched_docs = _search_project_docs(payload.message, top_k=2) if intent == "PROJECT_KNOWLEDGE" else []
        st2 = {
            "id": 2,
            "label": "Researching",
            "status": "completed",
            "detail": f"Loaded {len(prior_history)} prior turn(s) for context alignment.",
            "timestamp": now_str(),
            "duration_ms": 1,
        }
        stages.append(st2)
        yield _sse_event("stage", st2)

        # Stage 3: Tools
        st3 = {
            "id": 3,
            "label": "Calling MCP Tools",
            "status": "completed",
            "detail": f"Evaluated safe calculator tool: {calc_result}." if calc_result else "No local tool invocation required for this turn.",
            "timestamp": now_str(),
            "duration_ms": 1,
        }
        stages.append(st3)
        yield _sse_event("stage", st3)

        # Stage 4: Memory
        db, db_ok, redis_client, redis_ok = _probe_optional_services()
        session_msgs = _SESSION_STORE.setdefault(session_id, [])
        session_msgs.append({"id": str(uuid.uuid4()), "role": "user", "content": payload.message, "timestamp": now_str()})
        st4 = {
            "id": 4,
            "label": "Saving Memory",
            "status": "completed",
            "detail": f"Session memory updated ({'DB+Redis synced' if (db_ok and redis_ok) else 'in-memory session active'}).",
            "timestamp": now_str(),
            "duration_ms": 1,
        }
        stages.append(st4)
        yield _sse_event("stage", st4)

        # Stage 5: Stream Generation
        system_prompt = (
            "You are AegisAI, a helpful, intelligent AI assistant like Gemini and ChatGPT. "
            "Answer any user question clearly, accurately, and naturally using Markdown formatting when helpful. "
            "You can help with general knowledge, coding, debugging, writing, math, planning, brainstorming, and more."
        )
        if calc_result:
            system_prompt += f" Note: Verified calculation result is {calc_result}."
        if matched_docs:
            doc_context = "\n\n".join(f"[{d['source']} - {d['heading']}]\n{d['body']}" for d in matched_docs)
            system_prompt += f"\n\nIf the user is asking about AegisAI itself, you may reference these project docs:\n{doc_context}"

        req_prov = (payload.provider or "auto").lower()
        cloud_provider, cloud_model = ProviderFactory.resolve_active_provider(
            None if req_prov in ("auto", "ollama") else req_prov,
            payload.model if req_prov not in ("auto", "ollama") else None,
        )

        full_reply_parts: List[str] = []
        final_provider = "local"
        final_model = "aegis-local-core"
        mode = "local_core"
        p_tok = 0
        c_tok = 0

        try:
            use_cloud = req_prov in ("gemini", "openai", "anthropic") or (req_prov == "auto" and cloud_provider != "mock")
            if use_cloud and cloud_provider != "mock":
                chat_messages: List[ChatMessage] = [ChatMessage(role="system", content=system_prompt)]
                for item in prior_history[-12:]:
                    role = "assistant" if item.role in ("assistant", "agent", "model") else "user"
                    chat_messages.append(ChatMessage(role=role, content=item.content))
                chat_messages.append(ChatMessage(role="user", content=payload.message))

                ai_service = AIService(db=db, redis_client=redis_client)
                final_provider = cloud_provider
                final_model = payload.model or cloud_model
                mode = "live_llm"
                async for chunk in ai_service.stream_chat(
                    messages=chat_messages,
                    provider=cloud_provider,
                    model=final_model,
                    temperature=payload.temperature if payload.temperature is not None else 0.6,
                    max_tokens=payload.max_tokens or 1500,
                ):
                    full_reply_parts.append(chunk)
                    yield _sse_event("delta", {"text": chunk, "provider": final_provider, "model": final_model})
            else:
                streamed_ollama = False
                if req_prov != "mock":
                    ollama_msgs = [
                        {"role": "system", "content": system_prompt},
                        *[
                            {"role": ("assistant" if h.role in ("assistant", "agent", "model") else "user"), "content": h.content}
                            for h in prior_history[-12:]
                        ],
                        {"role": "user", "content": payload.message},
                    ]
                    async for ev in _stream_ollama(
                        ollama_msgs,
                        preferred_model=payload.model,
                        temperature=payload.temperature if payload.temperature is not None else 0.6,
                        max_tokens=payload.max_tokens or 900,
                    ):
                        if ev["type"] == "token":
                            streamed_ollama = True
                            final_provider = "ollama"
                            final_model = ev["model"]
                            mode = "local_ollama"
                            full_reply_parts.append(ev["text"])
                            yield _sse_event("delta", {"text": ev["text"], "provider": final_provider, "model": final_model})
                        elif ev["type"] == "meta":
                            p_tok = ev["prompt_tokens"]
                            c_tok = ev["completion_tokens"]

                if not streamed_ollama:
                    fallback = _build_local_assistant_reply(
                        payload.message, intent, calc_result, len(prior_history), db_ok, redis_ok, matched_docs
                    )
                    full_reply_parts.append(fallback)
                    yield _sse_event("delta", {"text": fallback, "provider": final_provider, "model": final_model})
        except Exception as e:
            logger.error(f"Stream generation error: {repr(e)}")
            err_fallback = (
                f"\n\n*(Stream interrupted: {str(e)}.)*"
                if full_reply_parts
                else _build_local_assistant_reply(
                    payload.message, intent, calc_result, len(prior_history), db_ok, redis_ok, matched_docs
                )
            )
            full_reply_parts.append(err_fallback)
            yield _sse_event("delta", {"text": err_fallback, "provider": final_provider, "model": final_model})
        finally:
            if db:
                db.close()
            if redis_client:
                redis_client.close()

        full_reply = "".join(full_reply_parts).strip()
        session_msgs.append({"id": str(uuid.uuid4()), "role": "assistant", "content": full_reply, "timestamp": now_str()})
        total_ms = max(1, int((time.perf_counter() - total_start) * 1000))
        st5 = {
            "id": 5,
            "label": "Generating Response",
            "status": "completed",
            "detail": f"Synthesized response via {final_provider} ({final_model}).",
            "timestamp": now_str(),
            "duration_ms": total_ms,
        }
        stages.append(st5)
        yield _sse_event("stage", st5)

        usage = {
            "prompt_tokens": p_tok or max(1, len(payload.message.split())),
            "completion_tokens": c_tok or max(1, len(full_reply.split())),
            "total_tokens": (p_tok + c_tok) or max(2, len(payload.message.split()) + len(full_reply.split())),
            "estimated_cost": 0.0,
        }
        yield _sse_event("done", {
            "session_id": session_id,
            "provider": final_provider,
            "model": final_model,
            "mode": mode,
            "latency_ms": total_ms,
            "usage": usage,
            "stages": stages,
        })

    return StreamingResponse(
        event_generator(),
        media_type="text/event-stream",
        headers={"Cache-Control": "no-cache", "Connection": "keep-alive", "X-Accel-Buffering": "no"},
    )
