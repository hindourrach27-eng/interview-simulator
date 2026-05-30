const API_BASE_URL = import.meta.env.VITE_API_URL ?? "/api";

async function handleResponse(response) {
  const contentType = response.headers.get("content-type");
  const isJson = contentType && contentType.includes("application/json");
  const data = isJson ? await response.json().catch(() => null) : null;
  if (!response.ok) {
    const message = (data && (data.detail || data.message)) || `Erreur API (${response.status})`;
    throw new Error(message);
  }
  return data;
}

export async function startInterview(token, { cv_file, difficulty, count }) {
  const formData = new FormData();
  formData.append("cv_file", cv_file);
  formData.append("difficulty", difficulty);
  formData.append("count", String(count));

  const response = await fetch(`${API_BASE_URL}/interviews/start`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: formData,
  });
  return handleResponse(response);
}

export async function submitAnswer(token, interviewId, { question_id, answer_text }) {
  const response = await fetch(`${API_BASE_URL}/interviews/${interviewId}/answer`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ question_id, answer_text }),
  });
  return handleResponse(response);
}

export async function analyzeAnswer(token, attemptId) {
  const response = await fetch(`${API_BASE_URL}/attempts/${attemptId}/analyze`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
  });
  return handleResponse(response);
}

export async function completeInterview(token, interviewId) {
  const response = await fetch(`${API_BASE_URL}/interviews/${interviewId}/complete`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
  });
  return handleResponse(response);
}

export async function getHistory(token) {
  const response = await fetch(`${API_BASE_URL}/history`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return handleResponse(response);
}

export async function getInterviewDetail(token, interviewId) {
  const response = await fetch(`${API_BASE_URL}/history/${interviewId}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return handleResponse(response);
}

export async function deleteInterview(token, interviewId) {
  const response = await fetch(`${API_BASE_URL}/interviews/${interviewId}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });
  return handleResponse(response);
}

export async function getStats(token) {
  const response = await fetch(`${API_BASE_URL}/stats`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return handleResponse(response);
}

export async function getReport(token, interviewId) {
  const response = await fetch(`${API_BASE_URL}/interviews/${interviewId}/report`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return handleResponse(response);
}

// Admin API
export async function getAdminStats(token) {
  const response = await fetch(`${API_BASE_URL}/admin/stats`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return handleResponse(response);
}

export async function getAdminUsers(token) {
  const response = await fetch(`${API_BASE_URL}/admin/users`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return handleResponse(response);
}

export async function getAdminUserDetail(token, userId) {
  const response = await fetch(`${API_BASE_URL}/admin/users/${userId}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return handleResponse(response);
}

export async function deleteAdminUser(token, userId) {
  const response = await fetch(`${API_BASE_URL}/admin/users/${userId}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });
  return handleResponse(response);
}