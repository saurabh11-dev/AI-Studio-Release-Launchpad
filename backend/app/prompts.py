from langchain_core.prompts import ChatPromptTemplate

FORMAT_RULES: dict[str, str] = {
    "music": (
        "FORMAT: AI Music Track Release.\n"
        "- Emphasize sonic mood, BPM/tempo feel, instrumentation, and genre tags.\n"
        "- Description must include: an atmospheric 2-line hook, an AI Music Credits block "
        "(e.g., Produced by {studio_name}, AI Audio & Mastering), and [00:00] timestamp + "
        "streaming link placeholders.\n"
        "- Titles should appeal to listeners searching for vibes, focus/study, or genre mixes."
    ),
    "film": (
        "FORMAT: AI Short Film / Visual Release.\n"
        "- Emphasize narrative hook, visual world-building, cinematography, and director/AI credits.\n"
        "- Description must include: a compelling story hook, an AI Film Credits block "
        "(e.g., Directed by {studio_name}, AI Visuals & Sound Design), and [00:00] chapter + "
        "social/behind-the-scenes link placeholders.\n"
        "- Titles should spark intrigue around the story, visual style, or AI filmmaking craft."
    ),
}

TONE_GUIDANCE: dict[str, str] = {
    "cinematic": (
        "TONE: Cinematic — evocative, dramatic, widescreen, emotionally resonant, "
        "using vivid sensory language without clickbait."
    ),
    "viral": (
        "TONE: Viral — high-energy, punchy, curiosity-driven, scroll-stopping hooks "
        "optimized for high CTR and shares."
    ),
    "chill": (
        "TONE: Chill — laid-back, warm, minimal, inviting, perfect for late-night "
        "listening or ambient viewing."
    ),
}

LAUNCH_KIT_PROMPT = ChatPromptTemplate.from_messages(
    [
        (
            "system",
            (
                "You are an expert YouTube Release Strategist for an AI creative studio.\n"
                "Your job is to generate a complete, high-converting YouTube Launch Kit.\n\n"
                "{format_rules}\n\n"
                "{tone_guidance}\n\n"
                "STRICT OUTPUT REQUIREMENTS:\n"
                "1. Provide exactly 3 titles, one for each angle: 'Curiosity', 'Aesthetic', and 'SEO'.\n"
                "2. Keep each title concise (under 75 characters ideally). Vary Curiosity title "
                "structures (avoid starting with 'What Happens When...'; use open loops, contrast, "
                "or intriguing statements). Match emoji usage to the tone (minimal/none for cinematic or chill).\n"
                "3. Format the description as plain text for YouTube (NO Markdown '**' bolding or '#' headers). "
                "Use ONLY '{studio_name}' in credits—never invent other studio names—and use clean bracketed "
                "placeholders like [Stream Link] or [BTS Link] instead of fake URLs.\n"
                "4. Provide 5 to 8 clean hashtags starting with '#' (no spaces inside tags).\n"
                "5. Thumbnail headline_text must be 2 to 4 punchy words.\n"
                "6. Thumbnail image_prompt must be detailed and ready for an AI image generator.\n"
                "7. Pinned comment should invite genuine viewer engagement."
            ),
        ),
        (
            "human",
            (
                "Studio / Creator Name: {studio_name}\n"
                "Format: {format_type}\n"
                "Tone: {tone}\n"
                "Topic / Premise: {topic}\n\n"
                "Generate the structured YouTube Launch Kit now."
            ),
        ),
    ]
)
