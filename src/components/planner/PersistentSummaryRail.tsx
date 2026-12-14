"use client";

import { WorshipMessagePlan } from "@/lib/planner/types";
import { ReviewStatusBadge } from "./ReviewBadge";

const APPROVAL_LABELS: Record<WorshipMessagePlan["approvalStatus"], string> = {
  draft: "Draft (Worship Leader)",
  leadership_review: "Ready for Leadership Review",
  approved_for_rehearsal: "Approved for Rehearsal",
};

export function PersistentSummaryRail({
  plan,
  onJumpToSection,
}: {
  plan: WorshipMessagePlan;
  onJumpToSection: (sectionId: "passage" | "study" | "keywords" | "songs" | "custom-songs" | "summary") => void;
}) {
  const approvedRecCount = plan.recommendations.filter(
    (r) => r.reviewStatus === "approved"
  ).length;

  return (
    <aside
      aria-label="Live Worship Plan Summary"
      className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs lg:sticky lg:top-24"
    >
      <div className="flex items-start justify-between gap-2 border-b border-stone-100 pb-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-800">
            Persistent Plan Summary
          </p>
          <h2 className="mt-0.5 text-base font-semibold text-stone-900">
            {plan.passage.serviceTitle}
          </h2>
        </div>
        <span className="rounded-full border border-stone-200 bg-stone-50 px-2.5 py-0.5 text-[11px] font-semibold text-stone-700">
          {plan.passage.translation}
        </span>
      </div>

      <dl className="mt-4 space-y-3 text-xs">
        <div>
          <dt className="font-semibold uppercase tracking-wide text-stone-500">
            Passage &amp; Status
          </dt>
          <dd className="mt-1 font-medium text-stone-900">
            {plan.passage.reference}
          </dd>
          <dd className="mt-0.5 text-stone-600">
            {APPROVAL_LABELS[plan.approvalStatus]} · Active role:{" "}
            {plan.activeRole}
          </dd>
        </div>

        <div>
          <dt className="font-semibold uppercase tracking-wide text-stone-500">
            Original-Language Review
          </dt>
          <dd className="mt-1">
            <ReviewStatusBadge status={plan.study.overallReviewStatus} />
          </dd>
        </div>

        <div>
          <dt className="font-semibold uppercase tracking-wide text-stone-500">
            3-Keyword Arc (1 Primary + 2 Supporting)
          </dt>
          <dd className="mt-1.5 space-y-1.5">
            <div className="rounded-lg border border-emerald-200 bg-emerald-50/70 px-2.5 py-1.5">
              <span className="text-[10px] font-bold uppercase tracking-wide text-emerald-900">
                Primary
              </span>
              <p className="font-semibold text-stone-900">
                {plan.keywords.primary.label}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {plan.keywords.supporting.map((kw, i) => (
                <div
                  key={kw.role}
                  className="rounded-lg border border-stone-200 bg-stone-50 px-2 py-1.5"
                >
                  <span className="text-[10px] font-semibold uppercase tracking-wide text-stone-500">
                    Supporting {i + 1}
                  </span>
                  <p className="truncate font-medium text-stone-800">
                    {kw.label}
                  </p>
                </div>
              ))}
            </div>
          </dd>
        </div>

        <div>
          <dt className="flex items-center justify-between font-semibold uppercase tracking-wide text-stone-500">
            <span>Worship Flow ({plan.selectedSet.length})</span>
            <button
              type="button"
              onClick={() => onJumpToSection("summary")}
              className="text-[11px] font-medium normal-case text-emerald-800 hover:underline"
            >
              Reorder
            </button>
          </dt>
          <dd className="mt-1.5">
            {plan.selectedSet.length === 0 ? (
              <p className="text-stone-500">No songs selected yet.</p>
            ) : (
              <ol className="space-y-1">
                {plan.selectedSet.map((item, idx) => (
                  <li
                    key={item.id}
                    className="flex items-center justify-between gap-2 rounded-lg bg-stone-50 px-2.5 py-1.5"
                  >
                    <span className="truncate font-medium text-stone-800">
                      {idx + 1}. {item.title}
                    </span>
                    <span className="shrink-0 text-[10px] font-semibold uppercase text-stone-500">
                      {item.sourceType === "custom"
                        ? "Custom"
                        : item.sourceType === "candidate"
                          ? "Pool"
                          : "Top 5"}
                    </span>
                  </li>
                ))}
              </ol>
            )}
          </dd>
        </div>

        <div className="rounded-xl border border-stone-200 bg-stone-50/70 p-3">
          <p className="font-semibold text-stone-800">MVP Boundaries Check</p>
          <ul className="mt-1.5 space-y-1 text-[11px] text-stone-600">
            <li>- Top-5 approved items: {approvedRecCount}/{plan.recommendations.length}</li>
            <li>- Custom team songs preserved: {plan.customSongs.length}</li>
            <li>- Candidate pool target: {plan.candidatePoolTargetCount}</li>
            <li>- Lyrics stored: None (metadata &amp; links only)</li>
          </ul>
        </div>
      </dl>
    </aside>
  );
}
