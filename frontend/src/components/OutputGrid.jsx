import { useState } from "react";
import { Check, Copy, Hash, Image, MessageSquare, Sparkles, Type, FileText } from "lucide-react";

function CopyButton({ text, label = "Copy" }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback if clipboard API is unavailable
    }
  };

  return (
    <button type="button" className="copy-btn" onClick={handleCopy} title={`Copy ${label}`}>
      {copied ? <Check size={14} /> : <Copy size={14} />}
      <span>{copied ? "Copied" : label}</span>
    </button>
  );
}

export default function OutputGrid({ result, loading }) {
  if (loading) {
    return (
      <div className="panel output-panel empty-state">
        <div className="spinner" />
        <h3>Running LangGraph Launch Pipeline...</h3>
        <p className="muted">
          Routing format rules, generating structured kit, and polishing output.
        </p>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="panel output-panel empty-state">
        <Sparkles size={32} className="empty-icon" />
        <h3>Ready to Launch</h3>
        <p className="muted">
          Select a format, pick a vibe, and enter a topic or click a sample chip to generate your
          YouTube Launch Kit.
        </p>
      </div>
    );
  }

  const { kit, request_id, format_type, tone, studio_name } = result;
  const hashtagsString = kit.hashtags.join(" ");

  return (
    <div className="output-grid">
      <div className="output-meta">
        <span className="meta-pill">{format_type.toUpperCase()}</span>
        <span className="meta-pill">{tone.toUpperCase()}</span>
        <span className="meta-pill">{studio_name}</span>
        <span className="meta-id">ID: {request_id.slice(0, 8)}</span>
      </div>

      {/* Titles Card */}
      <section className="card">
        <div className="card-header">
          <div className="card-title">
            <Type size={16} />
            <h3>Title Options</h3>
          </div>
        </div>
        <div className="titles-list">
          {kit.titles.map((item) => (
            <div key={item.angle} className="title-row">
              <span className={`angle-badge angle-${item.angle.toLowerCase()}`}>
                {item.angle}
              </span>
              <span className="title-text">{item.title}</span>
              <CopyButton text={item.title} label="Copy" />
            </div>
          ))}
        </div>
      </section>

      {/* Description Card */}
      <section className="card">
        <div className="card-header">
          <div className="card-title">
            <FileText size={16} />
            <h3>YouTube Description</h3>
          </div>
          <CopyButton text={kit.description} label="Copy Description" />
        </div>
        <pre className="description-box">{kit.description}</pre>
      </section>

      {/* Thumbnail Concept Card */}
      <section className="card">
        <div className="card-header">
          <div className="card-title">
            <Image size={16} />
            <h3>Thumbnail Concept</h3>
          </div>
          <CopyButton text={kit.thumbnail.image_prompt} label="Copy Prompt" />
        </div>
        <div className="thumbnail-details">
          <div>
            <span className="sub-label">Headline Overlay</span>
            <p className="headline-pill">{kit.thumbnail.headline_text}</p>
          </div>
          <div>
            <span className="sub-label">Visual Direction</span>
            <p className="body-text">{kit.thumbnail.visual_idea}</p>
          </div>
          <div>
            <span className="sub-label">AI Image Prompt</span>
            <p className="prompt-box">{kit.thumbnail.image_prompt}</p>
          </div>
        </div>
      </section>

      {/* Hashtags Card */}
      <section className="card">
        <div className="card-header">
          <div className="card-title">
            <Hash size={16} />
            <h3>Hashtags</h3>
          </div>
          <CopyButton text={hashtagsString} label="Copy All" />
        </div>
        <div className="hashtags-wrap">
          {kit.hashtags.map((tag) => (
            <span key={tag} className="hashtag-pill">
              {tag}
            </span>
          ))}
        </div>
      </section>

      {/* Pinned Comment Card */}
      <section className="card">
        <div className="card-header">
          <div className="card-title">
            <MessageSquare size={16} />
            <h3>Pinned Comment</h3>
          </div>
          <CopyButton text={kit.pinned_comment} label="Copy Comment" />
        </div>
        <p className="body-text">{kit.pinned_comment}</p>
      </section>
    </div>
  );
}
