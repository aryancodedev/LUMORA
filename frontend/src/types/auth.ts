// =============================================================================
// Auth Types — Supabase auth models
// =============================================================================

export type UserRole = 'admin' | 'engineer' | 'viewer';

export interface User {
  id: string;
  email: string;
  display_name?: string;
  role: UserRole;
  avatar_url?: string;
  created_at: string;
  updated_at: string;
}

export interface UserPreferences {
  theme: 'dark' | 'light' | 'system';
  default_weights_temporal: number;
  default_weights_semantic: number;
  default_weights_topological: number;
  notifications_enabled: boolean;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface SignupCredentials {
  email: string;
  password: string;
  display_name: string;
}
