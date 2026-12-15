
import { useState } from "react"
import { Link } from "react-router-dom"
import {
  GraduationCap,
  Users,
  Eye,
  EyeOff,
  ArrowRight,
  CheckCircle2,
} from "lucide-react"

import { useForm, useWatch } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"

import {
  registerSchema,
  type RegisterFormData,
} from "@/features/auth/schemas/auth.schema"

const roles = [
  {
    value: "STUDENT",
    title: "Student",
    description: "Learn, compete and grow",
    icon: GraduationCap,
  },
  {
    value: "MENTOR",
    title: "Mentor",
    description: "Guide and empower students",
    icon: Users,
  },
] as const

const inputClass =
  "h-12 w-full rounded-lg border border-zinc-800 bg-zinc-900 px-4 text-sm text-white outline-none transition placeholder:text-zinc-500 focus:border-indigo-500"

export default function RegisterPage() {
  const [showPassword, setShowPassword] = useState(false)

  const [showConfirmPassword, setShowConfirmPassword] =
    useState(false)

  const [message, setMessage] = useState("")

  const {
    register,
    handleSubmit,
    setValue,
    control,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: "",
      email: "",
      password: "",
      confirmPassword: "",
      role: "STUDENT",
    },
  })

  // React Compiler compatible role subscription
  const selectedRole = useWatch({
    control,
    name: "role",
  })

  const onSubmit = () => {
    setMessage(
      "Registration form validated successfully. Backend integration is pending."
    )
  }

  return (
    <div>

      {/* Mobile Branding */}
      <Link
        to="/"
        className="mb-6 block text-2xl font-bold tracking-widest text-indigo-400 lg:hidden"
      >
        NEXORA
      </Link>

      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">
          Create your account
        </h1>

        <p className="mt-2 text-sm text-zinc-400">
          Start your journey with NEXORA.
        </p>
      </div>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-5"
        noValidate
      >

        {/* Role Selection */}
        <fieldset>
          <legend className="mb-3 text-sm font-medium">
            Join NEXORA as
          </legend>

          <input type="hidden" {...register("role")} />

          <div className="grid grid-cols-2 gap-3">
            {roles.map((role) => {
              const isSelected = selectedRole === role.value

              return (
                <button
                  key={role.value}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() =>
                    setValue("role", role.value, {
                      shouldValidate: true,
                      shouldDirty: true,
                    })
                  }
                  className={`relative rounded-xl border p-4 text-left transition ${
                    isSelected
                      ? "border-indigo-500 bg-indigo-500/10"
                      : "border-zinc-800 bg-zinc-900 hover:border-zinc-600"
                  }`}
                >
                  <role.icon
                    size={26}
                    className="mb-3 text-indigo-400"
                  />

                  {isSelected && (
                    <CheckCircle2
                      size={17}
                      className="absolute right-3 top-3 text-indigo-400"
                    />
                  )}

                  <h3 className="text-sm font-semibold">
                    {role.title}
                  </h3>

                  <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                    {role.description}
                  </p>
                </button>
              )
            })}
          </div>

          {errors.role && (
            <p className="mt-2 text-xs text-red-400">
              {errors.role.message}
            </p>
          )}

          {selectedRole === "MENTOR" && (
            <p className="mt-3 text-xs text-indigo-300">
              Mentor access will require approval.
            </p>
          )}
        </fieldset>

        {/* Full Name */}
        <div>
          <label
            htmlFor="fullName"
            className="mb-2 block text-sm font-medium"
          >
            Full name
          </label>

          <input
            id="fullName"
            type="text"
            autoComplete="name"
            placeholder="Enter your full name"
            aria-invalid={!!errors.fullName}
            {...register("fullName")}
            className={inputClass}
          />

          {errors.fullName && (
            <p className="mt-2 text-xs text-red-400">
              {errors.fullName.message}
            </p>
          )}
        </div>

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
            aria-invalid={!!errors.email}
            {...register("email")}
            className={inputClass}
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
              autoComplete="new-password"
              placeholder="Create a strong password"
              aria-invalid={!!errors.password}
              {...register("password")}
              className={`${inputClass} pr-12`}
            />

            <button
              type="button"
              aria-label={
                showPassword ? "Hide password" : "Show password"
              }
              onClick={() =>
                setShowPassword((previous) => !previous)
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

        {/* Confirm Password */}
        <div>
          <label
            htmlFor="confirmPassword"
            className="mb-2 block text-sm font-medium"
          >
            Confirm password
          </label>

          <div className="relative">
            <input
              id="confirmPassword"
              type={
                showConfirmPassword ? "text" : "password"
              }
              autoComplete="new-password"
              placeholder="Confirm your password"
              aria-invalid={!!errors.confirmPassword}
              {...register("confirmPassword")}
              className={`${inputClass} pr-12`}
            />

            <button
              type="button"
              aria-label={
                showConfirmPassword
                  ? "Hide confirm password"
                  : "Show confirm password"
              }
              onClick={() =>
                setShowConfirmPassword(
                  (previous) => !previous
                )
              }
              className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white"
            >
              {showConfirmPassword ? (
                <EyeOff size={18} />
              ) : (
                <Eye size={18} />
              )}
            </button>
          </div>

          {errors.confirmPassword && (
            <p className="mt-2 text-xs text-red-400">
              {errors.confirmPassword.message}
            </p>
          )}
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 text-sm font-semibold text-white transition hover:bg-indigo-500"
        >
          Create{" "}
          {selectedRole === "STUDENT" ? "Student" : "Mentor"}{" "}
          Account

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

      {/* Login Link */}
      <p className="mt-6 text-center text-sm text-zinc-400">
        Already have an account?{" "}
        <Link
          to="/login"
          className="font-medium text-indigo-400 hover:text-indigo-300"
        >
          Sign In
        </Link>
      </p>

    </div>
  )
}
