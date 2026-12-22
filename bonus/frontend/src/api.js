const ENV_BASE = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/+$/, "");
const DIRECT_BACKEND_FALLBACK = "http://127.0.0.1:8001";

async function parseError(res) {
  let detail = `HTTP ${res.status} ${res.statusText || ""}`.trim();
  try {
    const data = await res.json();
    detail = data.detail || detail;
  } catch {
    // ignore non-JSON error body
  }
  return detail;
}

async function request(path, options = {}) {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const primaryUrl = `${ENV_BASE}${normalizedPath}`;

  let res = await fetch(primaryUrl, options);

  // If a static server (e.g., preview without proxy) returns 405/404 on /api/*,
  // automatically retry directly against the local FastAPI backend.
  if (!ENV_BASE && (res.status === 405 || res.status === 404)) {
    try {
      const fallbackRes = await fetch(`${DIRECT_BACKEND_FALLBACK}${normalizedPath}`, options);
      res = fallbackRes;
    } catch {
      // Keep original response if direct backend is unreachable
    }
  }

  if (!res.ok) {
    throw new Error(await parseError(res));
  }
  return res.json();
}

export function fetchHealth() {
  return request("/api/health");
}

export function runImageEdgeDetection({ file, sampleName, kernel, bias, maxSize }) {
  const form = new FormData();
  if (file) {
    form.append("file", file);
  } else if (sampleName) {
    form.append("sample_name", sampleName);
  }
  form.append("kernel_json", JSON.stringify(kernel));
  form.append("bias", String(bias));
  form.append("max_size", String(maxSize));
  return request("/api/bonus/image-edge-detection", {
    method: "POST",
    body: form,
  });
}

export function runLabQ1Q2(payload) {
  return request("/api/lab/q1-q2", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export function runLabQ3(payload) {
  return request("/api/lab/q3", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export function runLabQ4Q7(payload) {
  return request("/api/lab/q4-q7", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}
