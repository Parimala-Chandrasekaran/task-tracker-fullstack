import type { TaskItem } from "../types/task";
import { useAuthStore } from "../store/useAuthStore";

const BASE_URL = import.meta.env.VITE_API_URL;

const getAuthHeaders = (isJson = false): HeadersInit => {
  const token = useAuthStore.getState().token;
  const headers: Record<string, string> = {};
  if (token) headers["Authorization"] = `Bearer ${token}`;
  if (isJson) headers["Content-Type"] = "application/json";
  return headers;
};

const handleResponse = async <T>(res: Response): Promise<T> => {
  if (res.status === 401) {
    useAuthStore.getState().logout();
    throw new Error("Session expired. Please log in again.");
  }
  if (!res.ok) throw new Error("Request failed");
  return res.json();
};

export const getTasks = async (): Promise<TaskItem[]> => {
  const res = await fetch(`${BASE_URL}/api/tasks`, {
    headers: getAuthHeaders(),
  });
  return handleResponse<TaskItem[]>(res);
};

export const getTaskById = async (id: string): Promise<TaskItem> => {
  const res = await fetch(`${BASE_URL}/api/tasks/${id}`, {
    headers: getAuthHeaders(),
  });
  return handleResponse<TaskItem>(res);
};

export const createTask = async (title: string): Promise<TaskItem> => {
  const res = await fetch(`${BASE_URL}/api/tasks`, {
    method: "POST",
    headers: getAuthHeaders(true),
    body: JSON.stringify({ title }),
  });
  return handleResponse<TaskItem>(res);
};

export const toggleTask = async (id: number): Promise<TaskItem> => {
  const res = await fetch(`${BASE_URL}/api/tasks/${id}/toggle`, {
    method: "PUT",
    headers: getAuthHeaders(),
  });
  return handleResponse<TaskItem>(res);
};

export const deleteTask = async (id: number): Promise<void> => {
  const res = await fetch(`${BASE_URL}/api/tasks/${id}`, {
    method: "DELETE",
    headers: getAuthHeaders(),
  });
  if (res.status === 401) {
    useAuthStore.getState().logout();
    throw new Error("Session expired.");
  }
  if (!res.ok) throw new Error("Failed to delete task");
};