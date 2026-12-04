import { ArrowUpRight, Film, Loader2, Music, Sparkles } from "lucide-react";

const PRESET_CHIPS = {
  music: [
    "Late-night cyberpunk synthwave drive in Neo-Tokyo rain, 95 BPM",
    "Warm lo-fi vinyl chillhop beat for 2AM coding & study sessions",
    "Epic orchestral hybrid trailer score rising into heavy brass",
  ],
  film: [
    "A lone astronaut discovers a cassette tape from Earth in 2099",
    "3-minute noir AI short film about a detective who dreams his clues",
    "Solarpunk animated short following a robot gardener in an overgrown city",
  ],
};

const TONES = [
  { id: "cinematic", label: "Cinematic" },
  { id: "viral", label: "Viral" },
  { id: "chill", label: "Chill" },
];

export default function InputPanel({
  formatType,
  setFormatType,
  tone,
  setTone,
  studioName,
  setStudioName,
  topic,
  setTopic,
  loading,
  onGenerate,
}) {
  const chips = PRESET_CHIPS[formatType] || PRESET_CHIPS.music;
  const isReady = !loading && topic.trim().length >= 3;

  const handleSubmit = (e) => {
    e.preventDefault();
    onGenerate();
  };

  return (
    <form className="panel input-panel" onSubmit={handleSubmit}>
      <div className="panel-header">
        <h2>Release Brief</h2>
        <span className="badge">Studio Controls</span>
      </div>

      {/* Format Toggle */}
      <div className="field-group">
        <label className="field-label">Format</label>
        <div className="toggle-row">
          <button
            type="button"
            className={`toggle-btn ${formatType === "music" ? "active" : ""}`}
            onClick={() => setFormatType("music")}
          >
            <Music size={16} />
            Music Track
          </button>
          <button
            type="button"
            className={`toggle-btn ${formatType === "film" ? "active" : ""}`}
            onClick={() => setFormatType("film")}
          >
            <Film size={16} />
            Short Film
          </button>
        </div>
      </div>

      {/* Tone Selector */}
      <div className="field-group">
        <label className="field-label">Vibe / Tone</label>
        <div className="tone-row">
          {TONES.map((t) => (
            <button
              key={t.id}
              type="button"
              className={`tone-btn ${tone === t.id ? "active" : ""}`}
              onClick={() => setTone(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Studio Name */}
      <div className="field-group">
        <label className="field-label" htmlFor="studio-name">
          Studio / Creator Label <span className="muted">(optional)</span>
        </label>
        <input
          id="studio-name"
          type="text"
          className="text-input"
          placeholder="Studio Cut"
          maxLength={80}
          value={studioName}
          onChange={(e) => setStudioName(e.target.value)}
        />
      </div>

      {/* Preset Topic Chips */}
      <div className="field-group">
        <label className="field-label">Sample Chips</label>
        <div className="chips-wrap">
          {chips.map((chip) => (
            <button
              key={chip}
              type="button"
              className="chip-btn"
              onClick={() => setTopic(chip)}
            >
              <span className="chip-text">{chip}</span>
              <ArrowUpRight size={14} className="chip-icon" />
            </button>
          ))}
        </div>
      </div>

      {/* Topic Prompt Box */}
      <div className="field-group">
        <div className="label-row">
          <label className="field-label" htmlFor="topic-input">
            Topic / Premise
          </label>
          <span className="char-count">{topic.trim().length}/500</span>
        </div>
        <textarea
          id="topic-input"
          className="textarea-input"
          rows={4}
          maxLength={500}
          placeholder={
            formatType === "music"
              ? "Describe your track's mood, BPM, instruments, or story..."
              : "Describe your short film's hook, visual world, or plot..."
          }
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          required
        />
      </div>

      <div className={`generate-btn-wrap ${isReady ? "is-ready" : ""}`}>
        <button
          type="submit"
          className="generate-btn"
          disabled={loading || topic.trim().length < 3}
        >
          {loading ? (
            <>
              <Loader2 size={18} className="spin-icon" />
              <span>Crafting Launch Kit...</span>
            </>
          ) : (
            <>
              <Sparkles size={18} />
              <span>Generate Launch Kit</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
}
