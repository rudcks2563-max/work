"use client";

import { FormEvent, useMemo, useState } from "react";
import { CustomSong, PlannerUserRole, SelectedSetItem } from "@/lib/planner/types";

interface CustomSongsSectionProps {
  customSongs: CustomSong[];
  selectedSet: SelectedSetItem[];
  activeRole: PlannerUserRole;
  onAddCustomSong: (song: Omit<CustomSong, "id" | "createdAtLabel">) => void;
  onRemoveCustomSong: (songId: string) => void;
  onToggleCustomInSet: (song: CustomSong) => void;
  onPrev: () => void;
  onNext: () => void;
}

function normalizeSafeUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return "";
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function CustomSongsSection({
  customSongs,
  selectedSet,
  activeRole,
  onAddCustomSong,
  onRemoveCustomSong,
  onToggleCustomInSet,
  onPrev,
  onNext,
}: CustomSongsSectionProps) {
  const [title, setTitle] = useState("");
  const [artist, setArtist] = useState("");
  const [externalUrl, setExternalUrl] = useState("");
  const [note, setNote] = useState("");
  const [addedBy, setAddedBy] = useState("Worship Team Member");
  const [flowPlacement, setFlowPlacement] = useState("Pre-Sermon Bridge");
  const [formError, setFormError] = useState<string | null>(null);

  const selectedIds = useMemo(
    () => new Set(selectedSet.map((item) => item.songId)),
    [selectedSet]
  );

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleanTitle = title.trim();
    const cleanArtist = artist.trim();
    const cleanNote = note.trim();

    if (!cleanTitle || !cleanArtist || !cleanNote) {
      setFormError(
        "Please enter song title, artist, and a brief team note (without pasting lyrics)."
      );
      return;
    }

    const normalizedUrl = normalizeSafeUrl(externalUrl);
    if (normalizedUrl === null) {
      setFormError(
        "Please enter a valid http:// or https:// reference link, or leave the link blank."
      );
      return;
    }

    setFormError(null);
    onAddCustomSong({
      title: cleanTitle,
      artist: cleanArtist,
      externalUrl: normalizedUrl,
      catalogSourcePlaceholder: "Team-Added Custom Reference (Not Overwritten)",
      themeSummary: cleanNote,
      addedBy: addedBy.trim() || "Praise Team",
      addedByRole: activeRole,
      note: cleanNote,
      flowPlacement: flowPlacement.trim() || "Response",
    });

    setTitle("");
    setArtist("");
    setExternalUrl("");
    setNote("");
  };

  return (
    <section
      id="custom-songs"
      aria-labelledby="custom-songs-heading"
      className="scroll-mt-28 rounded-2xl border-2 border-amber-300/80 bg-white p-5 shadow-xs sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-stone-100 pb-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-amber-800">
            Step 5 · User-Added Songs (Isolated Store)
          </p>
          <h2
            id="custom-songs-heading"
            className="mt-1 text-xl font-semibold tracking-tight text-stone-900"
          >
            Team-Added Custom Songs
          </h2>
          <p className="mt-1 text-sm text-stone-600">
            Add praise team songs that were not automatically recommended. Custom
            entries are stored separately and never overwrite Top-5
            recommendations or the candidate pool.
          </p>
        </div>
        <span className="rounded-full border border-amber-300 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-900">
          Protected List · Never Overwrites Recommendations
        </span>
      </div>

      {/* Existing Custom Songs */}
      <div className="mt-5 space-y-3">
        {customSongs.length === 0 ? (
          <div className="rounded-xl border border-dashed border-amber-300 bg-amber-50/40 p-4 text-sm text-stone-700">
            No custom team songs added yet. Use the form below to add a title,
            artist, link, and pastoral/team note.
          </div>
        ) : (
          customSongs.map((song) => {
            const inSet = selectedIds.has(song.id);
            return (
              <article
                key={song.id}
                className="rounded-xl border border-amber-200 bg-amber-50/35 p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md bg-amber-800 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-white">
                        Custom Team Song
                      </span>
                      <span className="rounded-md border border-amber-300 bg-white px-2 py-0.5 text-[11px] font-medium text-amber-950">
                        Suggested slot: {song.flowPlacement}
                      </span>
                      <span className="text-[11px] text-stone-500">
                        Added by {song.addedBy} ({song.addedByRole})
                      </span>
                    </div>
                    <h3 className="mt-2 text-base font-semibold text-stone-900">
                      {song.title}
                    </h3>
                    <p className="text-xs font-medium text-stone-600">
                      {song.artist}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onToggleCustomInSet(song)}
                      className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                        inSet
                          ? "border border-emerald-700 bg-emerald-50 text-emerald-900"
                          : "bg-stone-900 text-white hover:bg-stone-800"
                      }`}
                    >
                      {inSet ? "In Worship Flow (Remove)" : "+ Add to Flow"}
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemoveCustomSong(song.id)}
                      className="rounded-xl border border-rose-200 bg-white px-2.5 py-1.5 text-xs font-medium text-rose-700 transition hover:bg-rose-50"
                    >
                      Delete
                    </button>
                  </div>
                </div>

                <p className="mt-2.5 rounded-lg border border-amber-200/70 bg-white px-3 py-2 text-xs leading-relaxed text-stone-800">
                  <span className="font-semibold text-stone-900">
                    Team note:{" "}
                  </span>
                  {song.note}
                </p>

                {song.externalUrl && (
                  <div className="mt-2.5">
                    <a
                      href={song.externalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-medium text-amber-900 underline decoration-amber-400 underline-offset-2 hover:text-amber-950"
                    >
                      External Reference Link ({song.externalUrl})
                    </a>
                  </div>
                )}
              </article>
            );
          })
        )}
      </div>

      {/* Add Custom Song Form */}
      <form
        onSubmit={handleSubmit}
        className="mt-5 rounded-2xl border border-stone-200 bg-stone-50/70 p-4 sm:p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-stone-900">
            Add a Custom Song
          </h3>
          <span className="text-[11px] text-stone-500">
            Store metadata, link, and team rationale only (do not paste
            copyrighted lyrics).
          </span>
        </div>

        {formError && (
          <div
            role="alert"
            className="mt-3 rounded-xl border border-rose-300 bg-rose-50 px-3.5 py-2 text-xs font-medium text-rose-900"
          >
            {formError}
          </div>
        )}

        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <label className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-stone-700">
              Song Title *
            </span>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., 주님의 보좌 앞에서"
              className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 focus:border-amber-700 focus:outline-none focus:ring-2 focus:ring-amber-700/20"
            />
          </label>

          <label className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-stone-700">
              Artist / Composer *
            </span>
            <input
              type="text"
              value={artist}
              onChange={(e) => setArtist(e.target.value)}
              placeholder="e.g., Anointing / Traditional"
              className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 focus:border-amber-700 focus:outline-none focus:ring-2 focus:ring-amber-700/20"
            />
          </label>

          <label className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-stone-700">
              External Reference Link (https://...)
            </span>
            <input
              type="url"
              value={externalUrl}
              onChange={(e) => setExternalUrl(e.target.value)}
              placeholder="https://..."
              className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 focus:border-amber-700 focus:outline-none focus:ring-2 focus:ring-amber-700/20"
            />
          </label>

          <div className="grid grid-cols-2 gap-2">
            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold text-stone-700">
                Added By
              </span>
              <input
                type="text"
                value={addedBy}
                onChange={(e) => setAddedBy(e.target.value)}
                className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 focus:border-amber-700 focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold text-stone-700">
                Flow Slot
              </span>
              <input
                type="text"
                value={flowPlacement}
                onChange={(e) => setFlowPlacement(e.target.value)}
                className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 focus:border-amber-700 focus:outline-none"
              />
            </label>
          </div>
        </div>

        <label className="mt-3 flex flex-col gap-1">
          <span className="text-xs font-semibold text-stone-700">
            Team Reason / Transition Note *
          </span>
          <textarea
            rows={2}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Explain how this song connects to the passage or rehearsal key/tempo..."
            className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 focus:border-amber-700 focus:outline-none focus:ring-2 focus:ring-amber-700/20"
          />
        </label>

        <div className="mt-4 flex justify-end">
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-xl bg-amber-800 px-4 py-2 text-sm font-semibold text-white transition hover:bg-amber-900"
          >
            + Add Custom Song to Plan
          </button>
        </div>
      </form>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-stone-100 pt-4">
        <button
          type="button"
          onClick={onPrev}
          className="inline-flex items-center gap-2 rounded-xl border border-stone-300 bg-white px-4 py-2 text-sm font-medium text-stone-700 transition hover:bg-stone-50"
        >
          <span aria-hidden="true">&lt;-</span>
          Back to Song Discovery
        </button>
        <button
          type="button"
          onClick={onNext}
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-800"
        >
          Continue to Plan Summary &amp; Notes
          <span aria-hidden="true">-&gt;</span>
        </button>
      </div>
    </section>
  );
}
