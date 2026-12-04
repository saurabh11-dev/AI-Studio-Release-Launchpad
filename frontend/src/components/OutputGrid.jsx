import { useState } from "react";
import {
  Check,
  Copy,
  FileText,
  Hash,
  Image,
  MessageSquare,
  Sparkles,
  Type,
} from "lucide-react";

const EMPTY_PREVIEW_CARDS = [
  {
    title: "YouTube Title Angles",
    icon: Type,
    lines: ["w-85", "w-70", "w-90"],
  },
  {
    title: "Description & AI Credits",
    icon: FileText,
    lines: ["w-95", "w-80", "w-60"],
  },
  {
    title: "Targeted Hashtags",
    icon: Hash,
    pills: 5,
  },
  {
    title: "Thumbnail Concept & Prompt",
    icon: Image,
    lines: ["w-50", "w-90", "w-75"],
  },
];

function CopyButton({ text, label = "Copy", className = "" }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback if clipboard API is unavailable
    }
  };

  return (
    <button
      type="button"
      className={`copy-btn ${copied ? "is-copied" : ""} ${className}`.trim()}
      onClick={handleCopy}
      title={`Copy ${label}`}
    >
      {copied ? <Check size={14} /> : <Copy size={14} />}
      <span>{copied ? "Copied ✓" : label}</span>
    </button>
  );
}

function formatFullKit(result) {
  const { kit, format_type, tone, studio_name } = result;
  const titlesBlock = kit.titles
    .map((t) => `[${t.angle}] ${t.title}`)
    .join("\n");

  return [
    `=== IDEA MACHINE LAUNCH KIT (${format_type.toUpperCase()} | ${tone.toUpperCase()} | ${studio_name}) ===`,
    "",
    "TITLE OPTIONS:",
    titlesBlock,
    "",
    "YOUTUBE DESCRIPTION:",
    kit.description,
    "",
    "HASHTAGS:",
    kit.hashtags.join(" "),
    "",
    "THUMBNAIL CONCEPT:",
    `Headline Overlay: ${kit.thumbnail.headline_text}`,
    `Visual Direction: ${kit.thumbnail.visual_idea}`,
    `AI Image Prompt: ${kit.thumbnail.image_prompt}`,
    "",
    "PINNED COMMENT:",
    kit.pinned_comment,
  ].join("\n");
}

export default function OutputGrid({ result, loading }) {
  if (loading) {
    return (
      <div className="panel output-panel empty-state">
        <div className="spinner" />
        <h3>Crafting Launch Kit...</h3>
        <p className="muted">
          Routing format rules, generating structured kit, and polishing output.
        </p>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="panel output-panel empty-workspace">
        <div className="empty-header">
          <div className="empty-badge-icon">
            <Sparkles size={20} />
          </div>
          <div>
            <h3>Ready to Launch</h3>
            <p className="muted">
              Select a format, pick a vibe, and enter a topic or click a sample chip to generate
              your YouTube Launch Kit.
            </p>
          </div>
        </div>

        <div className="preview-skeleton-grid">
          {EMPTY_PREVIEW_CARDS.map((card) => {
            const Icon = card.icon;
            return (
              <div key={card.title} className="skeleton-card">
                <div className="skeleton-card-header">
                  <Icon size={15} />
                  <span>{card.title}</span>
                </div>
                {card.lines && (
                  <div className="skeleton-lines">
                    {card.lines.map((widthClass, idx) => (
                      <div key={idx} className={`skeleton-line ${widthClass}`} />
                    ))}
                  </div>
                )}
                {card.pills && (
                  <div className="skeleton-pills">
                    {Array.from({ length: card.pills }).map((_, idx) => (
                      <span key={idx} className="skeleton-pill" />
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  const { kit, request_id, format_type, tone, studio_name } = result;
  const hashtagsString = kit.hashtags.join(" ");
  const fullKitText = formatFullKit(result);
  const thumbnailFullText = [
    `Headline: ${kit.thumbnail.headline_text}`,
    `Visual Idea: ${kit.thumbnail.visual_idea}`,
    `Image Prompt: ${kit.thumbnail.image_prompt}`,
  ].join("\n");

  return (
    <div className="output-grid">
      <div className="output-meta">
        <span className="meta-pill">{format_type.toUpperCase()}</span>
        <span className="meta-pill">{tone.toUpperCase()}</span>
        <span className="meta-pill">{studio_name}</span>
        <span className="meta-id">ID: {request_id.slice(0, 8)}</span>
        <CopyButton text={fullKitText} label="Copy Full Kit" className="copy-full-btn" />
      </div>

      {/* Titles Card */}
      <section className="card">
        <div className="card-header">
          <div className="card-title">
            <Type size={16} />
            <h3>Title Options</h3>
          </div>
          <CopyButton
            text={kit.titles.map((t) => `${t.angle}: ${t.title}`).join("\n")}
            label="Copy All"
          />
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
          <CopyButton text={kit.description} label="Copy" />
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
          <div className="card-actions">
            <CopyButton text={kit.thumbnail.image_prompt} label="Copy Prompt" />
            <CopyButton text={thumbnailFullText} label="Copy" />
          </div>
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
          <CopyButton text={hashtagsString} label="Copy" />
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
          <CopyButton text={kit.pinned_comment} label="Copy" />
        </div>
        <p className="body-text">{kit.pinned_comment}</p>
      </section>
    </div>
  );
}
