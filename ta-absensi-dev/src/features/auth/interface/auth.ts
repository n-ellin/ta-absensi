export interface FieldError {
  field: string;
  code: string;
  message: string;
}

// Kontrak BE: setiap respons memakai envelope { success, code, message, data }
export interface ApiResponse<T> {
  success: boolean;
  code: string;
  message: string;
  data: T | null;
  errors?: Array<FieldError | string>;
}

export interface User {
  id: number;
  name: string;
  email: string;
  username?: string | null;
  nisn?: string | null;
  avatar_url?: string | null;
  is_active: boolean;
  roles: string[];
}

export interface AuthStudentSummary {
  nisn: string;
  class_id: number | null;
  siswa_inti_position: string | null;
}

export interface AuthMeResponse extends User {
  student?: AuthStudentSummary;
}

export interface AuthData {
  user: User;
  access_token: string;
  refresh_token: string;
  token_type: string;
  expires_in: number;
}

export interface RegisterPayload {
  name: string;
  email: string;
  nisn: string;
  password: string;
  confirm_password: string;
}

export interface LoginPayload {
  identifier: string;
  password: string;
  device_info?: string;
}

export interface RefreshPayload {
  refresh_token: string;
}

export interface ForgotPasswordPayload {
  email: string;
}

export interface ResetPasswordPayload {
  email: string;
  code: string;
  new_password: string;
}

export interface ChangePasswordPayload {
  code: string;
  new_password: string;
}

export interface GoogleLoginPayload {
  id_token: string;
  nisn?: string;
  name?: string;
  device_info?: string;
}

export interface GoogleProfileData {
  email: string;
  name: string;
  avatar_url?: string;
}

export interface GoogleRegistrationState {
  idToken: string;
  email: string;
  name: string;
  avatarUrl?: string;
}
