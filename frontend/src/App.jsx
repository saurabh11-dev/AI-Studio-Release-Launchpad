import { useState } from "react";
import { AlertCircle, Radio } from "lucide-react";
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
        <span className="stack-pill">FastAPI + LangGraph + React</span>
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
