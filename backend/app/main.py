import logging
import os
import uuid
from contextlib import asynccontextmanager

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware

from app.graph import build_graph
from app.schemas import GenerateRequest, GenerateResponse

load_dotenv()

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Compile the LangGraph workflow once at startup."""
    logger.info("Compiling LangGraph workflow...")
    app.state.graph = build_graph()
    yield
    logger.info("Shutting down Idea Machine API.")


app = FastAPI(
    title="Idea Machine — Studio Release Launchpad API",
    version="1.0.0",
    lifespan=lifespan,
)

raw_origins = os.getenv("CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173")
allowed_origins = [origin.strip() for origin in raw_origins.split(",") if origin.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
async def health_check() -> dict[str, str]:
    """Liveness check endpoint."""
    return {"status": "ok"}


@app.post("/api/generate", response_model=GenerateResponse)
async def generate_launch_kit(
    payload: GenerateRequest,
    request: Request,
) -> GenerateResponse:
    """Run the LangGraph workflow to generate a YouTube launch kit."""
    request_id = str(uuid.uuid4())
    graph = getattr(request.app.state, "graph", None)
    if graph is None:
        raise HTTPException(status_code=500, detail="Workflow graph is not initialized.")

    try:
        result = await graph.ainvoke(
            {
                "topic": payload.topic,
                "format_type": payload.format_type,
                "tone": payload.tone,
                "studio_name": payload.studio_name,
            }
        )
    except RuntimeError as exc:
        logger.error("[%s] Generation error: %s", request_id, exc)
        raise HTTPException(status_code=502, detail=str(exc)) from exc
    except Exception as exc:  # noqa: BLE001
        logger.exception("[%s] Unexpected error during generation", request_id)
        raise HTTPException(
            status_code=500,
            detail="Unexpected error while generating launch kit.",
        ) from exc

    return GenerateResponse(
        request_id=request_id,
        format_type=payload.format_type,
        tone=payload.tone,
        studio_name=payload.studio_name or "Studio Cut",
        kit=result["final_kit"],
    )
