import axios, { AxiosInstance, InternalAxiosRequestConfig } from 'axios';
import { authService } from './auth';
import { TokenResponse, WaterResource, WaterResourceListResponse, LoginCredentials, FilterParams } from '../types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

class ApiClient {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Request interceptor to add token
    this.client.interceptors.request.use(
      (config: InternalAxiosRequestConfig) => {
        const token = authService.getToken();
        if (token && config.headers) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Response interceptor to handle errors
    this.client.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401) {
          authService.clearAuth();
          window.location.href = '/login';
        }
        return Promise.reject(error);
      }
    );
  }

  // Auth endpoints
  async login(credentials: LoginCredentials): Promise<TokenResponse> {
    const response = await this.client.post<TokenResponse>('/api/auth/login', credentials);
    return response.data;
  }

  async logout(): Promise<void> {
    await this.client.post('/api/auth/logout');
  }

  // Objects endpoints
  async getObjects(params?: FilterParams): Promise<WaterResourceListResponse> {
    const response = await this.client.get<WaterResourceListResponse>('/api/objects', { params });
    return response.data;
  }

  async getObject(id: string): Promise<WaterResource> {
    const response = await this.client.get<WaterResource>(`/api/objects/${id}`);
    return response.data;
  }

  async getPriorityList(params?: FilterParams): Promise<WaterResource[]> {
    const response = await this.client.get<WaterResource[]>('/api/objects/priority', { params });
    return response.data;
  }

  async getPassport(id: string): Promise<{ pdf_url: string | null; available: boolean }> {
    const response = await this.client.get(`/api/objects/${id}/passport`);
    return response.data;
  }

  async getInspectionPlan(id: string): Promise<{ plan: string; object_name: string }> {
    const response = await this.client.get(`/api/objects/${id}/inspection-plan`);
    return response.data;
  }
}

export const apiClient = new ApiClient();

