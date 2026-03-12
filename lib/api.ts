const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:6001";


async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    throw new Error(`API error: ${res.status} ${res.statusText}`);
  }
  return res.json();
}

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
  deleteGrowth: (id: string) => request<any>(`/api/growth/${id}`, { method: "DELETE" }),

  // School
  getSchool: (childId: string) => request<any[]>(`/api/children/${childId}/school`),
  createSchool: (childId: string, data: any) => request<any>(`/api/children/${childId}/school`, { method: "POST", body: JSON.stringify(data) }),
  deleteSchool: (id: string) => request<any>(`/api/school/${id}`, { method: "DELETE" }),

  // Art
  getArt: (childId: string) => request<any[]>(`/api/children/${childId}/art`),
  createArt: (childId: string, data: any) => request<any>(`/api/children/${childId}/art`, { method: "POST", body: JSON.stringify(data) }),
  deleteArt: (id: string) => request<any>(`/api/art/${id}`, { method: "DELETE" }),

  // Milestones
  getMilestones: (childId: string) => request<any[]>(`/api/children/${childId}/milestones`),
  createMilestone: (childId: string, data: any) => request<any>(`/api/children/${childId}/milestones`, { method: "POST", body: JSON.stringify(data) }),
  deleteMilestone: (id: string) => request<any>(`/api/milestones/${id}`, { method: "DELETE" }),
};
