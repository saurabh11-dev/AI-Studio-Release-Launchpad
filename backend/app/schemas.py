from typing import Literal
from pydantic import BaseModel, Field, field_validator


class GenerateRequest(BaseModel):
    """Incoming payload for POST /api/generate."""

    topic: str = Field(
        ...,
        min_length=3,
        max_length=500,
        description="Core concept, track mood, or short film premise.",
    )
    format_type: Literal["music", "film"] = Field(
        ...,
        description="Release format: 'music' for Music Track or 'film' for Short Film.",
    )
    tone: Literal["cinematic", "viral", "chill"] = Field(
        ...,
        description="Creative tone/vibe for the launch kit.",
    )
    studio_name: str | None = Field(
        default="Studio Cut",
        max_length=80,
        description="Optional studio or artist/director label.",
    )

    @field_validator("topic")
    @classmethod
    def strip_topic(cls, v: str) -> str:
        cleaned = v.strip()
        if len(cleaned) < 3:
            raise ValueError("Topic must be at least 3 non-whitespace characters.")
        return cleaned

    @field_validator("studio_name")
    @classmethod
    def normalize_studio_name(cls, v: str | None) -> str:
        if v is None or not v.strip():
            return "Studio Cut"
        return v.strip()


class TitleOption(BaseModel):
    """A single YouTube title option with a strategic angle."""

    angle: Literal["Curiosity", "Aesthetic", "SEO"]
    title: str = Field(..., min_length=3, max_length=120)


class ThumbnailConcept(BaseModel):
    """Thumbnail creative direction and AI image generation prompt."""

    headline_text: str = Field(
        ...,
        description="2-4 punchy words for the thumbnail text overlay.",
    )
    visual_idea: str = Field(
        ...,
        description="Composition, focal point, lighting, and color contrast.",
    )
    image_prompt: str = Field(
        ...,
        description="Ready-to-use prompt for an AI image generator.",
    )


class LaunchKitOutput(BaseModel):
    """Structured YouTube launch kit returned by the LLM and polished by LangGraph."""

    titles: list[TitleOption] = Field(
        ...,
        min_length=3,
        max_length=3,
        description="Three title options covering Curiosity, Aesthetic, and SEO.",
    )
    description: str = Field(
        ...,
        description="YouTube description with hook, AI credits block, and timestamp/link placeholders.",
    )
    hashtags: list[str] = Field(
        ...,
        min_length=3,
        max_length=10,
        description="Clean hashtags starting with #.",
    )
    thumbnail: ThumbnailConcept
    pinned_comment: str = Field(
        ...,
        description="Engaging pinned comment to spark viewer discussion.",
    )


class GenerateResponse(BaseModel):
    """API response wrapper returned by POST /api/generate."""

    request_id: str
    format_type: Literal["music", "film"]
    tone: Literal["cinematic", "viral", "chill"]
    studio_name: str
    kit: LaunchKitOutput
