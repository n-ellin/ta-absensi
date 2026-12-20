import api from "@/core/api/api";
import type {
  ApiResponse,
  AuthData,
  AuthMeResponse,
  ChangePasswordPayload,
  ForgotPasswordPayload,
  GoogleLoginPayload,
  LoginPayload,
  RefreshPayload,
  RegisterPayload,
  ResetPasswordPayload,
  User,
} from "../interface/auth";
import { findDummyAccount, isDummyAuthEnabled, toDummyAuthData } from "./mockAuth";

// Semua endpoint BE memakai envelope { success, code, message, data }
export const AuthServices = {
  async register(payload: RegisterPayload): Promise<ApiResponse<User>> {
    const response = await api.post("/auth/register", payload);
    return response.data;
  },

  async login(payload: LoginPayload): Promise<ApiResponse<AuthData>> {
    if (isDummyAuthEnabled()) {
      const account = findDummyAccount(payload.identifier, payload.password);
      if (account) {
        return {
          success: true,
          code: "SUCCESS",
          message: "Login berhasil (dummy).",
          data: toDummyAuthData(account.user),
        };
      }
      // Jika mode dummy aktif tapi kredensial tidak cocok, tetap coba backend (jika ada),
      // agar akun real tidak terblokir.
      try {
        const response = await api.post("/auth/login", payload);
        return response.data;
      } catch (err) {
        throw err;
      }
    }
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
    if (isDummyAuthEnabled() && payload.refresh_token.startsWith("dummy-refresh-")) {
      const id = Number(payload.refresh_token.replace("dummy-refresh-", ""));
      const fallback = { id, email: "dummy@local", name: "Dummy User", is_active: true, roles: ["siswa"] as string[] };
      return { success: true, code: "SUCCESS", message: "Token refreshed (dummy).", data: toDummyAuthData(fallback) };
    }
    const response = await api.post("/auth/refresh", payload);
    return response.data;
  },

  async logout(payload: RefreshPayload): Promise<ApiResponse<null>> {
    if (isDummyAuthEnabled() && payload.refresh_token.startsWith("dummy-refresh-")) {
      return { success: true, code: "SUCCESS", message: "Logout berhasil (dummy).", data: null };
    }
    const response = await api.post("/auth/logout", payload);
    return response.data;
  },

  async logoutAll(): Promise<ApiResponse<{ revoked_sessions: number }>> {
    if (isDummyAuthEnabled()) {
      return { success: true, code: "SUCCESS", message: "Logout semua berhasil (dummy).", data: { revoked_sessions: 1 } };
    }
    const response = await api.post("/auth/logout-all");
    return response.data;
  },

  async forgotPassword(
    payload: ForgotPasswordPayload,
  ): Promise<ApiResponse<null>> {
    const response = await api.post("/auth/forgot-password", payload);
    return response.data;
  },

  async resendForgotPassword(
    payload: ForgotPasswordPayload,
  ): Promise<ApiResponse<null>> {
    const response = await api.post("/auth/forgot-password/resend", payload);
    return response.data;
  },

  async resetPassword(
    payload: ResetPasswordPayload,
  ): Promise<ApiResponse<null>> {
    const response = await api.post("/auth/forgot-password/verify", payload);
    return response.data;
  },

  async requestChangePassword(): Promise<ApiResponse<null>> {
    const response = await api.post("/auth/change-password/request");
    return response.data;
  },

  async resendChangePassword(): Promise<ApiResponse<null>> {
    const response = await api.post("/auth/change-password/resend");
    return response.data;
  },

  async changePassword(
    payload: ChangePasswordPayload,
  ): Promise<ApiResponse<null>> {
    const response = await api.post("/auth/change-password/verify", payload);
    return response.data;
  },
};

