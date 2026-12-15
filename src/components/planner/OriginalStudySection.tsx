"use client";

import {
  HumanReviewStatus,
  KeywordRole,
  OriginalLanguageStudy,
  PlannerUserRole,
} from "@/lib/planner/types";
import {
  ReviewStatusBadge,
  ReviewStatusSelect,
  SourcePlaceholderPill,
} from "./ReviewBadge";

export interface ProviderUiState {
  status: "idle" | "loading" | "success" | "not_configured" | "error";
  message?: string;
  requiredEnv?: string[];
  optionalEnv?: string[];
}

interface OriginalStudySectionProps {
  study: OriginalLanguageStudy;
  activeRole: PlannerUserRole;
  sourceMode: "fixture" | "live";
  providerState: ProviderUiState;
  onRunLiveResearch: () => void;
  onFallbackToFixture: () => void;
  onUpdateStudy: (updated: OriginalLanguageStudy) => void;
  onApplyTermToKeyword: (
    role: KeywordRole,
    suggestedLabel: string,
    lexicalId: string
  ) => void;
  onPrev: () => void;
  onNext: () => void;
}

function isSafeHttpUrl(url?: string): url is string {
  if (!url) return false;
  return url.startsWith("https://") || url.startsWith("http://");
}

export function OriginalStudySection({
  study,
  activeRole,
  sourceMode,
  providerState,
  onRunLiveResearch,
  onFallbackToFixture,
  onUpdateStudy,
  onApplyTermToKeyword,
  onPrev,
  onNext,
}: OriginalStudySectionProps) {
  const isLoading = providerState.status === "loading";

  const handleOverallReviewChange = (nextStatus: HumanReviewStatus) => {
    onUpdateStudy({
      ...study,
      overallReviewStatus: nextStatus,
      reviewedByRole: nextStatus === "pending_review" ? "Unreviewed" : activeRole,
    });
  };

  const handleEntryReviewChange = (
    entryId: string,
    reviewStatus: HumanReviewStatus
  ) => {
    onUpdateStudy({
      ...study,
      entries: study.entries.map((entry) =>
        entry.id === entryId ? { ...entry, reviewStatus } : entry
      ),
    });
  };

  const handleEntryNoteChange = (entryId: string, reviewerNote: string) => {
    onUpdateStudy({
      ...study,
      entries: study.entries.map((entry) =>
        entry.id === entryId ? { ...entry, reviewerNote } : entry
      ),
    });
  };

  return (
    <section
      id="study"
      aria-labelledby="study-heading"
      className="scroll-mt-28 rounded-2xl border border-stone-200 bg-white p-5 shadow-xs sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-stone-100 pb-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-800">
            Step 2 · Original-Language Research Review Panel
          </p>
          <h2
            id="study-heading"
            className="mt-1 text-xl font-semibold tracking-tight text-stone-900"
          >
            Original-Language Study &amp; Lexical Review
          </h2>
          <p className="mt-1 text-sm text-stone-600">
            Run server-side Hebrew/Greek research or review local fixture notes
            before locking keywords. All AI output is a draft requiring qualified
            human verification.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
              sourceMode === "live"
                ? "border-emerald-300 bg-emerald-50 text-emerald-900"
                : "border-stone-300 bg-stone-100 text-stone-700"
            }`}
          >
            {sourceMode === "live" ? "Live Gemini Research" : "Local Fixture Mode"}
          </span>
          <ReviewStatusBadge status={study.overallReviewStatus} />
        </div>
      </div>

      {/* Live Provider Actions & Status */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-stone-200 bg-stone-50/80 p-3.5">
        <div className="space-y-0.5">
          <p className="text-xs font-semibold text-stone-900">
            Server Lexical Research Provider · Gemini API
          </p>
          <p className="text-[11px] text-stone-600">
            Sends passage, <span className="font-semibold">개역개정</span>{" "}
            standard, and context to{" "}
            <code className="rounded bg-stone-200/70 px-1 py-0.5 text-[10px]">
              /api/planner/original-study
            </code>
            . Keys remain server-only.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={isLoading}
            onClick={onRunLiveResearch}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-900 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isLoading ? "Researching Passage..." : "Run Live Lexical Research"}
          </button>
          <button
            type="button"
            disabled={isLoading}
            onClick={onFallbackToFixture}
            className="inline-flex items-center gap-1.5 rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs font-medium text-stone-700 transition hover:bg-stone-100 disabled:opacity-60"
          >
            Use Local Fixture Draft
          </button>
        </div>
      </div>

      {providerState.status === "loading" && (
        <div
          role="status"
          aria-live="polite"
          className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-950"
        >
          Requesting structured Hebrew/Greek lexical draft from server-side
          Gemini API research provider...
        </div>
      )}

      {providerState.status === "not_configured" && (
        <div
          role="alert"
          className="mt-3 rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-950"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <p className="font-bold uppercase tracking-wide text-amber-900">
                Provider Not Configured · Staying in Fixture Mode
              </p>
              <p className="leading-relaxed">{providerState.message}</p>
              <p className="font-mono text-[11px] text-amber-900/90">
                Server env required:{" "}
                {(providerState.requiredEnv ?? ["GEMINI_API_KEY"]).join(", ")}
                {providerState.optionalEnv?.length
                  ? ` (optional: ${providerState.optionalEnv.join(", ")})`
                  : ""}
              </p>
            </div>
            <button
              type="button"
              onClick={onFallbackToFixture}
              className="shrink-0 rounded-lg border border-amber-400 bg-white px-3 py-1.5 text-xs font-semibold text-amber-950 hover:bg-amber-100"
            >
              Restore Local Fixture
            </button>
          </div>
        </div>
      )}

      {providerState.status === "error" && (
        <div
          role="alert"
          className="mt-3 rounded-xl border border-rose-300 bg-rose-50 p-4 text-xs text-rose-950"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <p className="font-bold uppercase tracking-wide text-rose-900">
                Lexical Research Request Failed
              </p>
              <p className="leading-relaxed">{providerState.message}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onRunLiveResearch}
                className="rounded-lg bg-rose-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-800"
              >
                Retry
              </button>
              <button
                type="button"
                onClick={onFallbackToFixture}
                className="rounded-lg border border-rose-300 bg-white px-3 py-1.5 text-xs font-semibold text-rose-900 hover:bg-rose-100"
              >
                Use Fixture Fallback
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Required AI-assisted + source/reference banner */}
      <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50/70 p-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1.5">
            <p className="text-xs font-bold uppercase tracking-wide text-amber-900">
              AI-Assisted Draft · Human Review Required (Not Theological Authority)
            </p>
            <p className="text-xs leading-relaxed text-amber-950/90">
              {study.researchSummary}
            </p>
          </div>
          <div className="flex flex-col items-start gap-1 sm:items-end">
            <ReviewStatusSelect
              status={study.overallReviewStatus}
              onChange={handleOverallReviewChange}
              ariaLabel="Overall original-language study review status"
            />
            <span className="text-[11px] text-amber-900/80">
              Reviewer state: {study.reviewedByRole}
            </span>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <SourcePlaceholderPill label="Provider" text={study.providerLabel} />
          <SourcePlaceholderPill
            label="Bible Source"
            text={study.translationSource}
          />
          <SourcePlaceholderPill
            label="Lexicon Ref"
            text={study.lexicalReferencePlaceholder}
          />
        </div>
      </div>

      {/* Lexical Entries */}
      <div className="mt-5 space-y-4">
        {study.entries.length === 0 ? (
          <div className="rounded-xl border border-dashed border-stone-300 bg-stone-50 p-5 text-sm text-stone-600">
            No lexical entries loaded for this passage yet. Click{" "}
            <span className="font-semibold">Run Live Lexical Research</span>{" "}
            above or load a preset fixture.
          </div>
        ) : (
          study.entries.map((entry) => {
            const hasSafeUrl = isSafeHttpUrl(entry.lexicalSourceUrl);
            return (
              <article
                key={entry.id}
                className="rounded-xl border border-stone-200 bg-stone-50/50 p-4 transition hover:border-stone-300"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md bg-slate-800 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-white">
                        {entry.language}
                      </span>
                      <span className="text-lg font-bold text-stone-900">
                        {entry.lemma}
                      </span>
                      <span className="font-mono text-sm text-stone-600">
                        ({entry.transliteration})
                      </span>
                      <span className="rounded-md border border-stone-200 bg-white px-2 py-0.5 text-xs font-medium text-stone-700">
                        {entry.verseRef}
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm font-medium text-stone-800">
                      {entry.koreanGloss}{" "}
                      <span className="font-normal text-stone-500">
                        · {entry.englishGloss}
                      </span>
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <ReviewStatusBadge status={entry.reviewStatus} />
                    <ReviewStatusSelect
                      status={entry.reviewStatus}
                      onChange={(next) => handleEntryReviewChange(entry.id, next)}
                      ariaLabel={`Review status for ${entry.transliteration}`}
                    />
                  </div>
                </div>

                <p className="mt-2.5 text-sm leading-relaxed text-stone-700">
                  {entry.summary}
                </p>

                {entry.uncertaintyNote && (
                  <p className="mt-2 rounded-lg border border-amber-200/80 bg-amber-50/60 px-3 py-1.5 text-xs text-amber-950">
                    <span className="font-semibold">
                      Human verification note:{" "}
                    </span>
                    {entry.uncertaintyNote}
                  </p>
                )}

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <SourcePlaceholderPill
                      label="Lexical Source"
                      text={entry.lexicalSourcePlaceholder}
                    />
                    {hasSafeUrl ? (
                      <a
                        href={entry.lexicalSourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-md border border-stone-300 bg-white px-2.5 py-1 text-[11px] font-medium text-stone-800 transition hover:border-emerald-700 hover:text-emerald-900"
                      >
                        Lexicon Link
                        <span aria-hidden="true">-&gt;</span>
                      </a>
                    ) : (
                      <span className="rounded-md border border-stone-200 bg-white px-2 py-0.5 text-[11px] text-stone-500">
                        Direct URL unavailable
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] font-medium text-stone-500">
                      Use as:
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        onApplyTermToKeyword(
                          "primary",
                          entry.suggestedKeywordCandidate,
                          entry.id
                        )
                      }
                      className="rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-900 transition hover:bg-emerald-100"
                    >
                      Primary
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onApplyTermToKeyword(
                          "supporting_1",
                          entry.suggestedKeywordCandidate,
                          entry.id
                        )
                      }
                      className="rounded-lg border border-stone-300 bg-white px-2.5 py-1 text-xs font-medium text-stone-700 transition hover:bg-stone-100"
                    >
                      Supporting 1
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onApplyTermToKeyword(
                          "supporting_2",
                          entry.suggestedKeywordCandidate,
                          entry.id
                        )
                      }
                      className="rounded-lg border border-stone-300 bg-white px-2.5 py-1 text-xs font-medium text-stone-700 transition hover:bg-stone-100"
                    >
                      Supporting 2
                    </button>
                  </div>
                </div>

                <div className="mt-3">
                  <label className="flex flex-col gap-1">
                    <span className="text-[11px] font-semibold uppercase tracking-wide text-stone-500">
                      Reviewer Verification Note
                    </span>
                    <input
                      type="text"
                      value={entry.reviewerNote}
                      onChange={(e) =>
                        handleEntryNoteChange(entry.id, e.target.value)
                      }
                      placeholder="Record pastoral/lexical verification note..."
                      className="rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-xs text-stone-800 focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/20"
                    />
                  </label>
                </div>
              </article>
            );
          })
        )}
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-stone-100 pt-4">
        <button
          type="button"
          onClick={onPrev}
          className="inline-flex items-center gap-2 rounded-xl border border-stone-300 bg-white px-4 py-2 text-sm font-medium text-stone-700 transition hover:bg-stone-50"
        >
          <span aria-hidden="true">&lt;-</span>
          Back to Passage
        </button>
        <button
          type="button"
          onClick={onNext}
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-800"
        >
          Continue to 3-Keyword Structure
          <span aria-hidden="true">-&gt;</span>
        </button>
      </div>
    </section>
  );
}
