import logging
import os
import re
from typing import Any, TypedDict

from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_groq import ChatGroq
from langgraph.graph import END, START, StateGraph

from app.prompts import FORMAT_RULES, LAUNCH_KIT_PROMPT, TONE_GUIDANCE
from app.schemas import LaunchKitOutput, ThumbnailConcept, TitleOption

logger = logging.getLogger(__name__)


class GraphState(TypedDict, total=False):
    """State passed between LangGraph nodes."""

    topic: str
    format_type: str
    tone: str
    studio_name: str
    format_rules: str
    tone_guidance: str
    raw_kit: LaunchKitOutput
    final_kit: LaunchKitOutput


def get_llm() -> Any:
    """Instantiate the configured chat model (Google Gemini or Groq)."""
    provider = os.getenv("LLM_PROVIDER", "google").strip().lower()

    if provider == "groq":
        api_key = os.getenv("GROQ_API_KEY", "").strip()
        if not api_key or api_key == "your_groq_api_key_here":
            raise RuntimeError("GROQ_API_KEY is not configured.")
        model = os.getenv("GROQ_MODEL", "llama-3.3-70b-versatile")
        return ChatGroq(model=model, api_key=api_key, temperature=0.7)

    api_key = os.getenv("GOOGLE_API_KEY", "").strip()
    if not api_key or api_key == "your_google_api_key_here":
        raise RuntimeError("GOOGLE_API_KEY is not configured.")
    model = os.getenv("GOOGLE_MODEL", "gemini-2.0-flash")
    return ChatGoogleGenerativeAI(model=model, google_api_key=api_key, temperature=0.7)


def route_format(state: GraphState) -> dict[str, str]:
    """Node 1: Select format-specific rules and tone guidance."""
    format_type = state["format_type"]
    tone = state["tone"]
    studio_name = state.get("studio_name", "Studio Cut")

    format_rules = FORMAT_RULES[format_type].format(studio_name=studio_name)
    tone_guidance = TONE_GUIDANCE[tone]

    return {
        "format_rules": format_rules,
        "tone_guidance": tone_guidance,
    }


async def generate_kit(state: GraphState) -> dict[str, LaunchKitOutput]:
    """Node 2: Call the LLM with structured output, retrying once on transient failure."""
    llm = get_llm()
    structured_llm = llm.with_structured_output(LaunchKitOutput)
    chain = LAUNCH_KIT_PROMPT | structured_llm

    payload = {
        "topic": state["topic"],
        "format_type": state["format_type"],
        "tone": state["tone"],
        "studio_name": state.get("studio_name", "Studio Cut"),
        "format_rules": state["format_rules"],
        "tone_guidance": state["tone_guidance"],
    }

    last_error: Exception | None = None
    for attempt in range(2):
        try:
            result = await chain.ainvoke(payload)
            if isinstance(result, LaunchKitOutput):
                return {"raw_kit": result}
            return {"raw_kit": LaunchKitOutput.model_validate(result)}
        except Exception as exc:  # noqa: BLE001
            last_error = exc
            logger.warning("generate_kit attempt %d failed: %s", attempt + 1, exc)

    raise RuntimeError(f"LLM generation failed after retry: {last_error}") from last_error


def _clean_hashtag(tag: str) -> str:
    """Normalize a hashtag: strip whitespace, remove internal spaces, ensure # prefix."""
    cleaned = re.sub(r"\s+", "", tag.strip())
    if not cleaned:
        return ""
    if not cleaned.startswith("#"):
        cleaned = f"#{cleaned}"
    return cleaned


def polish_and_check(state: GraphState) -> dict[str, LaunchKitOutput]:
    """Node 3: Verify title count/length, clean hashtags, and normalize fields."""
    kit = state["raw_kit"]

    # Normalize titles: trim whitespace and cap length at 100 chars
    polished_titles: list[TitleOption] = []
    for item in kit.titles[:3]:
        title_text = item.title.strip()
        if len(title_text) > 100:
            title_text = title_text[:97].rstrip() + "..."
        polished_titles.append(TitleOption(angle=item.angle, title=title_text))

    # Clean hashtags: ensure # prefix, remove spaces, deduplicate while preserving order
    seen: set[str] = set()
    polished_hashtags: list[str] = []
    for tag in kit.hashtags:
        cleaned = _clean_hashtag(tag)
        if cleaned and cleaned.lower() not in seen:
            seen.add(cleaned.lower())
            polished_hashtags.append(cleaned)

    # Ensure at least 3 hashtags if filtering removed too many
    fallback_tags = ["#AIMusic", "#StudioRelease", "#NewRelease"]
    for fb in fallback_tags:
        if len(polished_hashtags) >= 3:
            break
        if fb.lower() not in seen:
            seen.add(fb.lower())
            polished_hashtags.append(fb)

    polished_thumbnail = ThumbnailConcept(
        headline_text=kit.thumbnail.headline_text.strip(),
        visual_idea=kit.thumbnail.visual_idea.strip(),
        image_prompt=kit.thumbnail.image_prompt.strip(),
    )

    final_kit = LaunchKitOutput(
        titles=polished_titles,
        description=kit.description.strip(),
        hashtags=polished_hashtags[:10],
        thumbnail=polished_thumbnail,
        pinned_comment=kit.pinned_comment.strip(),
    )

    return {"final_kit": final_kit}


def build_graph():
    """Build and compile the 3-node LangGraph workflow."""
    workflow = StateGraph(GraphState)

    workflow.add_node("route_format", route_format)
    workflow.add_node("generate_kit", generate_kit)
    workflow.add_node("polish_and_check", polish_and_check)

    workflow.add_edge(START, "route_format")
    workflow.add_edge("route_format", "generate_kit")
    workflow.add_edge("generate_kit", "polish_and_check")
    workflow.add_edge("polish_and_check", END)

    return workflow.compile()
