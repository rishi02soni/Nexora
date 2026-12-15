
import { useEffect } from "react"

import AppRoutes from "@/routes/AppRoutes"

import {
  initializeMentorCohortSync,
} from "@/integrations/mentor-cohort.sync"

export default function App() {
  useEffect(() => {
    if (!import.meta.env.DEV) {
      return
    }

    const cleanup =
      initializeMentorCohortSync()

    return cleanup
  }, [])

  return <AppRoutes />
}
