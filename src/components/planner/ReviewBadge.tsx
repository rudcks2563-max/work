"use client";

import { HumanReviewStatus } from "@/lib/planner/types";

const STATUS_STYLES: Record<
  HumanReviewStatus,
  { label: string; badgeClass: string; dotClass: string }
> = {
  pending_review: {
    label: "Pending Human Review",
    badgeClass:
      "border-amber-300 bg-amber-50 text-amber-900",
    dotClass: "bg-amber-500",
  },
  approved: {
    label: "Human Reviewed · Approved",
    badgeClass:
      "border-emerald-300 bg-emerald-50 text-emerald-900",
    dotClass: "bg-emerald-600",
  },
  needs_revision: {
    label: "Needs Revision",
    badgeClass:
      "border-rose-300 bg-rose-50 text-rose-900",
    dotClass: "bg-rose-500",
  },
};

export function ReviewStatusBadge({ status }: { status: HumanReviewStatus }) {
  const style = STATUS_STYLES[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${style.badgeClass}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${style.dotClass}`} />
      {style.label}
    </span>
  );
}

export function ReviewStatusSelect({
  status,
  onChange,
  ariaLabel,
}: {
  status: HumanReviewStatus;
  onChange: (next: HumanReviewStatus) => void;
  ariaLabel: string;
}) {
  return (
    <label className="inline-flex items-center gap-2 text-xs font-medium text-stone-600">
      <span className="sr-only">{ariaLabel}</span>
      <select
        aria-label={ariaLabel}
        value={status}
        onChange={(e) => onChange(e.target.value as HumanReviewStatus)}
        className="rounded-lg border border-stone-300 bg-white px-2.5 py-1 text-xs font-medium text-stone-800 shadow-xs transition focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/20"
      >
        <option value="pending_review">Pending Human Review</option>
        <option value="approved">Approved</option>
        <option value="needs_revision">Needs Revision</option>
      </select>
    </label>
  );
}

export function SourcePlaceholderPill({
  label,
  text,
}: {
  label: string;
  text: string;
}) {
  return (
    <div className="inline-flex flex-wrap items-center gap-1.5 rounded-md border border-stone-200 bg-stone-50 px-2.5 py-1 text-[11px] text-stone-700">
      <span className="font-semibold uppercase tracking-wide text-stone-500">
        {label}:
      </span>
      <span className="font-mono text-stone-700">{text}</span>
    </div>
  );
}
