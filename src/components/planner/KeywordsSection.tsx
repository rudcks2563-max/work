"use client";

import { KEYWORD_ROLE_META } from "@/lib/planner/fixtures";
import { KeywordStructure, PlannerKeyword } from "@/lib/planner/types";

interface KeywordsSectionProps {
  keywords: KeywordStructure;
  onChange: (updated: KeywordStructure) => void;
  onPrev: () => void;
  onNext: () => void;
}

export function KeywordsSection({
  keywords,
  onChange,
  onPrev,
  onNext,
}: KeywordsSectionProps) {
  const updatePrimary = (patch: Partial<PlannerKeyword>) => {
    onChange({
      ...keywords,
      primary: { ...keywords.primary, ...patch },
    });
  };

  const updateSupporting = (index: 0 | 1, patch: Partial<PlannerKeyword>) => {
    const nextSupporting: [PlannerKeyword, PlannerKeyword] = [
      index === 0
        ? { ...keywords.supporting[0], ...patch }
        : keywords.supporting[0],
      index === 1
        ? { ...keywords.supporting[1], ...patch }
        : keywords.supporting[1],
    ];
    onChange({
      ...keywords,
      supporting: nextSupporting,
    });
  };

  const promoteSupportingToPrimary = (index: 0 | 1) => {
    const target = keywords.supporting[index];
    const previousPrimary = keywords.primary;

    const newPrimary: PlannerKeyword = {
      ...target,
      role: "primary",
    };
    const demotedSupporting: PlannerKeyword = {
      ...previousPrimary,
      role: index === 0 ? "supporting_1" : "supporting_2",
    };

    const nextSupporting: [PlannerKeyword, PlannerKeyword] =
      index === 0
        ? [demotedSupporting, keywords.supporting[1]]
        : [keywords.supporting[0], demotedSupporting];

    onChange({
      primary: newPrimary,
      supporting: nextSupporting,
    });
  };

  return (
    <section
      id="keywords"
      aria-labelledby="keywords-heading"
      className="scroll-mt-28 rounded-2xl border border-stone-200 bg-white p-5 shadow-xs sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-stone-100 pb-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-800">
            Step 3 · Message-to-Worship Keyword Architecture
          </p>
          <h2
            id="keywords-heading"
            className="mt-1 text-xl font-semibold tracking-tight text-stone-900"
          >
            1 Primary Keyword &amp; 2 Supporting Keywords
          </h2>
          <p className="mt-1 text-sm text-stone-600">
            Every worship plan locks into one central Primary Keyword and
            exactly two Supporting Keywords to guide top-five song ranking.
          </p>
        </div>
        <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-900">
          Structure: 1 Primary + 2 Supporting
        </span>
      </div>

      {/* Primary Keyword Card */}
      <div className="mt-5 rounded-2xl border-2 border-emerald-700/70 bg-emerald-50/40 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-emerald-900 px-3 py-0.5 text-xs font-semibold text-white">
              {KEYWORD_ROLE_META.primary.badge}
            </span>
            <span className="text-xs font-medium text-emerald-900">
              Main Theological Anchor
            </span>
          </div>
          <span className="text-xs text-stone-500">
            Linked study terms: {keywords.primary.linkedLexicalIds.length}
          </span>
        </div>
        <p className="mt-1.5 text-xs text-stone-600">
          {KEYWORD_ROLE_META.primary.description}
        </p>

        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <label className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-stone-700">
              Primary Keyword (English / Title)
            </span>
            <input
              type="text"
              value={keywords.primary.label}
              onChange={(e) => updatePrimary({ label: e.target.value })}
              className="rounded-xl border border-emerald-300 bg-white px-3 py-2 text-sm font-medium text-stone-900 focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/20"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-stone-700">
              Primary Keyword (Korean)
            </span>
            <input
              type="text"
              value={keywords.primary.koreanLabel}
              onChange={(e) => updatePrimary({ koreanLabel: e.target.value })}
              className="rounded-xl border border-emerald-300 bg-white px-3 py-2 text-sm font-medium text-stone-900 focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/20"
            />
          </label>
        </div>

        <label className="mt-3 flex flex-col gap-1">
          <span className="text-xs font-semibold text-stone-700">
            Lexical &amp; Pastoral Rationale
          </span>
          <textarea
            rows={2}
            value={keywords.primary.rationale}
            onChange={(e) => updatePrimary({ rationale: e.target.value })}
            className="rounded-xl border border-emerald-200 bg-white px-3 py-2 text-sm text-stone-800 focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/20"
          />
        </label>
      </div>

      {/* Two Supporting Keywords */}
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        {keywords.supporting.map((item, idx) => {
          const index = idx as 0 | 1;
          const meta = KEYWORD_ROLE_META[item.role];
          return (
            <div
              key={item.role}
              className="flex flex-col justify-between rounded-2xl border border-stone-200 bg-stone-50/70 p-4"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-full border border-stone-300 bg-white px-2.5 py-0.5 text-xs font-semibold text-stone-800">
                    {meta.badge}
                  </span>
                  <button
                    type="button"
                    onClick={() => promoteSupportingToPrimary(index)}
                    className="rounded-lg border border-stone-300 bg-white px-2.5 py-1 text-[11px] font-medium text-stone-700 transition hover:border-emerald-700 hover:text-emerald-900"
                  >
                    Swap with Primary
                  </button>
                </div>
                <p className="mt-1.5 text-xs text-stone-600">
                  {meta.description}
                </p>

                <div className="mt-3 space-y-2.5">
                  <label className="flex flex-col gap-1">
                    <span className="text-xs font-semibold text-stone-700">
                      Keyword Label
                    </span>
                    <input
                      type="text"
                      value={item.label}
                      onChange={(e) =>
                        updateSupporting(index, { label: e.target.value })
                      }
                      className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm font-medium text-stone-900 focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/20"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="text-xs font-semibold text-stone-700">
                      Korean Label
                    </span>
                    <input
                      type="text"
                      value={item.koreanLabel}
                      onChange={(e) =>
                        updateSupporting(index, { koreanLabel: e.target.value })
                      }
                      className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm font-medium text-stone-900 focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/20"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="text-xs font-semibold text-stone-700">
                      Connection Rationale
                    </span>
                    <textarea
                      rows={2}
                      value={item.rationale}
                      onChange={(e) =>
                        updateSupporting(index, { rationale: e.target.value })
                      }
                      className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs leading-relaxed text-stone-800 focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/20"
                    />
                  </label>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-stone-100 pt-4">
        <button
          type="button"
          onClick={onPrev}
          className="inline-flex items-center gap-2 rounded-xl border border-stone-300 bg-white px-4 py-2 text-sm font-medium text-stone-700 transition hover:bg-stone-50"
        >
          <span aria-hidden="true">&lt;-</span>
          Back to Original Study
        </button>
        <button
          type="button"
          onClick={onNext}
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-800"
        >
          Continue to Song Recommendations
          <span aria-hidden="true">-&gt;</span>
        </button>
      </div>
    </section>
  );
}
