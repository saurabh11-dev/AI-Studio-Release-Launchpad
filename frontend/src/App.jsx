import { useState } from "react";
import { AlertCircle, Radio, RotateCcw } from "lucide-react";
import InputPanel from "./components/InputPanel";
import OutputGrid from "./components/OutputGrid";
import { generateLaunchKit } from "./services/api";

export default function App() {
  const [formatType, setFormatType] = useState("music");
  const [tone, setTone] = useState("cinematic");
  const [studioName, setStudioName] = useState("Studio Cut");
  const [topic, setTopic] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  const handleGenerate = async () => {
    setError("");
    setLoading(true);

    try {
      const data = await generateLaunchKit({
        topic: topic.trim(),
        format_type: formatType,
        tone,
        studio_name: studioName.trim() || "Studio Cut",
      });
      setResult(data);
    } catch (err) {
      setError(err.message || "Failed to generate launch kit.");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setResult(null);
    setError("");
  };

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="brand">
          <div className="brand-icon">
            <Radio size={20} />
          </div>
          <div>
            <h1>Idea Machine</h1>
            <p className="subtitle">Studio Release Launchpad — YouTube Kit Generator</p>
          </div>
        </div>

        <div className="header-actions">
          {result && (
            <button type="button" className="reset-btn" onClick={handleReset}>
              <RotateCcw size={14} />
              <span>Clear / Reset</span>
            </button>
          )}
          <div className="status-badge" title="Engine connected and ready">
            <span className="emerald-dot" />
            <span>AI Studio Engine Ready</span>
          </div>
        </div>
      </header>

      {error && (
        <div className="error-banner" role="alert">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      <main className="studio-layout">
        <InputPanel
          formatType={formatType}
          setFormatType={setFormatType}
          tone={tone}
          setTone={setTone}
          studioName={studioName}
          setStudioName={setStudioName}
          topic={topic}
          setTopic={setTopic}
          loading={loading}
          onGenerate={handleGenerate}
        />

        <OutputGrid result={result} loading={loading} />
      </main>
    </div>
  );
}
