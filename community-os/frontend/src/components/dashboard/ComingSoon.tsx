
import { Clock, Sparkles } from "lucide-react";

interface ComingSoonProps {
  title: string;
  description?: string;
}

export default function ComingSoon({
  title,
  description,
}: ComingSoonProps) {
  return (
    <div className="flex min-h-[60vh] items-center justify-center p-6">
      <div className="max-w-md text-center">
        <div className="mx-auto mb-6 flex size-16 items-center justify-center rounded-2xl bg-indigo-500/10 text-indigo-500">
          <Clock size={32} />
        </div>

        <div className="mb-3 flex items-center justify-center gap-2 text-sm font-medium text-indigo-500">
          <Sparkles size={16} />
          Coming Soon
        </div>

        <h1 className="text-3xl font-bold text-[var(--foreground)]">
          {title}
        </h1>

        <p className="mt-3 text-sm leading-6 text-[var(--muted-foreground)]">
          {description ??
            "We are working hard to bring this feature to you. Stay tuned!"}
        </p>
      </div>
    </div>
  );
}
