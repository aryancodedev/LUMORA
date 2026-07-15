import { createClient } from '@supabase/supabase-js';
import { SUPABASE_URL, SUPABASE_ANON_KEY } from '@/config/constants';
import type { LoginCredentials, SignupCredentials, User } from '@/types';

// Initialize Supabase if variables are present
export const supabase = SUPABASE_URL && SUPABASE_ANON_KEY
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;

export const authService = {
  /**
   * Login user.
   */
  login: async (credentials: LoginCredentials): Promise<{ user: User; token: string }> => {
    if (supabase) {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: credentials.email,
        password: credentials.password,
      });
      if (error) throw new Error(error.message);
      if (!data.user) throw new Error('Authentication failed');

      const user: User = {
        id: data.user.id,
        email: data.user.email!,
        display_name: data.user.user_metadata.display_name || 'Engineer',
        role: (data.user.user_metadata.role as any) || 'engineer',
        created_at: data.user.created_at,
        updated_at: new Date().toISOString(),
      };
      return { user, token: data.session?.access_token || '' };
    } else {
      // Mock fallback for development
      await new Promise((resolve) => setTimeout(resolve, 800));
      if (credentials.email === 'admin@lumora.ai' && credentials.password === 'admin123') {
        const user: User = {
          id: 'mock-u-101',
          email: credentials.email,
          display_name: 'Lead Site Reliability Engineer',
          role: 'admin',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        };
        return { user, token: 'mock-jwt-token' };
      }
      if (credentials.password.length >= 6) {
        const user: User = {
          id: 'mock-u-102',
          email: credentials.email,
          display_name: credentials.email.split('@')[0],
          role: 'engineer',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        };
        return { user, token: 'mock-jwt-token' };
      }
      throw new Error('Invalid email or password (use admin@lumora.ai / admin123)');
    }
  },

  /**
   * Sign up user.
   */
  signup: async (credentials: SignupCredentials): Promise<{ user: User; token: string }> => {
    if (supabase) {
      const { data, error } = await supabase.auth.signUp({
        email: credentials.email,
        password: credentials.password,
        options: {
          data: {
            display_name: credentials.display_name,
            role: 'engineer',
          },
        },
      });
      if (error) throw new Error(error.message);
      if (!data.user) throw new Error('Sign up failed');

      const user: User = {
        id: data.user.id,
        email: data.user.email!,
        display_name: credentials.display_name,
        role: 'engineer',
        created_at: data.user.created_at,
        updated_at: new Date().toISOString(),
      };
      return { user, token: data.session?.access_token || '' };
    } else {
      // Mock fallback
      await new Promise((resolve) => setTimeout(resolve, 800));
      const user: User = {
        id: `mock-u-${Math.random().toString(36).substr(2, 9)}`,
        email: credentials.email,
        display_name: credentials.display_name,
        role: 'engineer',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      return { user, token: 'mock-jwt-token' };
    }
  },

  /**
   * Log out.
   */
  logout: async (): Promise<void> => {
    if (supabase) {
      const { error } = await supabase.auth.signOut();
      if (error) throw new Error(error.message);
    }
  },

  /**
   * Get current authenticated user profile.
   */
  getCurrentUser: async (): Promise<User | null> => {
    if (supabase) {
      const { data: { user }, error } = await supabase.auth.getUser();
      if (error || !user) return null;

      return {
        id: user.id,
        email: user.email!,
        display_name: user.user_metadata.display_name || 'Engineer',
        role: (user.user_metadata.role as any) || 'engineer',
        created_at: user.created_at,
        updated_at: new Date().toISOString(),
      };
    } else {
      const token = localStorage.getItem('lumora_token');
      if (!token) return null;
      return {
        id: 'mock-u-101',
        email: 'admin@lumora.ai',
        display_name: 'Lead Site Reliability Engineer',
        role: 'admin',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
    }
  },
};
