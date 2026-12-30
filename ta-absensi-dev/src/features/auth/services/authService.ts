import api from "@/core/api/api";
import type {
  ApiResponse,
  AuthData,
  AuthMeResponse,
  GoogleLoginPayload,
  LoginPayload,
  RefreshPayload,
  RegisterPayload,
  User,
} from "../interface/auth";

// Semua endpoint BE memakai envelope { success, code, message, data }
export const AuthServices = {
  async register(payload: RegisterPayload): Promise<ApiResponse<User>> {
    const response = await api.post("/auth/register", payload);
    return response.data;
  },

  async login(payload: LoginPayload): Promise<ApiResponse<AuthData>> {
    const response = await api.post("/auth/login", payload);
    return response.data;
  },

  async googleLogin(
    payload: GoogleLoginPayload,
  ): Promise<ApiResponse<AuthData>> {
    const response = await api.post("/auth/google", payload);
    return response.data;
  },

  async me(): Promise<ApiResponse<AuthMeResponse>> {
    const response = await api.get("/auth/me");
    return response.data;
  },

  async refresh(payload: RefreshPayload): Promise<ApiResponse<AuthData>> {
    const response = await api.post("/auth/refresh", payload);
    return response.data;
  },

  async logout(payload: RefreshPayload): Promise<ApiResponse<null>> {
    const response = await api.post("/auth/logout", payload);
    return response.data;
  },

  async logoutAll(): Promise<ApiResponse<{ revoked_sessions: number }>> {
    const response = await api.post("/auth/logout-all");
    return response.data;
  },
};
