import type { CurrentUser } from '../types';

export type KnowledgeDoc = {
  _id: string;
  title: string;
  fileName: string;
  userId: string;
  createdAt: string;
};

export type Chat = {
  _id: string;
  title: string;
  userId: string;
  createdAt: string;
};

export type Message = {
  _id: string;
  chatId: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
};

export type ApiResponse<T> = {
  success: boolean;
  data: T | null;
  error: { message: string } | null;
};

const BASE_URL = '/api';
const documentsCache = new Map<string, Promise<ApiResponse<KnowledgeDoc[]>>>();

function invalidateDocumentsCache(userId: string) {
  documentsCache.delete(userId);
}

function getErrorMessage(body: unknown): string | undefined {
  if (
    typeof body !== 'object' ||
    body === null ||
    !('error' in body) ||
    typeof body.error !== 'object' ||
    body.error === null ||
    !('message' in body.error) ||
    typeof body.error.message !== 'string'
  ) {
    return undefined;
  }

  return body.error.message;
}

async function readErrorMessage(
  response: Response,
  fallback: string,
): Promise<string> {
  const body: unknown = await response.json().catch(() => null);
  return getErrorMessage(body) ?? fallback;
}

async function request<T>(
  path: string,
  options: RequestInit = {},
): Promise<ApiResponse<T>> {
  const token = localStorage.getItem('auth-token') ?? '';
  const headers = new Headers({
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  });

  new Headers(options.headers).forEach((value, key) => {
    headers.set(key, value);
  });

  const response = await fetch(path, { ...options, headers });

  if (response.status === 401) {
    const message = await readErrorMessage(response, 'Invalid credentials');
    if (localStorage.getItem('auth-token')) {
      localStorage.removeItem('auth-token');
      window.location.href = '/login';
    }
    throw new Error(message);
  }

  if (!response.ok) {
    throw new Error(await readErrorMessage(response, 'Request failed'));
  }

  if (response.status === 204) {
    return { success: true, data: null, error: null };
  }

  return response.json();
}

export function getCurrentUser() {
  return request<CurrentUser>(`${BASE_URL}/users/me`);
}

export function registerUser(name: string, email: string, password: string) {
  return request<CurrentUser>(`${BASE_URL}/auth/register`, {
    method: 'POST',
    body: JSON.stringify({ email, password, name }),
  });
}

export function loginUser(email: string, password: string) {
  return request<{ token: string; user: CurrentUser }>(
    `${BASE_URL}/auth/login`,
    {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    },
  );
}

export async function getDocuments(
  userId: string,
): Promise<ApiResponse<KnowledgeDoc[]>> {
  const cachedRequest = documentsCache.get(userId);
  if (cachedRequest) {
    return cachedRequest;
  }

  const documentsRequest = request<KnowledgeDoc[]>(`${BASE_URL}/documents`);
  documentsCache.set(userId, documentsRequest);

  try {
    const response = await documentsRequest;
    if (!response.success || response.data === null) {
      if (documentsCache.get(userId) === documentsRequest) {
        invalidateDocumentsCache(userId);
      }
    }
    return response;
  } catch (error) {
    if (documentsCache.get(userId) === documentsRequest) {
      invalidateDocumentsCache(userId);
    }
    throw error;
  }
}

export const uploadDocument = async (
  file: File,
  userId: string,
): Promise<ApiResponse<KnowledgeDoc>> => {
  const formData = new FormData();
  formData.append('file', file);

  const token = localStorage.getItem('auth-token') ?? '';
  const response = await fetch(`${BASE_URL}/documents`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: formData,
  });

  if (response.status === 401) {
    const message = await readErrorMessage(response, 'Invalid credentials');
    if (localStorage.getItem('auth-token')) {
      localStorage.removeItem('auth-token');
      window.location.href = '/login';
    }
    throw new Error(message);
  }

  if (!response.ok) {
    throw new Error(await readErrorMessage(response, 'Request failed'));
  }

  invalidateDocumentsCache(userId);
  return response.json();
};

export async function deleteDocument(
  id: string,
  userId: string,
): Promise<ApiResponse<null>> {
  const response = await request<null>(
    `${BASE_URL}/documents/${encodeURIComponent(id)}`,
    {
      method: 'DELETE',
    },
  );
  if (response.success) {
    invalidateDocumentsCache(userId);
  }
  return response;
}

export const getChats = (): Promise<ApiResponse<Chat[]>> =>
  request<Chat[]>(`${BASE_URL}/chats`);

export const getChat = (
  id: string,
): Promise<ApiResponse<{ chat: Chat; messages: Message[] }>> =>
  request<{ chat: Chat; messages: Message[] }>(
    `${BASE_URL}/chats/${encodeURIComponent(id)}`,
  );
export const createChat = (title: string): Promise<ApiResponse<Chat>> =>
  request<Chat>(`${BASE_URL}/chats`, {
    method: 'POST',
    body: JSON.stringify({ title }),
  });

export const sendMessage = (
  chatId: string,
  question: string,
): Promise<ApiResponse<Message[]>> =>
  request<Message[]>(
    `${BASE_URL}/chats/${encodeURIComponent(chatId)}/messages`,
    {
      method: 'POST',
      body: JSON.stringify({ question }),
    },
  );
