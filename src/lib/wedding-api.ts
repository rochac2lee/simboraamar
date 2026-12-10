import type { SeatingPlan } from "@/lib/seating";
import type { Supplier } from "@/lib/suppliers";
import type { AdminMessage, AdminRsvpResponse, AdminStats, WeddingContent } from "@/lib/wedding-types";

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    credentials: "include",
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.error ?? "Falha na requisição");
  }
  return response.json() as Promise<T>;
}

export function fetchWeddingContent() {
  return request<WeddingContent>("/api/wedding");
}

export function fetchAdminSession() {
  return request<{ authenticated: boolean }>("/api/admin/session");
}

export function adminLogin(email: string, password: string) {
  return request<{ ok: boolean }>("/api/admin/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export function adminLogout() {
  return request<{ ok: boolean }>("/api/admin/logout", { method: "POST" });
}

export function fetchAdminContent() {
  return request<{
    content: WeddingContent;
    stats: AdminStats;
    messages: AdminMessage[];
    rsvpResponses: AdminRsvpResponse[];
    seatingPlan: SeatingPlan;
    suppliers: Supplier[];
  }>("/api/admin/content");
}

export function saveAdminSuppliers(suppliers: Supplier[]) {
  return request<{ suppliers: Supplier[] }>("/api/admin/suppliers", {
    method: "PUT",
    body: JSON.stringify({ suppliers }),
  });
}

export function saveAdminSeatingPlan(seatingPlan: SeatingPlan) {
  return request<{ seatingPlan: SeatingPlan }>("/api/admin/seating", {
    method: "PUT",
    body: JSON.stringify({ seatingPlan }),
  });
}

export function saveAdminSettings(settings: Record<string, unknown>) {
  return request<{ content: WeddingContent }>("/api/admin/content", {
    method: "PUT",
    body: JSON.stringify({ settings }),
  });
}

export function saveAdminSchedule(items: Array<{ time: string; title: string; description: string }>) {
  return request("/api/admin/schedule", { method: "PUT", body: JSON.stringify({ items }) });
}

export function saveAdminStory(chapters: Array<{ year: string; title: string; description: string }>) {
  return request("/api/admin/story", { method: "PUT", body: JSON.stringify({ chapters }) });
}

export function saveAdminGallery(images: Array<{ url: string; caption?: string; objectPosition?: string | null }>) {
  return request("/api/admin/gallery", { method: "PUT", body: JSON.stringify({ images }) });
}

export function saveAdminPeople(items: Array<{ id?: number; name: string; role: string; description: string; photoUrl?: string | null; photoObjectPosition?: string | null }>) {
  return request("/api/admin/people", { method: "PUT", body: JSON.stringify({ items }) });
}

export function saveAdminPerson(person: { id?: number; name: string; role: string; description: string; photoUrl?: string | null; photoObjectPosition?: string | null; sortOrder: number }) {
  return request("/api/admin/people", { method: "PUT", body: JSON.stringify({ person }) });
}

export function deleteAdminPerson(id: number) {
  return request("/api/admin/people", { method: "PUT", body: JSON.stringify({ deleteId: id }) });
}

export function saveAdminDressCode(payload: {
  title?: string;
  description?: string;
  dressCodeWomen?: string;
  dressCodeMen?: string;
  dressCodeWomenColors?: Array<{ name: string; hex: string }>;
  dressCodeMenColors?: Array<{ name: string; hex: string }>;
  palette?: string[];
  tips?: Array<{ text: string }>;
  images?: Array<{ url: string; objectPosition?: string | null }>;
}) {
  return request("/api/admin/dress-code", { method: "PUT", body: JSON.stringify(payload) });
}

export function saveAdminTravel(items: Array<{ category: string; name: string; location: string; note: string; linkUrl?: string | null }>) {
  return request("/api/admin/travel", { method: "PUT", body: JSON.stringify({ items }) });
}

export function saveAdminFaq(items: Array<{ question: string; answer: string }>) {
  return request("/api/admin/faq", { method: "PUT", body: JSON.stringify({ items }) });
}

export function moderateAdminMessage(id: number, status: "approved" | "rejected" | "pending") {
  return request("/api/admin/messages", { method: "PATCH", body: JSON.stringify({ id, status }) });
}

export function deleteAdminRsvpResponse(id: number) {
  return request<{ ok: boolean; rsvpResponses: AdminRsvpResponse[] }>(`/api/admin/rsvp-responses/${id}`, {
    method: "DELETE",
  });
}

export function submitRsvp(payload: {
  guestName: string;
  attending: boolean;
  companions: number;
  companionNames: string[];
  menuOption: string | null;
}) {
  return request<{ ok: boolean }>("/api/rsvp/submit", { method: "POST", body: JSON.stringify(payload) });
}

export function submitMessage(author: string, text: string) {
  return request<{ id: number; status: string }>("/api/messages", {
    method: "POST",
    body: JSON.stringify({ author, text }),
  });
}

type UploadTargetResponse = {
  available: boolean;
  uploadUrl?: string;
  publicUrl?: string;
  error?: string;
};

export async function requestUploadUrl(filename: string, contentType: string) {
  const response = await fetch("/api/admin/upload", {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ filename, contentType }),
  });
  const body = (await response.json().catch(() => ({}))) as UploadTargetResponse & { error?: string };
  if (!response.ok) {
    throw new Error(body.error ?? "Falha ao preparar upload.");
  }
  return body;
}

export async function uploadFileDirect(file: File) {
  const contentType = file.type || "application/octet-stream";
  const target = await requestUploadUrl(file.name, contentType);

  if (target.available && target.uploadUrl && target.publicUrl) {
    try {
      const uploadResponse = await fetch(target.uploadUrl, {
        method: "PUT",
        headers: { "Content-Type": contentType },
        body: file,
      });
      if (uploadResponse.ok) {
        return { available: true, publicUrl: target.publicUrl };
      }
    } catch {
      // iOS/Safari may block direct B2 PUT — fall back to server multipart upload.
    }
  }

  const form = new FormData();
  form.append("file", file);
  const response = await fetch("/api/admin/upload", {
    method: "POST",
    credentials: "include",
    body: form,
  });
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.error ?? "Falha no upload");
  }
  return response.json() as Promise<{ available: boolean; publicUrl: string }>;
}
