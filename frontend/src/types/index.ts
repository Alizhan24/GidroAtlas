export enum UserRole {
  GUEST = "guest",
  EXPERT = "expert",
}

export enum ResourceType {
  LAKE = "озеро",
  CANAL = "канал",
  RESERVOIR = "водохранилище",
}

export enum WaterType {
  FRESH = "пресная",
  SALT = "непресная",
}

export type PriorityLevel = "High" | "Medium" | "Low";

export interface User {
  id: string;
  login: string;
  role: UserRole;
}

export interface WaterResource {
  id: string;
  name: string;
  region: string;
  resource_type: ResourceType;
  water_type: WaterType;
  fauna: boolean;
  passport_date: string | null;
  technical_condition: number; // 1-5
  latitude: number;
  longitude: number;
  pdf_url: string | null;
  priority_score?: number;
  priority_level?: PriorityLevel;
  risk_probability?: number; // Risk prediction: 0.0-1.0
  risk_analysis?: string; // Risk analysis text
}

export interface WaterResourceListResponse {
  items: WaterResource[];
  total: number;
  page: number;
  page_size: number;
}

export interface LoginCredentials {
  login: string;
  password: string;
}

export interface TokenResponse {
  access_token: string;
  token_type: string;
  role: UserRole;
}

export interface FilterParams {
  region?: string;
  resource_type?: ResourceType;
  water_type?: WaterType;
  fauna?: boolean;
  passport_date_from?: string;
  passport_date_to?: string;
  technical_condition?: number;
  sort_by?: string;
  sort_order?: "asc" | "desc";
  page?: number;
  page_size?: number;
}

