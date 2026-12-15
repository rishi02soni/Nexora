
import type { IconType } from "react-icons"

import {
  SiLeetcode,
  SiGithub,
  SiCodeforces,
  SiCodechef,
  SiHackerrank,
  SiGeeksforgeeks,
} from "react-icons/si"

import { FaLinkedin } from "react-icons/fa"

import type {
  CodingPlatform,
} from "@/features/students/types/student.types"

interface PlatformConfiguration {
  name: string
  description: string
  icon: IconType
  color: string
  background: string
  border: string
  website: string
  features: string[]
}

export const platformOrder: CodingPlatform[] = [
  "LEETCODE",
  "GITHUB",
  "CODEFORCES",
  "CODECHEF",
  "HACKERRANK",
  "GEEKSFORGEEKS",
  "LINKEDIN",
]

export const platformConfig: Record<
  CodingPlatform,
  PlatformConfiguration
> = {
  LEETCODE: {
    name: "LeetCode",
    description: "Data structures and algorithms",
    icon: SiLeetcode,
    color: "#FFA116",
    background: "bg-orange-500/10",
    border: "border-orange-500/20",
    website: "https://leetcode.com",
    features: [
      "Problems solved",
      "Contest rating",
      "Difficulty breakdown",
    ],
  },

  GITHUB: {
    name: "GitHub",
    description: "Development and open source",
    icon: SiGithub,
    color: "#FFFFFF",
    background: "bg-white/10",
    border: "border-white/10",
    website: "https://github.com",
    features: [
      "Repositories",
      "Contributions",
      "Programming languages",
    ],
  },

  CODEFORCES: {
    name: "Codeforces",
    description: "Competitive programming",
    icon: SiCodeforces,
    color: "#60A5FA",
    background: "bg-blue-500/10",
    border: "border-blue-500/20",
    website: "https://codeforces.com",
    features: [
      "Contest rating",
      "Maximum rating",
      "Competitive rank",
    ],
  },

  CODECHEF: {
    name: "CodeChef",
    description: "Programming competitions",
    icon: SiCodechef,
    color: "#C5A58B",
    background: "bg-amber-500/10",
    border: "border-amber-500/20",
    website: "https://www.codechef.com",
    features: [
      "Star rating",
      "Contest performance",
      "Problems solved",
    ],
  },

  HACKERRANK: {
    name: "HackerRank",
    description: "Technical skills and assessments",
    icon: SiHackerrank,
    color: "#2EC866",
    background: "bg-green-500/10",
    border: "border-green-500/20",
    website: "https://www.hackerrank.com",
    features: [
      "Skill badges",
      "Certifications",
      "Problem solving",
    ],
  },

  GEEKSFORGEEKS: {
    name: "GeeksforGeeks",
    description: "Coding practice and learning",
    icon: SiGeeksforgeeks,
    color: "#2F8D46",
    background: "bg-emerald-500/10",
    border: "border-emerald-500/20",
    website: "https://www.geeksforgeeks.org",
    features: [
      "Coding score",
      "Problems solved",
      "Practice activity",
    ],
  },

  LINKEDIN: {
    name: "LinkedIn",
    description: "Professional developer identity",
    icon: FaLinkedin,
    color: "#0A66C2",
    background: "bg-blue-500/10",
    border: "border-blue-500/20",
    website: "https://www.linkedin.com",
    features: [
      "Professional profile",
      "Experience",
      "Career achievements",
    ],
  },
}
