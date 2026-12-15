
import { useMentorStore } from "@/stores/mentor.store"
import { useCohortStore } from "@/stores/cohort.store"

import {
  synchronizeMentorCohortIds,
} from "@/features/mentors/services/mentor-assignment.service"

function synchronizeAssignments() {
  if (!import.meta.env.DEV) return

  const cohorts =
    useCohortStore.getState().cohorts

  const mentors =
    useMentorStore.getState().mentors

  const synchronizedMentors =
    synchronizeMentorCohortIds(
      mentors,
      cohorts
    )

  if (synchronizedMentors !== mentors) {
    useMentorStore.setState({
      mentors: synchronizedMentors,
    })
  }
}

export function initializeMentorCohortSync(): () => void {
  if (!import.meta.env.DEV) {
    return () => {}
  }

  // Synchronize existing persisted records
  synchronizeAssignments()

  // Synchronize whenever cohort records change
  const unsubscribeCohorts =
    useCohortStore.subscribe(
      (state, previousState) => {
        if (
          state.cohorts !== previousState.cohorts
        ) {
          synchronizeAssignments()
        }
      }
    )

  // Synchronize whenever mentor records change
  const unsubscribeMentors =
    useMentorStore.subscribe(
      (state, previousState) => {
        if (
          state.mentors !== previousState.mentors
        ) {
          synchronizeAssignments()
        }
      }
    )

  return () => {
    unsubscribeCohorts()
    unsubscribeMentors()
  }
}
