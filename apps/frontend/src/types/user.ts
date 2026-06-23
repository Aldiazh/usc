export interface User {
  id: number;
  name: string;
  username: string | null;
  role: 'admin' | 'host' | 'participant';
  institution: string | null;
  team_name: string | null;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface UserStats {
  total: number;
  active: number;
  inactive: number;
  by_role: {
    admin?: number;
    host?: number;
    participant?: number;
  };
}

export interface UserListParams {
  page: number;
  per_page?: number;
  search?: string;
  role?: string;
  is_active?: string | boolean;
}

export interface UserListResponse {
  current_page: number;
  data: User[];
  first_page_url: string;
  from: number;
  last_page: number;
  last_page_url: string;
  next_page_url: string | null;
  path: string;
  per_page: number;
  prev_page_url: string | null;
  to: number;
  total: number;
}

export interface UserPayload {
  name: string;
  username?: string | null;
  password?: string;
  role: string;
  institution?: string | null;
  team_name?: string | null;
  is_active: boolean;
}
