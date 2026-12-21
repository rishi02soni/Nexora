
import type { MentorFeedback as MentorFeedbackType } from "../types/mentor-dashboard.types";

interface MentorFeedbackProps {
  feedback: MentorFeedbackType[];
  isPreview?: boolean;
}

export default function MentorFeedback({
  feedback,
  isPreview = false,
}: MentorFeedbackProps) {
  const averageRating =
    feedback.length > 0
      ? feedback.reduce((sum, item) => sum + item.rating, 0) /
        feedback.length
      : 0;

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Student Feedback
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Reviews and feedback from your students
          </p>
        </div>

        <div className="text-right">
          <p className="text-xl font-bold text-amber-500">
            ★ {averageRating.toFixed(1)}
          </p>
          <p className="text-xs text-slate-500">
            {feedback.length} Reviews
          </p>
        </div>
      </div>

      {feedback.length === 0 ? (
        <p className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500 dark:border-slate-700">
          No feedback received yet.
        </p>
      ) : (
        <div className="space-y-3">
          {feedback.map((item) => (
            <article
              key={item.id}
              className="rounded-xl border border-slate-100 p-4 dark:border-slate-800"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                  {item.category.replaceAll("_", " ")}
                </span>

                <span className="text-sm font-semibold text-amber-500">
                  {"★".repeat(Math.max(0, Math.min(5, item.rating)))}
                  {" "}
                  {item.rating}/5
                </span>
              </div>

              <p className="mt-3 text-sm leading-6 text-slate-700 dark:text-slate-300">
                {item.comment}
              </p>

              <p className="mt-3 text-xs text-slate-400">
                {new Date(item.createdAt).toLocaleDateString("en-IN", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                })}
              </p>
            </article>
          ))}
        </div>
      )}

      {isPreview && (
        <p className="mt-4 text-xs text-amber-600 dark:text-amber-400">
          Demo preview · Feedback is illustrative.
        </p>
      )}
    </section>
  );
}
