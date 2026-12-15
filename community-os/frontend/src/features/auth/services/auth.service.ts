
import api from "@/services/api"

import type {
  LoginRequest,
  RegisterRequest,
  RegisterResponse,
  AuthResponse,
  User,
} from "@/features/auth/types/auth.types"

export const authService = {
  login: async (
    credentials: LoginRequest
  ): Promise<AuthResponse> => {
    const response = await api.post<AuthResponse>(
      "/auth/login",
      credentials
    )

    return response.data
  },

  register: async (
    data: RegisterRequest
  ): Promise<RegisterResponse> => {
    const response = await api.post<RegisterResponse>(
      "/auth/register",
      data
    )

    return response.data
  },

  getCurrentUser: async (): Promise<User> => {
    const response = await api.get<User>("/auth/me")

    return response.data
  },

  refresh: async (): Promise<AuthResponse> => {
    const response = await api.post<AuthResponse>(
      "/auth/refresh"
    )

    return response.data
  },

  logout: async (): Promise<void> => {
    await api.post("/auth/logout")
  },
}
