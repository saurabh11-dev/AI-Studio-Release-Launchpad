const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL?.replace(/\/+$/, "") || "http://localhost:8000";

/**
 * Call FastAPI POST /api/generate to produce a structured YouTube Launch Kit.
 * @param {Object} payload
 * @param {string} payload.topic
 * @param {"music"|"film"} payload.format_type
 * @param {"cinematic"|"viral"|"chill"} payload.tone
 * @param {string} [payload.studio_name]
 */
export async function generateLaunchKit(payload) {
  const response = await fetch(`${API_BASE_URL}/api/generate`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const detail =
      data?.detail && typeof data.detail === "string"
        ? data.detail
        : `Request failed with status ${response.status}`;
    throw new Error(detail);
  }

  return data;
}

export async function checkHealth() {
  const response = await fetch(`${API_BASE_URL}/health`);
  if (!response.ok) {
    throw new Error("Backend health check failed");
  }
  return response.json();
}
