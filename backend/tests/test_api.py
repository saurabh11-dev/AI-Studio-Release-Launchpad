from unittest.mock import AsyncMock

from fastapi.testclient import TestClient

from app.graph import polish_and_check, route_format
from app.main import app
from app.schemas import LaunchKitOutput, ThumbnailConcept, TitleOption


def _sample_kit() -> LaunchKitOutput:
    return LaunchKitOutput(
        titles=[
            TitleOption(angle="Curiosity", title="  The Signal From 2099 Nobody Heard  "),
            TitleOption(angle="Aesthetic", title="Midnight Synthwave in Neo-Tokyo Rain"),
            TitleOption(angle="SEO", title="Cyberpunk Synthwave Mix 95 BPM | AI Music"),
        ],
        description="A neon-drenched synthwave journey.\n\nProduced by Studio Cut.",
        hashtags=["synth wave", "#AIMusic", "aimusic", "cyberpunk 2099"],
        thumbnail=ThumbnailConcept(
            headline_text="  SIGNAL 2099  ",
            visual_idea="Lone figure under neon rain.",
            image_prompt="Cyberpunk street in rain, anamorphic lens, 8k",
        ),
        pinned_comment="Which timestamp hit hardest for you?",
    )


def test_health_endpoint():
    with TestClient(app) as client:
        resp = client.get("/health")
    assert resp.status_code == 200
    assert resp.json() == {"status": "ok"}


def test_route_format_music_and_film():
    music_state = route_format(
        {"format_type": "music", "tone": "chill", "studio_name": "Neon Lab"}
    )
    assert "BPM" in music_state["format_rules"]
    assert "Neon Lab" in music_state["format_rules"]
    assert "Chill" in music_state["tone_guidance"]

    film_state = route_format(
        {"format_type": "film", "tone": "cinematic", "studio_name": "Frame 24"}
    )
    assert "Short Film" in film_state["format_rules"]
    assert "Frame 24" in film_state["format_rules"]
    assert "Cinematic" in film_state["tone_guidance"]


def test_polish_and_check_normalizes_hashtags_and_titles():
    kit = _sample_kit()
    result = polish_and_check({"raw_kit": kit})
    final_kit = result["final_kit"]

    assert final_kit.titles[0].title == "The Signal From 2099 Nobody Heard"
    assert final_kit.hashtags == ["#synthwave", "#AIMusic", "#cyberpunk2099"]
    assert final_kit.thumbnail.headline_text == "SIGNAL 2099"


def test_generate_validation_error():
    with TestClient(app) as client:
        resp = client.post(
            "/api/generate",
            json={"topic": "hi", "format_type": "music", "tone": "viral"},
        )
    assert resp.status_code == 422


def test_generate_endpoint_with_mocked_graph():
    mock_kit = _sample_kit()
    with TestClient(app) as client:
        app.state.graph = AsyncMock()
        app.state.graph.ainvoke = AsyncMock(return_value={"final_kit": mock_kit})

        resp = client.post(
            "/api/generate",
            json={
                "topic": "Late-night cyberpunk synthwave drive in rain",
                "format_type": "music",
                "tone": "cinematic",
                "studio_name": "Neon Lab",
            },
        )

    assert resp.status_code == 200
    data = resp.json()
    assert data["format_type"] == "music"
    assert data["tone"] == "cinematic"
    assert data["studio_name"] == "Neon Lab"
    assert len(data["kit"]["titles"]) == 3
    assert data["request_id"]


def test_groq_multi_key_failover(monkeypatch):
    import asyncio
    from unittest.mock import MagicMock
    from langchain_core.runnables import RunnableLambda
    from app import graph as graph_module

    monkeypatch.setenv("LLM_PROVIDER", "groq")
    monkeypatch.setenv("GROQ_API_KEY", "gsk_first_rate_limited")
    monkeypatch.setenv("GROQ_API_KEY_2", "gsk_second_working")
    monkeypatch.delenv("GROQ_API_KEY_3", raising=False)
    monkeypatch.delenv("GROQ_API_KEYS", raising=False)

    called_keys: list[str | None] = []
    expected_kit = _sample_kit()

    def fake_get_llm(api_key_override=None):
        called_keys.append(api_key_override)
        mock_llm = MagicMock()

        def fake_call(_prompt_value):
            if api_key_override == "gsk_first_rate_limited":
                raise RuntimeError("429 Rate limit reached")
            return expected_kit

        mock_llm.with_structured_output.return_value = RunnableLambda(fake_call)
        return mock_llm

    monkeypatch.setattr(graph_module, "get_llm", fake_get_llm)

    result = asyncio.run(
        graph_module.generate_kit(
            {
                "topic": "Cyberpunk synthwave drive",
                "format_type": "music",
                "tone": "cinematic",
                "studio_name": "Neon Lab",
                "format_rules": "rules",
                "tone_guidance": "tone",
            }
        )
    )

    assert called_keys == ["gsk_first_rate_limited", "gsk_second_working"]
    assert result["raw_kit"] == expected_kit
