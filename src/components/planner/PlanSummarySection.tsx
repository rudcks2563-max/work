"use client";

import { useState } from "react";
import {
  PlanApprovalStatus,
  RelatedVerse,
  SelectedSetItem,
  TeamRemarks,
  WorshipMessagePlan,
} from "@/lib/planner/types";

interface PlanSummarySectionProps {
  plan: WorshipMessagePlan;
  onUpdateRemarks: (remarks: TeamRemarks) => void;
  onAddRelatedVerse: (verse: Omit<RelatedVerse, "id">) => void;
  onRemoveRelatedVerse: (id: string) => void;
  onMoveSetItem: (index: number, direction: -1 | 1) => void;
  onRemoveSetItem: (id: string) => void;
  onUpdateSetItemSlot: (id: string, serviceSlotLabel: string) => void;
  onChangeApprovalStatus: (status: PlanApprovalStatus) => void;
  onPrev: () => void;
}

const SOURCE_BADGE: Record<
  SelectedSetItem["sourceType"],
  { label: string; className: string }
> = {
  recommended: {
    label: "Top-5 Rec",
    className: "border-emerald-200 bg-emerald-50 text-emerald-900",
  },
  candidate: {
    label: "Candidate Pool",
    className: "border-slate-300 bg-slate-100 text-slate-800",
  },
  custom: {
    label: "Custom Team Song",
    className: "border-amber-300 bg-amber-50 text-amber-900",
  },
};

export function PlanSummarySection({
  plan,
  onUpdateRemarks,
  onAddRelatedVerse,
  onRemoveRelatedVerse,
  onMoveSetItem,
  onRemoveSetItem,
  onUpdateSetItemSlot,
  onChangeApprovalStatus,
  onPrev,
}: PlanSummarySectionProps) {
  const [newVerseRef, setNewVerseRef] = useState("");
  const [newVerseNote, setNewVerseNote] = useState("");

  const handleAddVerse = () => {
    const ref = newVerseRef.trim();
    const note = newVerseNote.trim();
    if (!ref || !note) return;
    onAddRelatedVerse({
      reference: ref,
      translation: "개역개정",
      connectionNote: note,
    });
    setNewVerseRef("");
    setNewVerseNote("");
  };

  return (
    <section
      id="summary"
      aria-labelledby="summary-heading"
      className="scroll-mt-28 rounded-2xl border border-stone-200 bg-white p-5 shadow-xs sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-stone-100 pb-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-800">
            Step 6 · Service Flow, Related Verses &amp; Final Plan Summary
          </p>
          <h2
            id="summary-heading"
            className="mt-1 text-xl font-semibold tracking-tight text-stone-900"
          >
            Related Verses, Remarks &amp; Plan Summary
          </h2>
          <p className="mt-1 text-sm text-stone-600">
            Review the complete worship set, spoken transitions, and{" "}
            <span className="font-semibold text-stone-800">개역개정</span>{" "}
            supporting scriptures before sharing with church leadership.
          </p>
        </div>

        <label className="flex flex-col gap-1 text-xs">
          <span className="font-semibold text-stone-600">Plan Status</span>
          <select
            aria-label="Plan approval status"
            value={plan.approvalStatus}
            onChange={(e) =>
              onChangeApprovalStatus(e.target.value as PlanApprovalStatus)
            }
            className="rounded-xl border border-stone-300 bg-white px-3 py-1.5 text-xs font-semibold text-stone-900 focus:border-emerald-700 focus:outline-none"
          >
            <option value="draft">Draft (Worship Leader)</option>
            <option value="leadership_review">Ready for Leadership Review</option>
            <option value="approved_for_rehearsal">
              Approved for Rehearsal
            </option>
          </select>
        </label>
      </div>

      {/* Ordered Worship Set */}
      <div className="mt-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-stone-900">
            Ordered Worship Set ({plan.selectedSet.length} songs)
          </h3>
          <span className="text-xs text-stone-500">
            Includes Top-5 picks, candidate pool selections, and custom team
            songs
          </span>
        </div>

        <div className="mt-3 space-y-2.5">
          {plan.selectedSet.length === 0 ? (
            <div className="rounded-xl border border-dashed border-stone-300 bg-stone-50 p-4 text-xs text-stone-600">
              No songs selected yet. Add songs from Recommendations, the
              Candidate Pool, or Team Custom Songs above.
            </div>
          ) : (
            plan.selectedSet.map((item, idx) => {
              const badge = SOURCE_BADGE[item.sourceType];
              return (
                <div
                  key={item.id}
                  className="flex flex-col gap-2 rounded-xl border border-stone-200 bg-stone-50/70 p-3 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-stone-500">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <input
                        type="text"
                        aria-label={`Service slot for ${item.title}`}
                        value={item.serviceSlotLabel}
                        onChange={(e) =>
                          onUpdateSetItemSlot(item.id, e.target.value)
                        }
                        className="rounded-md border border-stone-200 bg-white px-2 py-0.5 text-xs font-medium text-stone-800 focus:border-emerald-700 focus:outline-none"
                      />
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${badge.className}`}
                      >
                        {badge.label}
                      </span>
                    </div>
                    <p className="text-sm font-semibold text-stone-900">
                      {item.title}{" "}
                      <span className="font-normal text-stone-600">
                        · {item.artist}
                      </span>
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => onMoveSetItem(idx, -1)}
                      className="rounded-lg border border-stone-300 bg-white px-2 py-1 text-xs font-medium text-stone-700 disabled:opacity-40"
                    >
                      Up
                    </button>
                    <button
                      type="button"
                      disabled={idx === plan.selectedSet.length - 1}
                      onClick={() => onMoveSetItem(idx, 1)}
                      className="rounded-lg border border-stone-300 bg-white px-2 py-1 text-xs font-medium text-stone-700 disabled:opacity-40"
                    >
                      Down
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemoveSetItem(item.id)}
                      className="rounded-lg border border-rose-200 bg-white px-2 py-1 text-xs font-medium text-rose-700 hover:bg-rose-50"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Related Bible Verses */}
      <div className="mt-6 border-t border-stone-100 pt-5">
        <h3 className="text-sm font-semibold text-stone-900">
          Related Bible Verses (개역개정 References)
        </h3>
        <div className="mt-3 space-y-2">
          {plan.relatedVerses.map((verse) => (
            <div
              key={verse.id}
              className="flex flex-wrap items-start justify-between gap-2 rounded-xl border border-stone-200 bg-stone-50/50 px-3.5 py-2.5"
            >
              <div>
                <p className="text-xs font-semibold text-stone-900">
                  {verse.reference}
                </p>
                <p className="mt-0.5 text-xs text-stone-600">
                  {verse.connectionNote}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onRemoveRelatedVerse(verse.id)}
                className="text-xs font-medium text-stone-500 hover:text-rose-700"
              >
                Remove
              </button>
            </div>
          ))}
        </div>

        <div className="mt-3 grid gap-2 sm:grid-cols-[1fr_1.5fr_auto]">
          <input
            type="text"
            value={newVerseRef}
            onChange={(e) => setNewVerseRef(e.target.value)}
            placeholder="e.g., 로마서 8:28 (개역개정)"
            aria-label="Related scripture reference"
            className="rounded-xl border border-stone-300 bg-white px-3 py-1.5 text-xs text-stone-900 focus:border-emerald-700 focus:outline-none"
          />
          <input
            type="text"
            value={newVerseNote}
            onChange={(e) => setNewVerseNote(e.target.value)}
            placeholder="Connection to sermon or song transition..."
            aria-label="Related scripture note"
            className="rounded-xl border border-stone-300 bg-white px-3 py-1.5 text-xs text-stone-900 focus:border-emerald-700 focus:outline-none"
          />
          <button
            type="button"
            onClick={handleAddVerse}
            className="rounded-xl border border-stone-300 bg-white px-3 py-1.5 text-xs font-semibold text-stone-800 hover:bg-stone-100"
          >
            + Add Verse
          </button>
        </div>
      </div>

      {/* Spoken Transitions & Team Notes */}
      <div className="mt-6 border-t border-stone-100 pt-5">
        <h3 className="text-sm font-semibold text-stone-900">
          Spoken Transitions &amp; Praise Team Notes
        </h3>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <label className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-stone-700">
              Opening Remark
            </span>
            <textarea
              rows={2}
              value={plan.remarks.openingRemark}
              onChange={(e) =>
                onUpdateRemarks({
                  ...plan.remarks,
                  openingRemark: e.target.value,
                })
              }
              className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs leading-relaxed text-stone-900 focus:border-emerald-700 focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-stone-700">
              Mid-Set Transition Script
            </span>
            <textarea
              rows={2}
              value={plan.remarks.transitionScript}
              onChange={(e) =>
                onUpdateRemarks({
                  ...plan.remarks,
                  transitionScript: e.target.value,
                })
              }
              className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs leading-relaxed text-stone-900 focus:border-emerald-700 focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-stone-700">
              Closing Prayer Cue
            </span>
            <textarea
              rows={2}
              value={plan.remarks.closingPrayerCue}
              onChange={(e) =>
                onUpdateRemarks({
                  ...plan.remarks,
                  closingPrayerCue: e.target.value,
                })
              }
              className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs leading-relaxed text-stone-900 focus:border-emerald-700 focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-stone-700">
              Rehearsal &amp; Logistics Note
            </span>
            <textarea
              rows={2}
              value={plan.remarks.teamLogisticsNote}
              onChange={(e) =>
                onUpdateRemarks({
                  ...plan.remarks,
                  teamLogisticsNote: e.target.value,
                })
              }
              className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs leading-relaxed text-stone-900 focus:border-emerald-700 focus:outline-none"
            />
          </label>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-stone-100 pt-4">
        <button
          type="button"
          onClick={onPrev}
          className="inline-flex items-center gap-2 rounded-xl border border-stone-300 bg-white px-4 py-2 text-sm font-medium text-stone-700 transition hover:bg-stone-50"
        >
          <span aria-hidden="true">&lt;-</span>
          Back to Custom Songs
        </button>
        <span className="text-xs font-medium text-emerald-800">
          MVP Draft Ready · Persistence via Supabase planned in next milestone
        </span>
      </div>
    </section>
  );
}
