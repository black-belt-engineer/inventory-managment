import type { LoginResponse } from './schemas';
import {
  loginResponseSchema,
  assetSchema,
  assetLogSchema,
  employeeListItemSchema,
} from './schemas';
import type { Asset, AssetLog, EmployeeListItem } from './schemas';

const API_BASE = '/api';

function getToken(): string | null {
  return localStorage.getItem('access_token');
}

async function request<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getToken();
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...options.headers,
  };
  if (token) {
    (headers as Record<string, string>)['Authorization'] = `Bearer ${token}`;
  }
  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error(err.message || `HTTP ${res.status}`);
  }
  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

export const api = {
  async login(email: string, password: string): Promise<LoginResponse> {
    const data = await request<unknown>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    return loginResponseSchema.parse(data);
  },

  async getAssets(): Promise<Asset[]> {
    const data = await request<unknown>('/assets');
    const arr = Array.isArray(data) ? data : (data as { data?: unknown[] }).data ?? [];
    return arr.map((item) => assetSchema.parse(item));
  },

  async createAsset(body: {
    name: string;
    type: string;
    category: string;
    serialNumber: string;
  }): Promise<Asset> {
    const data = await request<unknown>('/assets', {
      method: 'POST',
      body: JSON.stringify(body),
    });
    return assetSchema.parse(data);
  },

  async getAsset(id: string): Promise<Asset> {
    const data = await request<unknown>(`/assets/${id}`);
    return assetSchema.parse(data);
  },

  async getAssetLog(id: string): Promise<AssetLog[]> {
    const data = await request<unknown>(`/assets/${id}/log`);
    const arr = Array.isArray(data) ? data : [];
    return arr.map((item) => assetLogSchema.parse(item));
  },

  async getAgingAssets(): Promise<Asset[]> {
    const data = await request<unknown>('/risk/aging');
    const arr = Array.isArray(data) ? data : [];
    return arr.map((item) => assetSchema.parse(item));
  },

  async getEmployees(): Promise<EmployeeListItem[]> {
    const data = await request<unknown>('/employees');
    const arr = Array.isArray(data) ? data : [];
    return arr.map((item) => employeeListItemSchema.parse(item));
  },

  async updateAssetStatus(
    id: string,
    dto: {
      status: string;
      description: string;
      ownerType?: string;
      ownerId?: string;
    },
  ): Promise<Asset> {
    const data = await request<unknown>(`/assets/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify(dto),
    });
    return assetSchema.parse(data);
  },
};
