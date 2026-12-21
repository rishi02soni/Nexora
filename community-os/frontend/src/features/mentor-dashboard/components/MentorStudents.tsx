
import { useState } from "react";

import {
  Users,
  Search,
  Code2,
  Flame,
} from "lucide-react";

import type { Student } from "@/features/students/types/student.types";

import type {
  MentorStudentPerformance,
} from "../types/mentor-dashboard.types";

interface MentorStudentsProps {
  students: Student[];
  performance: MentorStudentPerformance[];
}

export default function MentorStudents({
  students,
  performance,
}: MentorStudentsProps) {
  const [search, setSearch] = useState("");

  const filteredStudents = students.filter((student) => {
    const query = search.trim().toLowerCase();

    return (
      student.fullName.toLowerCase().includes(query) ||
      student.email.toLowerCase().includes(query) ||
      student.college.toLowerCase().includes(query)
    );
  });

  return (
    <section className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-white">
            My Students
          </h2>

          <p className="mt-1 text-xs text-zinc-500">
            Track the progress of your assigned students.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs text-zinc-400">
          <Users size={17} className="text-indigo-400" />
          {students.length} Students
        </div>
      </div>

      {/* Search */}
      <div className="relative mt-5">
        <Search
          size={17}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500"
        />

        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search students by name, email or college..."
          className="w-full rounded-xl border border-zinc-800 bg-zinc-950 py-3 pl-10 pr-4 text-sm text-white outline-none placeholder:text-zinc-600 focus:border-indigo-500"
        />
      </div>

      {/* Students Table */}
      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[600px] text-left">
          <thead>
            <tr className="border-b border-zinc-800 text-xs text-zinc-500">
              <th className="px-3 py-3 font-medium">
                Student
              </th>

              <th className="px-3 py-3 font-medium">
                Problems
              </th>

              <th className="px-3 py-3 font-medium">
                Progress
              </th>

              <th className="px-3 py-3 font-medium">
                Attendance
              </th>

              <th className="px-3 py-3 font-medium">
                Streak
              </th>
            </tr>
          </thead>

          <tbody>
            {filteredStudents.map((student) => {
              const stats = performance.find(
                (item) => item.studentId === student.id
              );

              const progress = Math.min(
                100,
                Math.max(
                  0,
                  stats?.courseProgress ??
                    student.performance.courseProgress
                )
              );

              const initials = student.fullName
                .split(" ")
                .map((part) => part[0])
                .slice(0, 2)
                .join("")
                .toUpperCase();

              return (
                <tr
                  key={student.id}
                  className="border-b border-zinc-800/70 last:border-0 hover:bg-white/[0.02]"
                >
                  {/* Student */}
                  <td className="px-3 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-500/15 text-xs font-semibold text-indigo-300">
                        {initials}
                      </div>

                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-white">
                          {student.fullName}
                        </p>

                        <p className="mt-1 truncate text-xs text-zinc-500">
                          {student.email}
                        </p>
                      </div>
                    </div>
                  </td>

                  {/* Problems */}
                  <td className="px-3 py-4">
                    <div className="flex items-center gap-2 text-sm text-zinc-300">
                      <Code2
                        size={14}
                        className="text-indigo-400"
                      />

                      {stats?.problemsSolved ??
                        student.performance.problemsSolved}
                    </div>
                  </td>

                  {/* Progress */}
                  <td className="px-3 py-4">
                    <div className="min-w-20">
                      <p className="mb-2 text-xs text-zinc-300">
                        {progress}%
                      </p>

                      <div className="h-1.5 overflow-hidden rounded-full bg-zinc-800">
                        <div
                          className="h-full rounded-full bg-indigo-500"
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                    </div>
                  </td>

                  {/* Attendance */}
                  <td className="px-3 py-4">
                    <span className="text-sm text-zinc-300">
                      {stats?.attendancePercentage ??
                        student.performance.attendancePercentage}
                      %
                    </span>
                  </td>

                  {/* Streak */}
                  <td className="px-3 py-4">
                    <div className="flex items-center gap-1 text-sm text-zinc-300">
                      <Flame
                        size={15}
                        className="text-orange-400"
                      />

                      {stats?.currentStreak ??
                        student.performance.currentStreak}
                      d
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {/* Empty State */}
        {filteredStudents.length === 0 && (
          <div className="py-10 text-center text-sm text-zinc-500">
            {students.length === 0
              ? "No students are currently assigned to you."
              : "No students found. Try another search."}
          </div>
        )}
      </div>
    </section>
  );
}
