
import type { MentorDashboardData } from "@/features/mentor-dashboard/types/mentor-dashboard.types";

import MentorWelcomeBanner from "@/features/mentor-dashboard/components/MentorWelcomeBanner";
import MentorOverviewStats from "@/features/mentor-dashboard/components/MentorOverviewStats";
import MentorCohorts from "@/features/mentor-dashboard/components/MentorCohorts";
import MentorStudents from "@/features/mentor-dashboard/components/MentorStudents";
import MentorUpcomingSessions from "@/features/mentor-dashboard/components/MentorUpcomingSessions";
import MentorAssignments from "@/features/mentor-dashboard/components/MentorAssignments";
import MentorPerformance from "@/features/mentor-dashboard/components/MentorPerformance";
import MentorAvailability from "@/features/mentor-dashboard/components/MentorAvailability";
import MentorFeedback from "@/features/mentor-dashboard/components/MentorFeedback";
import MentorRecentActivity from "@/features/mentor-dashboard/components/MentorRecentActivity";
import MentorNotifications from "@/features/mentor-dashboard/components/MentorNotifications";

interface MentorDashboardProps {
  data: MentorDashboardData;
}

export default function MentorDashboard({
  data,
}: MentorDashboardProps) {
  const {
    mentor,
    overview,
    cohorts,
    students,
    studentPerformance,
    cohortPerformance,
    sessions,
    assignments,
    availability,
    feedback,
    recentActivity,
    notifications,
    isPreview,
  } = data;

  return (
    <div className="mx-auto w-full max-w-[1600px] space-y-6 pb-8">
      {/* Welcome */}
      <MentorWelcomeBanner
        mentor={mentor}
        overview={overview}
        isPreview={isPreview}
      />

      {/* Overview Statistics */}
      <MentorOverviewStats overview={overview} />

      {/* Main Dashboard Grid */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <MentorUpcomingSessions
          sessions={sessions}
          cohorts={cohorts}
          isPreview={isPreview}
        />

        <MentorAssignments
          assignments={assignments}
          cohorts={cohorts}
          isPreview={isPreview}
        />
      </div>

      {/* Cohort and Performance */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <MentorCohorts
          cohorts={cohorts}
          performance={cohortPerformance}
        />

        <MentorPerformance
          overview={overview}
          cohortPerformance={cohortPerformance}
          cohorts={cohorts}
        />
      </div>

      {/* Student Management */}
      <MentorStudents
        students={students}
        performance={studentPerformance}
      />

      {/* Availability and Feedback */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <MentorAvailability
          availability={availability}
          timezone={mentor.timezone}
          isPreview={isPreview}
        />

        <MentorFeedback
          feedback={feedback}
          isPreview={isPreview}
        />
      </div>

      {/* Activity and Notifications */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <MentorRecentActivity
          activities={recentActivity}
          isPreview={isPreview}
        />

        <MentorNotifications
          notifications={notifications}
          isPreview={isPreview}
        />
      </div>
    </div>
  );
}
