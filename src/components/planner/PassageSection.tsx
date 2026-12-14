"use client";

import { PassageFocus } from "@/lib/planner/types";
import { SourcePlaceholderPill } from "./ReviewBadge";

interface PassageSectionProps {
  passage: PassageFocus;
  onChange: (updated: PassageFocus) => void;
  onNext: () => void;
}

export function PassageSection({
  passage,
  onChange,
  onNext,
}: PassageSectionProps) {
  const updateField = <K extends keyof PassageFocus>(
    field: K,
    value: PassageFocus[K]
  ) => {
    onChange({ ...passage, [field]: value });
  };

  return (
    <section
      id="passage"
      aria-labelledby="passage-heading"
      className="scroll-mt-28 rounded-2xl border border-stone-200 bg-white p-5 shadow-xs sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-stone-100 pb-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-800">
            Step 1 · Scripture &amp; Message Anchor
          </p>
          <h2
            id="passage-heading"
            className="mt-1 text-xl font-semibold tracking-tight text-stone-900"
          >
            Main Passage &amp; Core Message
          </h2>
          <p className="mt-1 text-sm text-stone-600">
            Anchor the worship set in one passage and message statement using{" "}
            <span className="font-semibold text-stone-800">개역개정</span>{" "}
            references.
          </p>
        </div>
        <SourcePlaceholderPill label="Translation" text={passage.translation} />
      </div>

      <div className="mt-4 rounded-xl border border-stone-200 bg-stone-50/80 px-3.5 py-2.5 text-xs text-stone-700">
        {passage.translationReferenceNote}
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-semibold text-stone-700">
            Main Bible Passage (개역개정 Reference)
          </span>
          <input
            type="text"
            value={passage.reference}
            onChange={(e) => updateField("reference", e.target.value)}
            placeholder="e.g., 시편 23:1–6 (Psalm 23:1–6)"
            className="rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-sm text-stone-900 shadow-xs focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/20"
          />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-semibold text-stone-700">
            Message / Service Title
          </span>
          <input
            type="text"
            value={passage.serviceTitle}
            onChange={(e) => updateField("serviceTitle", e.target.value)}
            placeholder="Enter working message title"
            className="rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-sm text-stone-900 shadow-xs focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/20"
          />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-semibold text-stone-700">
            Service Context / Date Label
          </span>
          <input
            type="text"
            value={passage.serviceDateLabel}
            onChange={(e) => updateField("serviceDateLabel", e.target.value)}
            className="rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-sm text-stone-900 shadow-xs focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/20"
          />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-semibold text-stone-700">
            Target Congregation
          </span>
          <input
            type="text"
            value={passage.targetCongregation}
            onChange={(e) => updateField("targetCongregation", e.target.value)}
            className="rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-sm text-stone-900 shadow-xs focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/20"
          />
        </label>
      </div>

      <div className="mt-4 grid gap-4">
        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-semibold text-stone-700">
            Core Message Statement
          </span>
          <textarea
            rows={3}
            value={passage.coreMessage}
            onChange={(e) => updateField("coreMessage", e.target.value)}
            className="rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm leading-relaxed text-stone-900 shadow-xs focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/20"
          />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-semibold text-stone-700">
            Pastoral Context &amp; Worship Direction
          </span>
          <textarea
            rows={2}
            value={passage.pastoralContext}
            onChange={(e) => updateField("pastoralContext", e.target.value)}
            className="rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm leading-relaxed text-stone-900 shadow-xs focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/20"
          />
        </label>
      </div>

      <div className="mt-5 flex justify-end border-t border-stone-100 pt-4">
        <button
          type="button"
          onClick={onNext}
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-800"
        >
          Continue to Original-Language Study
          <span aria-hidden="true">-&gt;</span>
        </button>
      </div>
    </section>
  );
}
