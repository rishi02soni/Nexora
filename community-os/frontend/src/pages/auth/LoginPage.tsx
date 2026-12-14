
import { useState } from "react"
import { Link } from "react-router-dom"
import { Eye, EyeOff, ArrowRight } from "lucide-react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"

import {
  loginSchema,
  type LoginFormData,
} from "@/features/auth/schemas/auth.schema"

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false)
  const [message, setMessage] = useState("")

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  })

  const onSubmit = () => {
    setMessage(
      "Form validated successfully. Authentication service is not connected yet."
    )
  }

  return (
    <div>

      {/* Mobile Branding */}
      <div className="mb-8 lg:hidden">
        <Link
          to="/"
          className="text-2xl font-bold tracking-widest text-indigo-400"
        >
          NEXORA
        </Link>
      </div>

      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">
          Welcome back
        </h1>

        <p className="mt-2 text-sm text-zinc-400">
          Sign in to continue your journey with NEXORA.
        </p>
      </div>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-6"
        noValidate
      >

        {/* Email */}
        <div>
          <label
            htmlFor="email"
            className="mb-2 block text-sm font-medium"
          >
            Email address
          </label>

          <input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            {...register("email")}
            className="h-12 w-full rounded-lg border border-zinc-800 bg-zinc-900 px-4 text-sm outline-none transition focus:border-indigo-500"
          />

          {errors.email && (
            <p className="mt-2 text-xs text-red-400">
              {errors.email.message}
            </p>
          )}
        </div>

        {/* Password */}
        <div>
          <label
            htmlFor="password"
            className="mb-2 block text-sm font-medium"
          >
            Password
          </label>

          <div className="relative">
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="Enter your password"
              {...register("password")}
              className="h-12 w-full rounded-lg border border-zinc-800 bg-zinc-900 px-4 pr-12 text-sm outline-none transition focus:border-indigo-500"
            />

            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={
                showPassword ? "Hide password" : "Show password"
              }
              className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white"
            >
              {showPassword ? (
                <EyeOff size={18} />
              ) : (
                <Eye size={18} />
              )}
            </button>
          </div>

          {errors.password && (
            <p className="mt-2 text-xs text-red-400">
              {errors.password.message}
            </p>
          )}
        </div>

        {/* Submit */}
        <button
          type="submit"
          className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 text-sm font-semibold transition hover:bg-indigo-500"
        >
          Sign In
          <ArrowRight size={17} />
        </button>

        {message && (
          <p
            role="status"
            className="rounded-lg border border-indigo-500/20 bg-indigo-500/10 p-3 text-sm text-indigo-300"
          >
            {message}
          </p>
        )}

      </form>

      {/* Registration Link */}
      <p className="mt-8 text-center text-sm text-zinc-400">
        Don't have an account?{" "}
        <Link
          to="/register"
          className="font-medium text-indigo-400 hover:text-indigo-300"
        >
          Create an account
        </Link>
      </p>

    </div>
  )
}
