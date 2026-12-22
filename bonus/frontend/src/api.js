const API_BASE = "";

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, options);
  if (!res.ok) {
    let detail = `HTTP ${res.status}`;
    try {
      const data = await res.json();
      detail = data.detail || detail;
    } catch {
      // ignore json parse error
    }
    throw new Error(detail);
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
