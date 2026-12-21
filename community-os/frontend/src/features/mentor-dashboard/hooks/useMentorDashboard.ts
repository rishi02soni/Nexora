
import { useMemo } from "react";

import { useMentorStore } from "@/stores/mentor.store";
import { useCohortStore } from "@/stores/cohort.store";
import { useStudentStore } from "@/stores/student.store";

import {
  buildMentorDashboard,
  getPreviewMentor,
} from "../services/mentor-dashboard.service";

interface UseMentorDashboardOptions {
  mentorId?: string;
  isPreview?: boolean;
}

export function useMentorDashboard({
  mentorId,
  isPreview = import.meta.env.DEV,
}: UseMentorDashboardOptions = {}) {
  // Subscribe to Zustand stores
  const mentors = useMentorStore((state) => state.mentors);

  const cohorts = useCohortStore((state) => state.cohorts);

  const students = useStudentStore((state) => state.students);

  // Preview is strictly development-only
  const previewMode = isPreview && import.meta.env.DEV;

  // Select the current mentor
  const mentor = useMemo(() => {
    if (mentorId) {
      return mentors.find((item) => item.id === mentorId);
    }

    if (previewMode) {
      return getPreviewMentor(mentors);
    }

    return undefined;
  }, [mentorId, mentors, previewMode]);

  // Build dashboard data from the stores
  const data = useMemo(() => {
    if (!mentor) {
      return null;
    }

    if (!previewMode && mentor.status !== "ACTIVE") {
      return null;
    }

    return buildMentorDashboard({
      mentor,
      mentors,
      cohorts,
      students,
      isPreview: previewMode,
    });
  }, [mentor, mentors, cohorts, students, previewMode]);

  return {
    data,
    mentor,
    isLoading: false,
    isAvailable: data !== null,
    isPreview: previewMode,
  };
}
