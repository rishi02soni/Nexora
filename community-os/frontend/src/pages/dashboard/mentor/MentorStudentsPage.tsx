
import { useMentorDashboard } from "@/features/mentor-dashboard/hooks/useMentorDashboard";
import MentorStudents from "@/features/mentor-dashboard/components/MentorStudents";

export default function MentorStudentsPage() {
  const {
    data,
    isLoading,
    isAvailable,
  } = useMentorDashboard();

  // Loading state
  if (isLoading) {
    return (
      <div className="p-6 text-sm text-muted-foreground">
        Loading students...
      </div>
    );
  }

  // No mentor data available
  if (!isAvailable || !data) {
    return (
      <div className="space-y-2 p-6">
        <h1 className="text-2xl font-bold tracking-tight">
          My Students
        </h1>

        <p className="text-sm text-muted-foreground">
          No mentor data is currently available.
        </p>
      </div>
    );
  }

  // Main page
  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          My Students
        </h1>

        <p className="mt-1 text-sm text-muted-foreground">
          Monitor and track the progress of your assigned students.
        </p>
      </div>

      <MentorStudents
        students={data.students}
        performance={data.studentPerformance}
      />
    </div>
  );
}
