
import type {
  CodingPlatform,
} from "@/features/students/types/student.types"

import {
  platformConfig,
} from "../config/platform.config"

interface PlatformLogoProps {
  platform: CodingPlatform
  size?: number
  className?: string
  showBackground?: boolean
}

export default function PlatformLogo({
  platform,
  size = 26,
  className = "",
  showBackground = true,
}: PlatformLogoProps) {
  const config = platformConfig[platform]

  const Icon = config.icon

  if (!showBackground) {
    return (
      <Icon
        size={size}
        color={config.color}
        aria-hidden="true"
        className={className}
      />
    )
  }

  return (
    <div
      className={`inline-flex shrink-0 items-center justify-center rounded-xl border ${config.background} ${config.border} ${className}`}
      style={{
        width: size + 22,
        height: size + 22,
      }}
    >
      <Icon
        size={size}
        color={config.color}
        aria-hidden="true"
      />
    </div>
  )
}
