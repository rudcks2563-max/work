import assert from "node:assert/strict";
import test from "node:test";
import { localFixtureSongProvider } from "./fixtures";
import { runOpenAIOriginalStudy } from "./openai-research";
import { runTavilySongDiscovery } from "./tavily-discovery";
import {
  canonicalizeSongUrl,
  containsLyricsMarkers,
  deduplicateAndRankSongs,
  parseOriginalStudyRequest,
  parseSongDiscoveryRequest,
  sanitizeExternalUrl,
} from "./validation";
import { POST as originalStudyPost } from "../../app/api/planner/original-study/route";
import { POST as songDiscoveryPost } from "../../app/api/planner/song-discovery/route";

test("local fixture song discovery resolves by passageId/reference and returns empty for unknown passage", async () => {
  const johnResult = await localFixtureSongProvider.discoverSongs({
    passageReference: "요한복음 15:1–8 (John 15:1–8)",
    keywords: {
      primary: {
        role: "primary",
        label: "Abiding Union",
        koreanLabel: "그리스도 안에 거함",
        rationale: "",
        linkedLexicalIds: [],
      },
      supporting: [
        {
          role: "supporting_1",
          label: "Pruning",
          koreanLabel: "깨끗케 하심",
          rationale: "",
          linkedLexicalIds: [],
        },
        {
          role: "supporting_2",
          label: "Fruit",
          koreanLabel: "열매",
          rationale: "",
          linkedLexicalIds: [],
        },
      ],
    },
    maxCandidates: 100,
    topPerKeyword: 5,
  });
  assert.ok(johnResult.recommendations.length > 0);

  const unknownResult = await localFixtureSongProvider.discoverSongs({
    passageReference: "로마서 8:1–11",
    keywords: {
      primary: {
        role: "primary",
        label: "No Condemnation",
        koreanLabel: "정죄함 없음",
        rationale: "",
        linkedLexicalIds: [],
      },
      supporting: [
        {
          role: "supporting_1",
          label: "Life in Spirit",
          koreanLabel: "성령의 법",
          rationale: "",
          linkedLexicalIds: [],
        },
        {
          role: "supporting_2",
          label: "Peace",
          koreanLabel: "평안",
          rationale: "",
          linkedLexicalIds: [],
        },
      ],
    },
    maxCandidates: 100,
    topPerKeyword: 5,
  });
  assert.equal(unknownResult.candidatePool.length, 0);
  assert.equal(unknownResult.recommendations.length, 0);
});

test("request validation rejects malformed inputs with invalid_request", () => {
  const emptyPassage = parseOriginalStudyRequest({ passage: { reference: "  " } });
  assert.equal(emptyPassage.ok, false);
  if (!emptyPassage.ok) {
    assert.equal(emptyPassage.error.code, "invalid_request");
  }

  const badTranslation = parseOriginalStudyRequest({
    passageReference: "시편 23:1-6",
    translation: "NIV",
  });
  assert.equal(badTranslation.ok, false);

  const missingSupporting = parseSongDiscoveryRequest({
    passageReference: "시편 23:1-6",
    keywords: {
      primary: { label: "Shepherd", koreanLabel: "목자" },
      supporting: [{ label: "Only One", koreanLabel: "하나만" }],
    },
  });
  assert.equal(missingSupporting.ok, false);
  if (!missingSupporting.ok) {
    assert.equal(missingSupporting.error.code, "invalid_request");
  }
});

test("missing API keys return 503 provider_not_configured without crashing", async () => {
  const parsedStudy = parseOriginalStudyRequest({
    passageReference: "시편 23:1-6",
    translation: "개역개정",
    context: "Sunday worship",
  });
  assert.equal(parsedStudy.ok, true);
  if (parsedStudy.ok) {
    const res = await runOpenAIOriginalStudy(parsedStudy.value, { env: {} });
    assert.equal(res.ok, false);
    if (!res.ok) {
      assert.equal(res.status, 503);
      assert.equal(res.error.code, "provider_not_configured");
      assert.deepEqual(res.error.requiredEnv, ["OPENAI_API_KEY"]);
    }
  }

  const parsedSongs = parseSongDiscoveryRequest({
    passageReference: "시편 23:1-6",
    keywords: {
      primary: { label: "Shepherd", koreanLabel: "목자" },
      supporting: [
        { label: "Provision", koreanLabel: "공급" },
        { label: "Peace", koreanLabel: "쉼" },
      ],
    },
  });
  assert.equal(parsedSongs.ok, true);
  if (parsedSongs.ok) {
    const res = await runTavilySongDiscovery(parsedSongs.value, { env: {} });
    assert.equal(res.ok, false);
    if (!res.ok) {
      assert.equal(res.status, 503);
      assert.equal(res.error.code, "provider_not_configured");
      assert.deepEqual(res.error.requiredEnv, ["TAVILY_API_KEY"]);
    }
  }
});

test("OpenAI adapter validates structured output, enforces pending_review, and never leaks secrets on upstream error", async () => {
  const parsed = parseOriginalStudyRequest({
    passageReference: "시편 23:1-6",
    translation: "개역개정",
    coreMessage: "The Lord is my shepherd.",
  });
  assert.equal(parsed.ok, true);
  if (!parsed.ok) return;

  const secretKey = "sk-test-secret-do-not-leak";
  const goodRes = await runOpenAIOriginalStudy(parsed.value, {
    env: { OPENAI_API_KEY: secretKey, OPENAI_RESEARCH_MODEL: "gpt-4.1-mini" },
    fetchImpl: async () =>
      new Response(
        JSON.stringify({
          output: [
            {
              type: "message",
              content: [
                {
                  type: "output_text",
                  text: JSON.stringify({
                    researchSummary: "Shepherd metaphor in Psalm 23.",
                    lexicalReferenceSummary: "BDB / Strong's OT Lexicon",
                    verificationGuidance: "Verify verb stem and 개역개정 phrasing.",
                    entries: [
                      {
                        language: "hebrew",
                        lemma: "רָעָה",
                        transliteration: "ra'ah",
                        koreanGloss: "목자 되심",
                        englishGloss: "to shepherd",
                        verseRef: "시편 23:1 (개역개정)",
                        summary: "Active covenantal caretaking.",
                        lexicalSourceCitation: "Strong's H7462 / BDB",
                        lexicalSourceUrl: "javascript:alert(1)",
                        suggestedKeywordCandidate: "Shepherd's Care (목자의 돌봄)",
                        uncertaintyNote: "Confirm participle nuance.",
                      },
                      {
                        language: "hebrew",
                        lemma: "חָסֵר",
                        transliteration: "chaser",
                        koreanGloss: "부족함이 없다",
                        englishGloss: "to lack",
                        verseRef: "시편 23:1 (개역개정)",
                        summary: "Confident trust in covenant provision.",
                        lexicalSourceCitation: "Strong's H2637",
                        lexicalSourceUrl: "https://biblehub.com/hebrew/2637.htm",
                        suggestedKeywordCandidate: "Sufficiency (부족함 없음)",
                        uncertaintyNote: "Confirm imperfect aspect.",
                      },
                    ],
                  }),
                },
              ],
            },
          ],
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      ),
  });

  assert.equal(goodRes.ok, true);
  if (goodRes.ok) {
    assert.equal(goodRes.data.overallReviewStatus, "pending_review");
    assert.equal(goodRes.data.reviewedByRole, "Unreviewed");
    assert.equal(goodRes.data.entries[0].reviewStatus, "pending_review");
    assert.equal(goodRes.data.entries[0].lexicalSourceUrl, undefined);
    assert.match(
      goodRes.data.entries[0].lexicalSourcePlaceholder,
      /unavailable/i
    );
    assert.equal(
      goodRes.data.entries[1].lexicalSourceUrl,
      "https://biblehub.com/hebrew/2637.htm"
    );
  }

  const failRes = await runOpenAIOriginalStudy(parsed.value, {
    env: { OPENAI_API_KEY: secretKey },
    fetchImpl: async () =>
      new Response(`upstream rejected key ${secretKey}`, { status: 401 }),
  });
  assert.equal(failRes.ok, false);
  if (!failRes.ok) {
    assert.equal(failRes.status, 502);
    assert.equal(failRes.error.code, "upstream_error");
    assert.equal(failRes.error.message.includes(secretKey), false);
  }
});

test("song deduplication, 100-cap, top-5 ranking, and no-lyrics / no-audio handling", async () => {
  assert.equal(
    canonicalizeSongUrl("https://www.hymnary.org/text/be_thou/?utm_source=x#top"),
    "https://hymnary.org/text/be_thou"
  );
  assert.equal(
    sanitizeExternalUrl("https://cdn.example.com/song.mp3", { rejectAudio: true }),
    null
  );
  assert.equal(
    containsLyricsMarkers("[Verse 1]\nThe Lord is my shepherd\n[Chorus]\nI shall not want"),
    true
  );

  const parsed = parseSongDiscoveryRequest({
    passageReference: "시편 23:1–6",
    coreMessage: "The Lord guides and restores my soul.",
    keywords: {
      primary: { label: "Shepherd", koreanLabel: "목자" },
      supporting: [
        { label: "Provision", koreanLabel: "공급" },
        { label: "Peace", koreanLabel: "쉼" },
      ],
    },
    maxCandidates: 100,
    topPerKeyword: 5,
  });
  assert.equal(parsed.ok, true);
  if (!parsed.ok) return;

  const hits = [
    {
      queryRole: "primary" as const,
      queryText: "shepherd",
      title: "The Lord's My Shepherd - Stuart Townend | YouTube",
      url: "https://www.youtube.com/watch?v=abc123&utm_source=test",
      snippet: "[Verse 1] The Lord's my shepherd I'll not want\n[Chorus] He makes me down to lie",
      score: 0.92,
    },
    {
      queryRole: "passage" as const,
      queryText: "psalm 23",
      title: "The Lord's My Shepherd - Stuart Townend (Official Lyric Video)",
      url: "https://youtube.com/watch?v=abc123&si=tracking",
      snippet: "Worship hymn about Psalm 23 shepherd leadership.",
      score: 0.85,
    },
    {
      queryRole: "supporting_1" as const,
      queryText: "provision",
      title: "Bad Audio Link",
      url: "https://audio.example.com/track.mp3",
      snippet: "Should be dropped",
      score: 0.99,
    },
    ...Array.from({ length: 110 }, (_, idx) => ({
      queryRole: (
        idx % 3 === 0
          ? "primary"
          : idx % 3 === 1
            ? "supporting_1"
            : "supporting_2"
      ) as "primary" | "supporting_1" | "supporting_2",
      queryText: "query",
      title: `Hymn Candidate ${idx + 1} - Artist ${idx + 1}`,
      url: `https://hymnary.org/text/song_${idx + 1}`,
      snippet: `Congregational worship song metadata #${idx + 1} centered on ${
        idx % 3 === 0 ? "Shepherd" : idx % 3 === 1 ? "Provision" : "Peace"
      }.`,
      score: 0.75,
    })),
  ];

  const { candidatePool, recommendations } = deduplicateAndRankSongs(
    hits,
    parsed.value
  );

  assert.equal(candidatePool.length, 100);
  assert.equal(
    candidatePool.some((c) => c.externalUrl.includes(".mp3")),
    false
  );
  const shepherdEntry = candidatePool.find((c) =>
    c.title.includes("The Lord's My Shepherd")
  );
  assert.ok(shepherdEntry);
  assert.equal(shepherdEntry.themeSummary.includes("[Verse 1]"), false);
  assert.equal(shepherdEntry.themeSummary.includes("[Chorus]"), false);

  const primaryRecs = recommendations.filter((r) => r.keywordRole === "primary");
  const sup1Recs = recommendations.filter((r) => r.keywordRole === "supporting_1");
  const sup2Recs = recommendations.filter((r) => r.keywordRole === "supporting_2");
  assert.equal(primaryRecs.length, 5);
  assert.equal(sup1Recs.length, 5);
  assert.equal(sup2Recs.length, 5);
  assert.ok(primaryRecs[0].relevanceExplanation.includes("Shepherd"));
  assert.equal(primaryRecs[0].reviewStatus, "pending_review");
});

test("API route handlers return 400 for invalid JSON/input and 503 when keys are absent", async () => {
  const prevOpenAi = process.env.OPENAI_API_KEY;
  const prevTavily = process.env.TAVILY_API_KEY;
  delete process.env.OPENAI_API_KEY;
  delete process.env.TAVILY_API_KEY;

  try {
    const badJsonRes = await originalStudyPost(
      new Request("http://localhost/api/planner/original-study", {
        method: "POST",
        body: "{not-json",
      })
    );
    assert.equal(badJsonRes.status, 400);

    const missingKeyStudyRes = await originalStudyPost(
      new Request("http://localhost/api/planner/original-study", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          passage: { reference: "시편 23:1-6", translation: "개역개정" },
        }),
      })
    );
    assert.equal(missingKeyStudyRes.status, 503);
    const studyJson = await missingKeyStudyRes.json();
    assert.equal(studyJson.code, "provider_not_configured");

    const badSongReq = await songDiscoveryPost(
      new Request("http://localhost/api/planner/song-discovery", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ passageReference: "" }),
      })
    );
    assert.equal(badSongReq.status, 400);

    const missingKeySongRes = await songDiscoveryPost(
      new Request("http://localhost/api/planner/song-discovery", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          passageReference: "시편 23:1-6",
          keywords: {
            primary: { label: "Shepherd", koreanLabel: "목자" },
            supporting: [
              { label: "Provision", koreanLabel: "공급" },
              { label: "Peace", koreanLabel: "쉼" },
            ],
          },
        }),
      })
    );
    assert.equal(missingKeySongRes.status, 503);
    const songJson = await missingKeySongRes.json();
    assert.equal(songJson.code, "provider_not_configured");
  } finally {
    if (prevOpenAi !== undefined) process.env.OPENAI_API_KEY = prevOpenAi;
    if (prevTavily !== undefined) process.env.TAVILY_API_KEY = prevTavily;
  }
});
