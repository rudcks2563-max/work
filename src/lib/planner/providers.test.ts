import assert from "node:assert/strict";
import test from "node:test";
import { localFixtureSongProvider } from "./fixtures";
import { runGeminiOriginalStudy } from "./gemini-research";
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
    const res = await runGeminiOriginalStudy(parsedStudy.value, { env: {} });
    assert.equal(res.ok, false);
    if (!res.ok) {
      assert.equal(res.status, 503);
      assert.equal(res.error.code, "provider_not_configured");
      assert.equal(res.error.provider, "gemini");
      assert.deepEqual(res.error.requiredEnv, ["GEMINI_API_KEY"]);
      assert.deepEqual(res.error.optionalEnv, ["GEMINI_RESEARCH_MODEL"]);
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

test("Gemini adapter validates structured output, enforces pending_review, handles malformed output, and never leaks secrets on upstream error", async () => {
  const parsed = parseOriginalStudyRequest({
    passageReference: "시편 23:1-6",
    translation: "개역개정",
    coreMessage: "The Lord is my shepherd.",
  });
  assert.equal(parsed.ok, true);
  if (!parsed.ok) return;

  const secretKey = "AIzaTestSecretDoNotLeak12345";
  let capturedUrl = "";
  let capturedApiKeyHeader: string | null = null;
  let capturedBody: Record<string, unknown> | null = null;

  const validStudyJson = {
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
  };

  const goodRes = await runGeminiOriginalStudy(parsed.value, {
    env: {
      GEMINI_API_KEY: secretKey,
      GEMINI_RESEARCH_MODEL: "gemini-3.8-flash",
    },
    fetchImpl: async (inputUrl, init) => {
      capturedUrl = String(inputUrl);
      const headers = new Headers(init?.headers);
      capturedApiKeyHeader = headers.get("x-goog-api-key");
      capturedBody =
        typeof init?.body === "string"
          ? (JSON.parse(init.body) as Record<string, unknown>)
          : null;

      return new Response(
        JSON.stringify({
          candidates: [
            {
              finishReason: "STOP",
              content: {
                role: "model",
                parts: [
                  { thought: true, text: "Internal reasoning ignored" },
                  { text: JSON.stringify(validStudyJson) },
                ],
              },
            },
          ],
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    },
  });

  assert.equal(
    capturedUrl,
    "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent"
  );
  assert.equal(capturedUrl.includes(secretKey), false);
  assert.equal(capturedApiKeyHeader, secretKey);
  assert.ok(capturedBody);
  const genConfig = (capturedBody as Record<string, unknown>)
    .generationConfig as Record<string, unknown>;
  assert.equal(genConfig.responseMimeType, "application/json");
  assert.ok(genConfig.responseJsonSchema);

  assert.equal(goodRes.ok, true);
  if (goodRes.ok) {
    assert.match(goodRes.data.providerLabel, /^Gemini API \(gemini-3\.8-flash\)/);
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

  const malformedJsonRes = await runGeminiOriginalStudy(parsed.value, {
    env: { GEMINI_API_KEY: secretKey },
    fetchImpl: async () =>
      new Response(
        JSON.stringify({
          candidates: [
            {
              finishReason: "STOP",
              content: { parts: [{ text: "{not-valid-json" }] },
            },
          ],
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      ),
  });
  assert.equal(malformedJsonRes.ok, false);
  if (!malformedJsonRes.ok) {
    assert.equal(malformedJsonRes.status, 502);
    assert.equal(malformedJsonRes.error.code, "upstream_error");
    assert.equal(malformedJsonRes.error.provider, "gemini");
  }

  const invalidSchemaRes = await runGeminiOriginalStudy(parsed.value, {
    env: { GEMINI_API_KEY: secretKey },
    fetchImpl: async () =>
      new Response(
        JSON.stringify({
          candidates: [
            {
              finishReason: "STOP",
              content: {
                parts: [
                  {
                    text: JSON.stringify({
                      researchSummary: "Incomplete",
                      lexicalReferenceSummary: "BDB",
                      verificationGuidance: "Check",
                      entries: [],
                    }),
                  },
                ],
              },
            },
          ],
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      ),
  });
  assert.equal(invalidSchemaRes.ok, false);
  if (!invalidSchemaRes.ok) {
    assert.equal(invalidSchemaRes.status, 502);
    assert.equal(invalidSchemaRes.error.code, "upstream_error");
    assert.equal(invalidSchemaRes.error.provider, "gemini");
  }

  const failRes = await runGeminiOriginalStudy(parsed.value, {
    env: { GEMINI_API_KEY: secretKey },
    fetchImpl: async () =>
      new Response(`upstream rejected key ${secretKey}`, { status: 401 }),
  });
  assert.equal(failRes.ok, false);
  if (!failRes.ok) {
    assert.equal(failRes.status, 502);
    assert.equal(failRes.error.code, "upstream_error");
    assert.equal(failRes.error.provider, "gemini");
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

test("API route handlers return 400 for invalid JSON/input, 503 when keys are absent, and 200 on valid Gemini study", async () => {
  const prevGemini = process.env.GEMINI_API_KEY;
  const prevTavily = process.env.TAVILY_API_KEY;
  const prevFetch = globalThis.fetch;
  delete process.env.GEMINI_API_KEY;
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
    assert.equal(studyJson.provider, "gemini");
    assert.deepEqual(studyJson.requiredEnv, ["GEMINI_API_KEY"]);

    process.env.GEMINI_API_KEY = "AIzaRouteTestKey";
    globalThis.fetch = (async () =>
      new Response(
        JSON.stringify({
          candidates: [
            {
              finishReason: "STOP",
              content: {
                parts: [
                  {
                    text: JSON.stringify({
                      researchSummary: "Route test summary.",
                      lexicalReferenceSummary: "BDB / Strong's",
                      verificationGuidance: "Check verb stems.",
                      entries: [
                        {
                          language: "hebrew",
                          lemma: "רָעָה",
                          transliteration: "ra'ah",
                          koreanGloss: "목자",
                          englishGloss: "shepherd",
                          verseRef: "시편 23:1 (개역개정)",
                          summary: "Shepherd care.",
                          lexicalSourceCitation: "BDB",
                          lexicalSourceUrl: null,
                          suggestedKeywordCandidate: "Shepherd (목자)",
                          uncertaintyNote: "Verify form.",
                        },
                      ],
                    }),
                  },
                ],
              },
            },
          ],
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      )) as typeof fetch;

    const okStudyRes = await originalStudyPost(
      new Request("http://localhost/api/planner/original-study", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          passage: { reference: "시편 23:1-6", translation: "개역개정" },
        }),
      })
    );
    assert.equal(okStudyRes.status, 200);
    const okStudyJson = await okStudyRes.json();
    assert.equal(okStudyJson.ok, true);
    assert.equal(okStudyJson.mode, "live");
    assert.match(okStudyJson.study.providerLabel, /^Gemini API/);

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
    globalThis.fetch = prevFetch;
    if (prevGemini !== undefined) process.env.GEMINI_API_KEY = prevGemini;
    else delete process.env.GEMINI_API_KEY;
    if (prevTavily !== undefined) process.env.TAVILY_API_KEY = prevTavily;
    else delete process.env.TAVILY_API_KEY;
  }
});
