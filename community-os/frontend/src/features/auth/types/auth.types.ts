
export type UserRole = "STUDENT" | "MENTOR" | "ADMIN"

export type AccountStatus =
  | "ACTIVE"
  | "PENDING"
  | "SUSPENDED"

export interface User {
  id: string
  fullName: string
  email: string
  role: UserRole
  status: AccountStatus
  avatarUrl?: string
  onboardingCompleted: boolean
  createdAt: string
}

export interface LoginRequest {
  email: string
  password: string
}

export interface RegisterRequest {
  fullName: string
  email: string
  password: string
  role: "STUDENT" | "MENTOR"
}

export interface AuthResponse {
  user: User
  accessToken: string
}

export interface RegisterResponse {
  message: string
  user: User
}

export interface ApiError {
  message: string
  status: number
  timestamp?: string
  errors?: Record<string, string>
}
