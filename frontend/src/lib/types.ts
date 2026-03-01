export type Role = "read_only" | "read_write" | "admin";

export type AuthUser = {
  id: string;
  email: string;
  role: Role;
};

export type LoginResponse = {
  access_token: string;
  token_type: string;
  role: Role;
};

export type RegisterResponse = {
  user_id: string;
  email: string;
  role: Role;
};

export type DataRecord = {
  id: string;
  title: string;
  content: string;
  created_by: string | null;
  created_at: string;
  updated_at: string;
};

export type DataRecordPayload = {
  title: string;
  content: string;
};

export type UserRecord = {
  id: string;
  email: string;
  role: Role;
  created_at: string;
};

export type RoleUpdate = {
  role: Role;
};
