from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field
from typing import List, Dict, Any, Optional, AsyncIterator
from collections import deque
import json
import os
import time
import uuid

from app.core.ai.base import ChatMessage
from app.core.ai.factory import ProviderFactory
from app.services.ai_service import AIService
from app.api.v1.endpoints.chat import (
    _call_ollama,
    _get_ollama_models,
    _probe_optional_services,
    _search_project_docs,
    _try_calculate,
)

router = APIRouter(prefix="/workflows", tags=["Workflows"])

_BACKEND_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "..", ".."))
_PROJECT_ROOT = os.path.abspath(os.path.join(_BACKEND_DIR, ".."))
_STORE_PATH = os.path.join(_BACKEND_DIR, "data", "workflows.json")


class WorkflowNodePayload(BaseModel):
    id: str
    type: str
    title: str
    description: str = ""
    x: float = 40
    y: float = 120
    prompt: Optional[str] = ""


class WorkflowEdgePayload(BaseModel):
    id: str
    source: str
    target: str


class WorkflowSaveRequest(BaseModel):
    id: Optional[str] = None
    name: str = Field(..., min_length=1, max_length=120)
    description: Optional[str] = ""
    nodes: List[WorkflowNodePayload]
    edges: List[WorkflowEdgePayload]


class WorkflowRunRequest(BaseModel):
    name: str = "Custom Workflow"
    prompt: str = Field(..., min_length=1, max_length=8000)
    nodes: List[WorkflowNodePayload]
    edges: List[WorkflowEdgePayload]
    provider: Optional[str] = "auto"
    model: Optional[str] = None


def _default_templates() -> List[Dict[str, Any]]:
    return [
        {
            "id": "tpl-research-report",
            "name": "Multi-Agent Research & Report",
            "description": "Trigger -> Planner -> Research + GitHub MCP -> Executor",
            "is_template": True,
            "updated_at": "Built-in",
            "nodes": [
                {"id": "n1", "type": "Trigger", "title": "Webhook Trigger", "description": "Start workflow from user query or event", "x": 30, "y": 135, "prompt": ""},
                {"id": "n2", "type": "Planner", "title": "Task Decomposition", "description": "Break down user request into sub-tasks", "x": 245, "y": 135, "prompt": ""},
                {"id": "n3", "type": "Research", "title": "Knowledge Research", "description": "Gather relevant context and documentation", "x": 475, "y": 55, "prompt": ""},
                {"id": "n4", "type": "GitHub MCP", "title": "Workspace Inspector", "description": "Analyze project structure and status", "x": 475, "y": 215, "prompt": ""},
                {"id": "n5", "type": "Executor", "title": "Report Generator", "description": "Synthesize findings and generate final report", "x": 700, "y": 135, "prompt": ""},
            ],
            "edges": [
                {"id": "e1", "source": "n1", "target": "n2"},
                {"id": "e2", "source": "n2", "target": "n3"},
                {"id": "e3", "source": "n2", "target": "n4"},
                {"id": "e4", "source": "n3", "target": "n5"},
                {"id": "e5", "source": "n4", "target": "n5"},
            ],
        },
        {
            "id": "tpl-quick-assistant",
            "name": "Quick Analysis Pipeline",
            "description": "Trigger -> Planner -> Memory -> Executor",
            "is_template": True,
            "updated_at": "Built-in",
            "nodes": [
                {"id": "n1", "type": "Trigger", "title": "Prompt Trigger", "description": "Receive user task input", "x": 40, "y": 135, "prompt": ""},
                {"id": "n2", "type": "Planner", "title": "Goal Planner", "description": "Outline steps and priorities", "x": 270, "y": 135, "prompt": ""},
                {"id": "n3", "type": "Memory", "title": "Context Memory", "description": "Attach system & session memory", "x": 500, "y": 135, "prompt": ""},
                {"id": "n4", "type": "Executor", "title": "Action Synthesizer", "description": "Produce final structured output", "x": 730, "y": 135, "prompt": ""},
            ],
            "edges": [
                {"id": "e1", "source": "n1", "target": "n2"},
                {"id": "e2", "source": "n2", "target": "n3"},
                {"id": "e3", "source": "n3", "target": "n4"},
            ],
        },
    ]


def _load_saved_workflows() -> List[Dict[str, Any]]:
    if not os.path.exists(_STORE_PATH):
        return []
    try:
        with open(_STORE_PATH, "r", encoding="utf-8") as fh:
            data = json.load(fh)
            return data if isinstance(data, list) else []
    except Exception:
        return []


def _write_saved_workflows(items: List[Dict[str, Any]]) -> None:
    os.makedirs(os.path.dirname(_STORE_PATH), exist_ok=True)
    with open(_STORE_PATH, "w", encoding="utf-8") as fh:
        json.dump(items, fh, indent=2)


def _topological_order(nodes: List[WorkflowNodePayload], edges: List[WorkflowEdgePayload]) -> List[WorkflowNodePayload]:
    node_map = {n.id: n for n in nodes}
    indegree = {n.id: 0 for n in nodes}
    adj: Dict[str, List[str]] = {n.id: [] for n in nodes}

    for edge in edges:
        if edge.source in node_map and edge.target in node_map and edge.source != edge.target:
            adj[edge.source].append(edge.target)
            indegree[edge.target] += 1

    q = deque([n.id for n in nodes if indegree[n.id] == 0])
    ordered: List[WorkflowNodePayload] = []
    seen = set()

    while q:
        nid = q.popleft()
        if nid in seen:
            continue
        seen.add(nid)
        ordered.append(node_map[nid])
        for nxt in adj[nid]:
            indegree[nxt] -= 1
            if indegree[nxt] <= 0:
                q.append(nxt)

    # Append any remaining nodes (e.g. if a cycle exists) in canvas left-to-right order
    if len(ordered) < len(nodes):
        remaining = sorted([n for n in nodes if n.id not in seen], key=lambda n: (n.x, n.y))
        ordered.extend(remaining)
    return ordered


async def _run_llm_step(
    system_prompt: str,
    user_prompt: str,
    preferred_provider: str = "auto",
    preferred_model: Optional[str] = None,
    max_tokens: int = 450,
) -> Optional[Dict[str, str]]:
    cloud_provider, cloud_model = ProviderFactory.resolve_active_provider(
        None if preferred_provider in ("auto", "ollama") else preferred_provider,
        preferred_model,
    )
    if preferred_provider in ("gemini", "openai", "anthropic") or (preferred_provider == "auto" and cloud_provider != "mock"):
        if cloud_provider != "mock":
            db, _, redis_client, _ = _probe_optional_services()
            try:
                svc = AIService(db=db, redis_client=redis_client)
                res = await svc.generate_chat(
                    messages=[ChatMessage(role="system", content=system_prompt), ChatMessage(role="user", content=user_prompt)],
                    provider=cloud_provider,
                    model=preferred_model or cloud_model,
                    temperature=0.5,
                    max_tokens=max_tokens,
                    bypass_cache=True,
                )
                return {"text": res.content.strip(), "model": res.model, "provider": res.provider}
            finally:
                if db:
                    db.close()
                if redis_client:
                    redis_client.close()

    if preferred_provider != "mock":
        ollama_res = await _call_ollama(
            [{"role": "system", "content": system_prompt}, {"role": "user", "content": user_prompt}],
            preferred_model=preferred_model,
            temperature=0.5,
            max_tokens=max_tokens,
        )
        if ollama_res:
            text, model_name, _, _ = ollama_res
            return {"text": text.strip(), "model": model_name, "provider": "ollama"}
    return None


def _inspect_workspace_summary() -> str:
    try:
        top_entries = sorted(os.listdir(_PROJECT_ROOT))
        backend_eps = sorted(
            f for f in os.listdir(os.path.join(_BACKEND_DIR, "app", "api", "v1", "endpoints"))
            if f.endswith(".py") and not f.startswith("__")
        )
        frontend_pages = []
        pages_dir = os.path.join(_PROJECT_ROOT, "frontend", "src", "pages", "user")
        if os.path.isdir(pages_dir):
            frontend_pages = sorted(f for f in os.listdir(pages_dir) if f.endswith(".jsx"))
        return (
            f"Workspace root entries: {', '.join(top_entries[:10])}. "
            f"Backend API modules ({len(backend_eps)}): {', '.join(backend_eps)}. "
            f"User portal pages ({len(frontend_pages)}): {', '.join(frontend_pages[:8])}."
        )
    except Exception as e:
        return f"Workspace inspection error: {e}"


def _sse(event: str, data: Dict[str, Any]) -> str:
    return f"event: {event}\ndata: {json.dumps(data)}\n\n"


@router.get("")
def list_workflows():
    saved = _load_saved_workflows()
    return {"templates": _default_templates(), "saved": saved}


@router.post("")
def save_workflow(payload: WorkflowSaveRequest):
    saved = _load_saved_workflows()
    wf_id = payload.id or f"wf-{uuid.uuid4().hex[:8]}"
    record = {
        "id": wf_id,
        "name": payload.name.strip(),
        "description": (payload.description or "").strip(),
        "is_template": False,
        "updated_at": time.strftime("%Y-%m-%d %H:%M"),
        "nodes": [n.model_dump() for n in payload.nodes],
        "edges": [e.model_dump() for e in payload.edges],
    }
    saved = [item for item in saved if item.get("id") != wf_id]
    saved.insert(0, record)
    _write_saved_workflows(saved)
    return record


@router.delete("/{workflow_id}")
def delete_workflow(workflow_id: str):
    saved = _load_saved_workflows()
    next_saved = [item for item in saved if item.get("id") != workflow_id]
    if len(next_saved) == len(saved):
        raise HTTPException(status_code=404, detail="Workflow not found")
    _write_saved_workflows(next_saved)
    return {"deleted": True, "id": workflow_id}


@router.post("/run/stream")
async def run_workflow_stream(payload: WorkflowRunRequest):
    if not payload.nodes:
        raise HTTPException(status_code=400, detail="Add at least one node to run a workflow.")

    async def stream_events() -> AsyncIterator[str]:
        total_start = time.perf_counter()
        ordered_nodes = _topological_order(payload.nodes, payload.edges)
        now_t = lambda: time.strftime("%H:%M:%S")
        step_outputs: Dict[str, str] = {}
        final_report = ""

        ollama_models = await _get_ollama_models()
        yield _sse("log", {
            "time": now_t(),
            "tag": "INFO",
            "text": f"Workflow '{payload.name}' initialized ({len(ordered_nodes)} nodes, {len(payload.edges)} connections).",
        })

        for idx, node in enumerate(ordered_nodes, start=1):
            node_start = time.perf_counter()
            yield _sse("node_start", {"node_id": node.id, "index": idx, "total": len(ordered_nodes), "type": node.type, "title": node.title})

            ntype = node.type.lower()
            node_instruction = (node.prompt or "").strip()
            context_summary = "\n\n".join(f"[{k}]: {v}" for k, v in step_outputs.items())
            out_text = ""

            if "trigger" in ntype:
                calc = _try_calculate(payload.prompt)
                out_text = f"Received workflow input: \"{payload.prompt}\"" + (f" (detected math: {calc})" if calc else "")
                yield _sse("log", {"time": now_t(), "tag": "TRIGGER", "text": f"{node.title}: {out_text}"})

            elif "planner" in ntype:
                yield _sse("log", {"time": now_t(), "tag": "PLANNER", "text": f"{node.title}: Decomposing goal into actionable sub-steps..."})
                llm_res = await _run_llm_step(
                    "You are the AegisAI Planner Agent. Output a concise 3-bullet execution plan for the user's goal.",
                    f"Goal: {payload.prompt}\nCustom node note: {node_instruction}" if node_instruction else f"Goal: {payload.prompt}",
                    preferred_provider=payload.provider or "auto",
                    preferred_model=payload.model,
                    max_tokens=220,
                )
                if llm_res:
                    out_text = llm_res["text"]
                else:
                    out_text = (
                        f"1. Analyze request: \"{payload.prompt}\"\n"
                        "2. Gather relevant knowledge & workspace diagnostics\n"
                        "3. Synthesize findings into a concise actionable report"
                    )
                yield _sse("log", {"time": now_t(), "tag": "PLANNER", "text": f"{node.title}: Execution plan ready ({len(out_text.splitlines())} step lines)."})

            elif "research" in ntype or "browser" in ntype:
                yield _sse("log", {"time": now_t(), "tag": "RESEARCH", "text": f"{node.title}: Searching project docs & context..."})
                docs = _search_project_docs(payload.prompt, top_k=2)
                if docs:
                    out_text = "\n".join(f"- {d['heading']} (docs/{d['source']}): {d['body'][:240]}" for d in docs)
                    yield _sse("log", {"time": now_t(), "tag": "RESEARCH", "text": f"{node.title}: Matched {len(docs)} project doc section(s)."})
                else:
                    llm_res = await _run_llm_step(
                        "You are the AegisAI Research Agent. Provide 3 concise factual key points relevant to the user's topic.",
                        f"Topic: {payload.prompt}\n{node_instruction}".strip(),
                        preferred_provider=payload.provider or "auto",
                        preferred_model=payload.model,
                        max_tokens=240,
                    )
                    out_text = llm_res["text"] if llm_res else f"Analyzed topic context for \"{payload.prompt}\" (no local docs matched)."
                    yield _sse("log", {"time": now_t(), "tag": "RESEARCH", "text": f"{node.title}: Research context compiled."})

            elif "github" in ntype:
                yield _sse("log", {"time": now_t(), "tag": "GITHUB", "text": f"{node.title}: Inspecting repository structure and endpoints..."})
                out_text = _inspect_workspace_summary()
                yield _sse("log", {"time": now_t(), "tag": "GITHUB", "text": f"{node.title}: {out_text}"})

            elif "database" in ntype:
                yield _sse("log", {"time": now_t(), "tag": "DB MCP", "text": f"{node.title}: Probing PostgreSQL, Redis, and AI engines..."})
                db, db_ok, redis_client, redis_ok = _probe_optional_services()
                if db:
                    db.close()
                if redis_client:
                    redis_client.close()
                out_text = (
                    f"PostgreSQL: {'CONNECTED' if db_ok else 'DISCONNECTED'}, "
                    f"Redis: {'CONNECTED' if redis_ok else 'DISCONNECTED'}, "
                    f"Ollama: {'ONLINE (' + ', '.join(ollama_models) + ')' if ollama_models else 'OFFLINE'}."
                )
                yield _sse("log", {"time": now_t(), "tag": "DB MCP", "text": f"{node.title}: {out_text}"})

            elif "memory" in ntype:
                out_text = f"Captured {len(step_outputs)} upstream node output(s) into workflow memory context."
                yield _sse("log", {"time": now_t(), "tag": "MEMORY", "text": f"{node.title}: {out_text}"})

            else:
                # Executor or final synthesis node
                yield _sse("log", {"time": now_t(), "tag": "EXECUTOR", "text": f"{node.title}: Synthesizing upstream outputs into final report..."})
                calc = _try_calculate(payload.prompt)
                synth_prompt = (
                    f"User Goal: {payload.prompt}\n"
                    + (f"Verified Math Result: {calc}\n" if calc else "")
                    + (f"Custom Instruction: {node_instruction}\n" if node_instruction else "")
                    + f"\nUpstream Agent Outputs:\n{context_summary or 'None'}"
                )
                llm_res = await _run_llm_step(
                    "You are the AegisAI Workflow Executor Agent. Synthesize the upstream agent outputs and user goal into a clear, well-structured Markdown final report.",
                    synth_prompt,
                    preferred_provider=payload.provider or "auto",
                    preferred_model=payload.model,
                    max_tokens=600,
                )
                if llm_res:
                    out_text = llm_res["text"]
                    yield _sse("log", {"time": now_t(), "tag": "EXECUTOR", "text": f"{node.title}: Report generated via {llm_res['provider']} ({llm_res['model']})."})
                else:
                    out_text = (
                        f"### Workflow Report: {payload.name}\n\n"
                        f"**Input:** {payload.prompt}\n\n"
                        + (f"**Calculation:** `{calc}`\n\n" if calc else "")
                        + (f"**Collected Node Findings:**\n{context_summary}" if context_summary else "Completed execution.")
                    )
                    yield _sse("log", {"time": now_t(), "tag": "EXECUTOR", "text": f"{node.title}: Compiled structured local report."})
                final_report = out_text

            step_outputs[node.title] = out_text
            if idx == len(ordered_nodes) and not final_report:
                final_report = out_text

            dur_ms = max(1, int((time.perf_counter() - node_start) * 1000))
            yield _sse("node_done", {"node_id": node.id, "output": out_text, "duration_ms": dur_ms})

        total_ms = max(1, int((time.perf_counter() - total_start) * 1000))
        yield _sse("log", {"time": now_t(), "tag": "SUCCESS", "text": f"Workflow completed in {total_ms}ms!"})
        yield _sse("done", {"status": "completed", "final_output": final_report, "total_ms": total_ms})

    return StreamingResponse(
        stream_events(),
        media_type="text/event-stream",
        headers={"Cache-Control": "no-cache", "Connection": "keep-alive", "X-Accel-Buffering": "no"},
    )
