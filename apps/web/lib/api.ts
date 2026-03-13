const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:6001";


async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const headers: Record<string, string> = {};
  if (options?.body) headers["Content-Type"] = "application/json";
  const res = await fetch(`${API_BASE}${path}`, {
    headers,
    ...options,
  });
  if (!res.ok) {
    throw new Error(`API error: ${res.status} ${res.statusText}`);
  }
  return res.json();
}

// Auth
export const authApi = {
  register: (data: { name: string; email: string; password: string }) =>
    request<{ id: string; name: string; email: string }>("/api/auth/register", { method: "POST", body: JSON.stringify(data) }),
  login: (data: { email: string; password: string }) =>
    request<{ id: string; name: string; email: string }>("/api/auth/login", { method: "POST", body: JSON.stringify(data) }),
  getUser: (id: string) =>
    request<{ id: string; name: string; email: string }>(`/api/auth/user/${id}`),
  changePassword: (id: string, data: { currentPassword: string; newPassword: string }) =>
    request<{ success: boolean }>(`/api/auth/user/${id}/password`, { method: "PATCH", body: JSON.stringify(data) }),
  deleteAccount: (id: string, password: string) =>
    request<{ success: boolean }>(`/api/auth/user/${id}`, { method: "DELETE", body: JSON.stringify({ password }) }),
};

// Children
export const api = {
  getChildren: () => request<any[]>("/api/children"),
  getChild: (id: string) => request<any>(`/api/children/${id}`),
  createChild: (data: any) => request<any>("/api/children", { method: "POST", body: JSON.stringify(data) }),
  updateChild: (id: string, data: any) => request<any>(`/api/children/${id}`, { method: "PATCH", body: JSON.stringify(data) }),
  deleteChild: (id: string) => request<any>(`/api/children/${id}`, { method: "DELETE" }),

  // Growth
  getGrowth: (childId: string) => request<any[]>(`/api/children/${childId}/growth`),
  createGrowth: (childId: string, data: any) => request<any>(`/api/children/${childId}/growth`, { method: "POST", body: JSON.stringify(data) }),
  updateGrowth: (id: string, data: any) => request<any>(`/api/growth/${id}`, { method: "PATCH", body: JSON.stringify(data) }),
  deleteGrowth: (id: string) => request<any>(`/api/growth/${id}`, { method: "DELETE" }),

  // School
  getSchool: (childId: string) => request<any[]>(`/api/children/${childId}/school`),
  createSchool: (childId: string, data: any) => request<any>(`/api/children/${childId}/school`, { method: "POST", body: JSON.stringify(data) }),
  updateSchool: (id: string, data: any) => request<any>(`/api/school/${id}`, { method: "PATCH", body: JSON.stringify(data) }),
  deleteSchool: (id: string) => request<any>(`/api/school/${id}`, { method: "DELETE" }),

  // Upload
  uploadFile: async (file: File): Promise<{ url: string; name: string }> => {
    const formData = new FormData();
    formData.append("file", file);
    const res = await fetch(`${API_BASE}/api/upload`, { method: "POST", body: formData });
    if (!res.ok) throw new Error(`Upload failed: ${res.status}`);
    return res.json();
  },

  // Art
  getArt: (childId: string) => request<any[]>(`/api/children/${childId}/art`),
  createArt: (childId: string, data: any) => request<any>(`/api/children/${childId}/art`, { method: "POST", body: JSON.stringify(data) }),
  updateArt: (id: string, data: any) => request<any>(`/api/art/${id}`, { method: "PATCH", body: JSON.stringify(data) }),
  deleteArt: (id: string) => request<any>(`/api/art/${id}`, { method: "DELETE" }),

  // Milestones
  getMilestones: (childId: string) => request<any[]>(`/api/children/${childId}/milestones`),
  createMilestone: (childId: string, data: any) => request<any>(`/api/children/${childId}/milestones`, { method: "POST", body: JSON.stringify(data) }),
  updateMilestone: (id: string, data: any) => request<any>(`/api/milestones/${id}`, { method: "PATCH", body: JSON.stringify(data) }),
  deleteMilestone: (id: string) => request<any>(`/api/milestones/${id}`, { method: "DELETE" }),

  // Journal
  getJournal: (childId: string) => request<any[]>(`/api/children/${childId}/journal`),
  createJournal: (childId: string, data: any) => request<any>(`/api/children/${childId}/journal`, { method: "POST", body: JSON.stringify(data) }),
  updateJournal: (id: string, data: any) => request<any>(`/api/journal/${id}`, { method: "PATCH", body: JSON.stringify(data) }),
  deleteJournal: (id: string) => request<any>(`/api/journal/${id}`, { method: "DELETE" }),

  // Reminders
  getReminders: (childId: string) => request<any[]>(`/api/children/${childId}/reminders`),
  createReminder: (childId: string, data: any) => request<any>(`/api/children/${childId}/reminders`, { method: "POST", body: JSON.stringify(data) }),
  updateReminder: (id: string, data: any) => request<any>(`/api/reminders/${id}`, { method: "PATCH", body: JSON.stringify(data) }),
  deleteReminder: (id: string) => request<any>(`/api/reminders/${id}`, { method: "DELETE" }),
};
