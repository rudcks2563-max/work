import {
  KeywordRole,
  OriginalLanguageStudy,
  RecommendedSong,
  SongCandidate,
  WorshipMessagePlan,
} from "./types";
import {
  PLANNER_POLICY,
  createLocalResearchProvider,
  createLocalSongDiscoveryProvider,
} from "./providers";

export const KEYWORD_ROLE_META: Record<
  KeywordRole,
  {
    badge: string;
    shortTitle: string;
    description: string;
  }
> = {
  primary: {
    badge: "Primary Keyword",
    shortTitle: "Primary",
    description:
      "The central theological anchor that governs the sermon bridge and opening/response worship flow.",
  },
  supporting_1: {
    badge: "Supporting Keyword 1",
    shortTitle: "Supporting 1",
    description:
      "First complementary motif drawn from the original-language study to deepen pastoral application.",
  },
  supporting_2: {
    badge: "Supporting Keyword 2",
    shortTitle: "Supporting 2",
    description:
      "Second complementary motif shaping prayer response, confession, or closing send-off.",
  },
};

const PSALM_23_STUDY: OriginalLanguageStudy = {
  passageId: "psalm-23",
  providerLabel:
    "Local Fixture · AI-Assisted Hebrew Study Draft (Requires Qualified Human Review)",
  translationSource: "개역개정",
  lexicalReferencePlaceholder:
    "Lexical Ref Placeholder: BDB / HALOT / Strong's OT Lexicon (Pending Server Connector)",
  researchSummary:
    "Fixture draft highlighting covenantal shepherd imagery (רָעָה), sufficiency without lack (חָסֵר), and restorative guidance in righteousness (נָחָה). Treat every note below as a study prompt to verify against 개역개정 and approved commentaries.",
  overallReviewStatus: "pending_review",
  reviewedByRole: "Unreviewed",
  entries: [
    {
      id: "lex-ps23-raah",
      language: "hebrew",
      lemma: "רָעָה",
      transliteration: "ra'ah",
      koreanGloss: "목자 되심 · 치다 · 돌보다",
      englishGloss: "to shepherd, tend, feed, lead",
      verseRef: "시편 23:1 (개역개정)",
      summary:
        "Participle framing YHWH as an active, ongoing caretaker rather than a distant title; emphasizes continuous relational provision.",
      lexicalSourcePlaceholder:
        "Placeholder: Strong's H7462 / BDB entry 'ra'ah' — verify inflection & context",
      suggestedKeywordCandidate: "Shepherd's Guidance (목자의 인도하심)",
      reviewStatus: "approved",
      reviewerNote:
        "Reviewed by Worship Leader draft check; verify pastoral emphasis with preaching pastor.",
    },
    {
      id: "lex-ps23-chaser",
      language: "hebrew",
      lemma: "חָסֵר",
      transliteration: "chaser",
      koreanGloss: "부족함이 없다 · 결핍되지 않다",
      englishGloss: "to lack, be in want, be diminished",
      verseRef: "시편 23:1 (개역개정)",
      summary:
        "Negated imperfect ('I shall not lack') expressing settled trust in covenant sufficiency rather than material excess.",
      lexicalSourcePlaceholder:
        "Placeholder: Strong's H2637 / BDB entry 'chaser' — verify tense nuance",
      suggestedKeywordCandidate: "Sufficiency & Provision (부족함 없는 공급)",
      reviewStatus: "pending_review",
      reviewerNote: "Awaiting Leadership review of application wording.",
    },
    {
      id: "lex-ps23-shuv-nachah",
      language: "hebrew",
      lemma: "שׁוּב / נָחָה",
      transliteration: "shuv / nachah",
      koreanGloss: "소생시키다 · 의의 길로 인도하다",
      englishGloss: "to restore (turn back) / to guide along right paths",
      verseRef: "시편 23:3 (개역개정)",
      summary:
        "Paired movement of inner renewal (nephesh restoration) and directional leading for the sake of God's own name.",
      lexicalSourcePlaceholder:
        "Placeholder: Strong's H7725 & H5148 — confirm Polel stem note",
      suggestedKeywordCandidate: "Soul Restoration & Peace (영혼의 소생과 쉼)",
      reviewStatus: "pending_review",
      reviewerNote: "Check alignment with closing response prayer.",
    },
  ],
};

const PSALM_23_RECOMMENDATIONS: RecommendedSong[] = [
  // Primary Keyword Top 5
  {
    id: "rec-ps23-p1",
    candidateId: "cand-ps23-01",
    keywordRole: "primary",
    rank: 1,
    title: "The Lord's My Shepherd (Crimond / Townend)",
    artist: "Stuart Townend / Traditional Hymn",
    externalUrl:
      "https://hymnary.org/text/the_lords_my_shepherd_ill_not_want",
    catalogSourcePlaceholder:
      "Catalog Placeholder: Hymnary / CCLI Metadata Index #fixture-101",
    keySignature: "G",
    tempoLabel: "72 BPM · Reflective",
    themeSummary:
      "Direct confession of Psalm 23 trust and the Shepherd's faithful leading through green pastures and dark valleys.",
    relevanceExplanation:
      "Matches the Primary Keyword 'Shepherd's Guidance' across vv. 1–4 and bridges cleanly into Scripture reading.",
    reviewStatus: "approved",
  },
  {
    id: "rec-ps23-p2",
    candidateId: "cand-ps23-02",
    keywordRole: "primary",
    rank: 2,
    title: "주님은 나의 목자 (여호와는 나의 목자시니)",
    artist: "Korean Worship Catalog Fixture",
    externalUrl:
      "https://www.youtube.com/results?search_query=%EC%97%AC%ED%98%B8%EC%99%80%EB%8A%94+%EB%82%98%EC%9D%98+%EB%AA%A9%EC%9E%90%EC%8B%9C%EB%8B%88+%EC%B0%AC%EC%96%91",
    catalogSourcePlaceholder:
      "Catalog Placeholder: Korean Worship Index #fixture-102 (Metadata Only)",
    keySignature: "F",
    tempoLabel: "68 BPM · Congregation Friendly",
    themeSummary:
      "Congregational praise rooted in 개역개정 Psalm 23:1–3 phrasing, centering on following the Shepherd's voice.",
    relevanceExplanation:
      "Familiar Korean congregational melody anchored directly in the primary passage vocabulary.",
    reviewStatus: "pending_review",
  },
  {
    id: "rec-ps23-p3",
    candidateId: "cand-ps23-03",
    keywordRole: "primary",
    rank: 3,
    title: "Shepherd (Lead Me On)",
    artist: "Amanda Cook / Bethel Music (Catalog Ref)",
    externalUrl:
      "https://www.youtube.com/results?search_query=Shepherd+Amanda+Cook+worship",
    catalogSourcePlaceholder:
      "Catalog Placeholder: CCLI SongSelect Metadata #fixture-103",
    keySignature: "C",
    tempoLabel: "74 BPM · Mid-Slow",
    themeSummary:
      "Theme of surrender and resting in the guidance of the Good Shepherd when the path ahead feels uncertain.",
    relevanceExplanation:
      "Strong thematic overlap with 'nachah' (leading in right paths) for post-sermon response.",
    reviewStatus: "pending_review",
  },
  {
    id: "rec-ps23-p4",
    candidateId: "cand-ps23-04",
    keywordRole: "primary",
    rank: 4,
    title: "Savior, Like a Shepherd Lead Us",
    artist: "Dorothy A. Thrupp / William B. Bradbury",
    externalUrl:
      "https://hymnary.org/text/savior_like_a_shepherd_lead_us",
    catalogSourcePlaceholder:
      "Catalog Placeholder: Public Domain Hymn Index #fixture-104",
    keySignature: "D",
    tempoLabel: "84 BPM · Hymn",
    themeSummary:
      "Classic prayer asking Christ the Shepherd to guard, feed, and keep His flock throughout the week.",
    relevanceExplanation:
      "Multi-generational hymn reinforcing the Shepherd motif at the close of service.",
    reviewStatus: "pending_review",
  },
  {
    id: "rec-ps23-p5",
    candidateId: "cand-ps23-05",
    keywordRole: "primary",
    rank: 5,
    title: "선한 목자 되신 우리 주 (Savior, Like a Shepherd - Korean)",
    artist: "Korean Hymnal #569 (찬송가 569장)",
    externalUrl:
      "https://www.youtube.com/results?search_query=%EC%B0%AC%EC%86%A1%EA%B0%80+569%EC%9E%A5+%EC%84%A0%ED%95%9C+%EB%AA%A9%EC%9E%90+%EB%90%98%EC%8B%A0+%EC%9A%B0%EB%A6%AC+%EC%A3%BC",
    catalogSourcePlaceholder:
      "Catalog Placeholder: Korean Hymnal Index #569 (Metadata & Link Only)",
    keySignature: "Eb",
    tempoLabel: "82 BPM · Traditional",
    themeSummary:
      "Traditional Korean hymnal setting focusing on the Good Shepherd's care and prayerful obedience.",
    relevanceExplanation:
      "Provides a familiar Korean hymnal option when bridging younger and older congregation members.",
    reviewStatus: "approved",
  },

  // Supporting Keyword 1 Top 5
  {
    id: "rec-ps23-s1-1",
    candidateId: "cand-ps23-06",
    keywordRole: "supporting_1",
    rank: 1,
    title: "Jireh (You Are Enough)",
    artist: "Elevation Worship & Maverick City (Catalog Ref)",
    externalUrl:
      "https://www.youtube.com/results?search_query=Jireh+worship+song",
    catalogSourcePlaceholder:
      "Catalog Placeholder: External Worship Index #fixture-201",
    keySignature: "Bb",
    tempoLabel: "70 BPM · Build",
    themeSummary:
      "Centers on God's faithful provision and contentment in His sufficiency across changing circumstances.",
    relevanceExplanation:
      "Directly echoes 'I shall not lack' (חָסֵר) under Supporting Keyword 1: Sufficiency & Provision.",
    reviewStatus: "pending_review",
  },
  {
    id: "rec-ps23-s1-2",
    candidateId: "cand-ps23-07",
    keywordRole: "supporting_1",
    rank: 2,
    title: "내 영혼이 은총 입어 (Since Christ My Soul from Sin Set Free)",
    artist: "Korean Hymnal #438 (찬송가 438장)",
    externalUrl:
      "https://www.youtube.com/results?search_query=%EC%B0%AC%EC%86%A1%EA%B0%80+438%EC%9E%A5+%EB%82%B4+%EC%98%81%ED%98%BC%EC%9D%B4+%EC%9D%80%EC%B4%9D+%EC%9E%85%EC%96%B4",
    catalogSourcePlaceholder:
      "Catalog Placeholder: Korean Hymnal Index #438 (Metadata Only)",
    keySignature: "G",
    tempoLabel: "92 BPM · Joyful",
    themeSummary:
      "Testimony of sufficiency and presence with the Lord regardless of outward environment.",
    relevanceExplanation:
      "Connects covenant contentment with warm congregational singing before the message.",
    reviewStatus: "approved",
  },
  {
    id: "rec-ps23-s1-3",
    candidateId: "cand-ps23-08",
    keywordRole: "supporting_1",
    rank: 3,
    title: "Christ Is Enough",
    artist: "Hillsong Worship (Catalog Ref)",
    externalUrl:
      "https://www.youtube.com/results?search_query=Christ+Is+Enough+Hillsong",
    catalogSourcePlaceholder:
      "Catalog Placeholder: External Worship Index #fixture-203",
    keySignature: "G",
    tempoLabel: "76 BPM · Anthem",
    themeSummary:
      "Declaration that Christ alone satisfies the believer's deepest need and anchors perseverance.",
    relevanceExplanation:
      "Reinforces Supporting Keyword 1 with a clear Christ-centered response declaration.",
    reviewStatus: "pending_review",
  },
  {
    id: "rec-ps23-s1-4",
    candidateId: "cand-ps23-09",
    keywordRole: "supporting_1",
    rank: 4,
    title: "하나님은 너를 지키시는 자 (The Lord Keeps You)",
    artist: "Korean Praise Catalog Fixture",
    externalUrl:
      "https://www.youtube.com/results?search_query=%ED%95%98%EB%82%98%EB%8B%98%EC%9D%80+%EB%84%88%EB%A5%BC+%EC%A7%80%ED%82%A4%EC%8B%9C%EB%8A%94+%EC%9E%90",
    catalogSourcePlaceholder:
      "Catalog Placeholder: Korean Worship Index #fixture-204",
    keySignature: "C",
    tempoLabel: "74 BPM · Warm",
    themeSummary:
      "Blessing song highlighting God's unceasing protection and daily care over His people.",
    relevanceExplanation:
      "Fits pastoral blessing or testimony transition around God's steady provision.",
    reviewStatus: "pending_review",
  },
  {
    id: "rec-ps23-s1-5",
    candidateId: "cand-ps23-10",
    keywordRole: "supporting_1",
    rank: 5,
    title: "Great Is Thy Faithfulness",
    artist: "Thomas O. Chisholm / William M. Runyan",
    externalUrl:
      "https://hymnary.org/text/great_is_thy_faithfulness_o_god_my_fathe",
    catalogSourcePlaceholder:
      "Catalog Placeholder: Hymnary Index #fixture-205",
    keySignature: "D",
    tempoLabel: "78 BPM · Classic",
    themeSummary:
      "Celebration of God's unchanging mercy and daily provision through every season.",
    relevanceExplanation:
      "Grounds 'no lack' in God's covenant faithfulness rather than human strength.",
    reviewStatus: "needs_revision",
  },

  // Supporting Keyword 2 Top 5
  {
    id: "rec-ps23-s2-1",
    candidateId: "cand-ps23-11",
    keywordRole: "supporting_2",
    rank: 1,
    title: "Still (주 품에 품으소서)",
    artist: "Hillsong Worship / Korean Praise",
    externalUrl:
      "https://www.youtube.com/results?search_query=%EC%A3%BC+%ED%92%88%EC%97%90+%ED%92%88%EC%9C%BC%EC%86%8C%EC%84%9C+Still",
    catalogSourcePlaceholder:
      "Catalog Placeholder: Bilingual Worship Index #fixture-301",
    keySignature: "C",
    tempoLabel: "66 BPM · Contemplative",
    themeSummary:
      "Prayer for quiet trust and rest in God's presence amid storms and weariness.",
    relevanceExplanation:
      "Reflects the 'still waters' and soul restoration motif (Supporting Keyword 2).",
    reviewStatus: "approved",
  },
  {
    id: "rec-ps23-s2-2",
    candidateId: "cand-ps23-12",
    keywordRole: "supporting_2",
    rank: 2,
    title: "It Is Well With My Soul (내 평생에 가는 길)",
    artist: "Horatio Spafford / Philip Bliss",
    externalUrl:
      "https://hymnary.org/text/when_peace_like_a_river_attendeth_my_way",
    catalogSourcePlaceholder:
      "Catalog Placeholder: Hymnary / Hymnal #413 Metadata",
    keySignature: "C",
    tempoLabel: "74 BPM · Reflective",
    themeSummary:
      "Deep confession of peace anchored in God's redemption even through trials and sorrow.",
    relevanceExplanation:
      "Pairs naturally with Psalm 23:4 ('valley of the shadow') and soul peace.",
    reviewStatus: "pending_review",
  },
  {
    id: "rec-ps23-s2-3",
    candidateId: "cand-ps23-13",
    keywordRole: "supporting_2",
    rank: 3,
    title: "시편 23편 (나 주님의 기쁨 되기 원하네 / Psalm 23 Setting)",
    artist: "Korean Praise Catalog Fixture",
    externalUrl:
      "https://www.youtube.com/results?search_query=%EC%8B%9C%ED%8E%B8+23%ED%8E%B8+%EC%B0%AC%EC%96%91",
    catalogSourcePlaceholder:
      "Catalog Placeholder: Korean Worship Index #fixture-303",
    keySignature: "G",
    tempoLabel: "68 BPM · Prayerful",
    themeSummary:
      "Slow, meditative worship setting inviting the congregation into quiet rest beside still waters.",
    relevanceExplanation:
      "Ideal underscore for silent prayer or pastoral invitation after the message.",
    reviewStatus: "pending_review",
  },
  {
    id: "rec-ps23-s2-4",
    candidateId: "cand-ps23-14",
    keywordRole: "supporting_2",
    rank: 4,
    title: "Rest On Us",
    artist: "Maverick City Music / UPPERROOM (Catalog Ref)",
    externalUrl:
      "https://www.youtube.com/results?search_query=Rest+On+Us+worship",
    catalogSourcePlaceholder:
      "Catalog Placeholder: External Worship Index #fixture-304",
    keySignature: "D",
    tempoLabel: "70 BPM · Atmospheric",
    themeSummary:
      "Invites the Spirit's refreshing presence and quiet renewal over the gathered church.",
    relevanceExplanation:
      "Connects restoration of the soul with prayerful waiting on God.",
    reviewStatus: "pending_review",
  },
  {
    id: "rec-ps23-s2-5",
    candidateId: "cand-ps23-15",
    keywordRole: "supporting_2",
    rank: 5,
    title: "주의 손에 나의 손을 포개고 (Resting in His Hand)",
    artist: "Korean Worship Catalog Fixture",
    externalUrl:
      "https://www.youtube.com/results?search_query=%EC%A3%BC%EC%9D%98+%EC%86%90%EC%97%90+%EB%82%98%EC%9D%98+%EC%86%90%EC%9D%84+%ED%8F%AC%EA%B0%9C%EA%B3%A0",
    catalogSourcePlaceholder:
      "Catalog Placeholder: Korean Worship Index #fixture-305",
    keySignature: "E",
    tempoLabel: "65 BPM · Intimate",
    themeSummary:
      "Gentle prayer of trust and inner healing while placing one's life into the Father's hand.",
    relevanceExplanation:
      "Supports gentle closing prayer transition for weary congregants.",
    reviewStatus: "pending_review",
  },
];

const PSALM_23_CANDIDATE_POOL: SongCandidate[] = [
  {
    id: "cand-ps23-16",
    candidatePoolNumber: 16,
    title: "Goodness of God",
    artist: "Jenn Johnson / Bethel Music (Catalog Ref)",
    externalUrl:
      "https://www.youtube.com/results?search_query=Goodness+of+God+worship",
    catalogSourcePlaceholder:
      "Catalog Placeholder: External Worship Index #pool-016",
    keySignature: "Ab",
    tempoLabel: "63 BPM",
    themeSummary:
      "Testimony of God's lifelong faithfulness and pursuing goodness (echoes Psalm 23:6).",
    matchedKeywordRoles: ["primary", "supporting_1"],
    relevanceScoreLabel: "Pool #16 · Strong v.6 overlap",
    poolNotes:
      "Kept in candidate pool because Psalm 23:6 goodness is secondary to vv. 1–3 guidance focus.",
  },
  {
    id: "cand-ps23-19",
    candidatePoolNumber: 19,
    title: "예수 나의 좋은 치료자 (Jesus, My Good Healer)",
    artist: "Korean Praise Catalog Fixture",
    externalUrl:
      "https://www.youtube.com/results?search_query=%EC%98%88%EC%88%98+%EB%82%98%EC%9D%98+%EC%A2%8B%EC%9D%80+%EC%B9%98%EB%A3%8C%EC%9E%90",
    catalogSourcePlaceholder:
      "Catalog Placeholder: Korean Worship Index #pool-019",
    keySignature: "G",
    tempoLabel: "70 BPM",
    themeSummary:
      "Reflective Korean worship focusing on inner healing and renewal of heart.",
    matchedKeywordRoles: ["supporting_2"],
    relevanceScoreLabel: "Pool #19 · Restoration motif",
    poolNotes:
      "Candidate pool backup for Supporting Keyword 2 if team prefers an intimate acoustic close.",
  },
  {
    id: "cand-ps23-24",
    candidatePoolNumber: 24,
    title: "King of My Heart",
    artist: "John Mark & Sarah McMillan (Catalog Ref)",
    externalUrl:
      "https://www.youtube.com/results?search_query=King+of+My+Heart+worship",
    catalogSourcePlaceholder:
      "Catalog Placeholder: External Worship Index #pool-024",
    keySignature: "A",
    tempoLabel: "68 BPM",
    themeSummary:
      "Confession of God as King, fountain, shadow, and shelter across seasons.",
    matchedKeywordRoles: ["supporting_1", "supporting_2"],
    relevanceScoreLabel: "Pool #24 · Shelter & sufficiency",
    poolNotes:
      "Held in broader pool; chorus repetition works well as an optional bridge song.",
  },
  {
    id: "cand-ps23-31",
    candidatePoolNumber: 31,
    title: "내 구주 예수를 더욱 사랑 (More Love to Thee)",
    artist: "Korean Hymnal #314 (찬송가 314장)",
    externalUrl:
      "https://www.youtube.com/results?search_query=%EC%B0%AC%EC%86%A1%EA%B0%80+314%EC%9E%A5",
    catalogSourcePlaceholder:
      "Catalog Placeholder: Korean Hymnal Index #314",
    keySignature: "Ab",
    tempoLabel: "76 BPM",
    themeSummary:
      "Devotional prayer asking for deeper love and peace in Christ amid earthly cares.",
    matchedKeywordRoles: ["supporting_2"],
    relevanceScoreLabel: "Pool #31 · Devotional hymn",
    poolNotes:
      "Retained in pool as an alternative traditional closing hymn.",
  },
  {
    id: "cand-ps23-42",
    candidatePoolNumber: 42,
    title: "Way Maker",
    artist: "Sinach (Catalog Ref)",
    externalUrl:
      "https://www.youtube.com/results?search_query=Way+Maker+worship",
    catalogSourcePlaceholder:
      "Catalog Placeholder: External Worship Index #pool-042",
    keySignature: "E",
    tempoLabel: "68 BPM",
    themeSummary:
      "Focuses on God working in darkness and keeping His promises even when unseen.",
    matchedKeywordRoles: ["primary"],
    relevanceScoreLabel: "Pool #42 · Valley guidance",
    poolNotes:
      "Broader candidate pool item; less specific to shepherd terminology than Top 5.",
  },
  {
    id: "cand-ps23-57",
    candidatePoolNumber: 57,
    title: "은혜 (Grace)",
    artist: "Korean Praise Catalog Fixture",
    externalUrl:
      "https://www.youtube.com/results?search_query=%EC%9D%80%ED%98%9C+%EC%B0%AC%EC%96%91+%EC%86%90%EA%B2%BD%EB%AF%BC",
    catalogSourcePlaceholder:
      "Catalog Placeholder: Korean Worship Index #pool-057",
    keySignature: "G",
    tempoLabel: "66 BPM",
    themeSummary:
      "Gratitude that every breath and daily step rests entirely on God's grace.",
    matchedKeywordRoles: ["supporting_1"],
    relevanceScoreLabel: "Pool #57 · Daily provision",
    poolNotes:
      "Popular congregation piece kept in pool for seasonal or testimony services.",
  },
  {
    id: "cand-ps23-74",
    candidatePoolNumber: 74,
    title: "Be Thou My Vision",
    artist: "Traditional Irish Hymn",
    externalUrl: "https://hymnary.org/text/be_thou_my_vision_o_lord_of_my_heart",
    catalogSourcePlaceholder:
      "Catalog Placeholder: Hymnary Index #pool-074",
    keySignature: "Eb",
    tempoLabel: "86 BPM",
    themeSummary:
      "Prayer that God Himself be our wisdom, treasure, and guide above all else.",
    matchedKeywordRoles: ["primary", "supporting_1"],
    relevanceScoreLabel: "Pool #74 · Guidance & sufficiency",
    poolNotes:
      "Included in candidate pool as a strong liturgical opening alternative.",
  },
  {
    id: "cand-ps23-89",
    candidatePoolNumber: 89,
    title: "주 말씀 향하여 (Toward Your Word)",
    artist: "Korean Praise Catalog Fixture",
    externalUrl:
      "https://www.youtube.com/results?search_query=%EC%A3%BC+%EB%A7%90%EC%94%80+%ED%96%A5%ED%95%98%EC%97%AC",
    catalogSourcePlaceholder:
      "Catalog Placeholder: Korean Worship Index #pool-089",
    keySignature: "A",
    tempoLabel: "78 BPM",
    themeSummary:
      "Commitment to walk on the path illuminated by God's word.",
    matchedKeywordRoles: ["primary"],
    relevanceScoreLabel: "Pool #89 · Path of righteousness",
    poolNotes:
      "Ranked outside Top 5 due to broader Word-obedience focus rather than Psalm 23 shepherd imagery.",
  },
];

const JOHN_15_STUDY: OriginalLanguageStudy = {
  passageId: "john-15",
  providerLabel:
    "Local Fixture · AI-Assisted Greek Study Draft (Requires Qualified Human Review)",
  translationSource: "개역개정",
  lexicalReferencePlaceholder:
    "Lexical Ref Placeholder: BDAG / Thayer / Strong's NT Lexicon (Pending Server Connector)",
  researchSummary:
    "Fixture draft examining abiding union (μένω), fruit-bearing (καρπός), and pruning love (καθαίρω). Every lexical claim is a placeholder for qualified pastoral review.",
  overallReviewStatus: "pending_review",
  reviewedByRole: "Unreviewed",
  entries: [
    {
      id: "lex-jn15-meno",
      language: "greek",
      lemma: "μένω",
      transliteration: "meno",
      koreanGloss: "거하다 · 머무르다",
      englishGloss: "to remain, abide, dwell continuously",
      verseRef: "요한복음 15:4–5 (개역개정)",
      summary:
        "Repeated imperative ('거하라') stressing ongoing, dependent union with Christ rather than sporadic religious effort.",
      lexicalSourcePlaceholder:
        "Placeholder: Strong's G3306 / BDAG 'meno' — verify Johannine usage",
      suggestedKeywordCandidate: "Abiding Union (그리스도 안에 거함)",
      reviewStatus: "pending_review",
      reviewerNote: "Confirm sermon emphasis on present imperative.",
    },
    {
      id: "lex-jn15-kathairo",
      language: "greek",
      lemma: "καθαίρω",
      transliteration: "kathairo",
      koreanGloss: "깨끗하게 하다 · 가지치기하다",
      englishGloss: "to prune, cleanse",
      verseRef: "요한복음 15:2–3 (개역개정)",
      summary:
        "Wordplay between pruning a branch (καθαίρω) and cleansing through the word (καθαρός); discipline aims at deeper fruitfulness.",
      lexicalSourcePlaceholder:
        "Placeholder: Strong's G2508 / BDAG — confirm wordplay note in v. 3",
      suggestedKeywordCandidate: "Pruning & Renewal (말씀으로 깨끗케 하심)",
      reviewStatus: "pending_review",
      reviewerNote: "Awaiting pastoral note.",
    },
    {
      id: "lex-jn15-karpos",
      language: "greek",
      lemma: "καρπός",
      transliteration: "karpos",
      koreanGloss: "열매",
      englishGloss: "fruit, harvest, outcome of life in Christ",
      verseRef: "요한복음 15:5, 8 (개역개정)",
      summary:
        "Fruit is the natural overflow of connection to the Vine, bringing glory to the Father.",
      lexicalSourcePlaceholder: "Placeholder: Strong's G2590 / BDAG 'karpos'",
      suggestedKeywordCandidate: "Fruitful Witness (열매 맺는 삶)",
      reviewStatus: "pending_review",
      reviewerNote: "Align closing song with mission/witness theme.",
    },
  ],
};

const JOHN_15_RECOMMENDATIONS: RecommendedSong[] = [
  {
    id: "rec-jn15-p1",
    candidateId: "cand-jn15-01",
    keywordRole: "primary",
    rank: 1,
    title: "주 안에 있는 나에게 (The Trusting Heart to Jesus Clings)",
    artist: "Korean Hymnal #370 (찬송가 370장)",
    externalUrl:
      "https://www.youtube.com/results?search_query=%EC%B0%AC%EC%86%A1%EA%B0%80+370%EC%9E%A5+%EC%A3%BC+%EC%95%88%EC%97%90+%EC%9E%88%EB%8A%94+%EB%82%98%EC%97%90%EA%B2%8C",
    catalogSourcePlaceholder: "Catalog Placeholder: Korean Hymnal Index #370",
    keySignature: "F",
    tempoLabel: "84 BPM",
    themeSummary:
      "Classic confession of safety, joy, and peace found only in abiding in Christ.",
    relevanceExplanation:
      "Directly voices the Primary Keyword 'Abiding Union' in accessible Korean hymnal language.",
    reviewStatus: "approved",
  },
  {
    id: "rec-jn15-p2",
    candidateId: "cand-jn15-02",
    keywordRole: "primary",
    rank: 2,
    title: "Abide (For My Welding Heart)",
    artist: "Aaron Williams / Dwell Songs (Catalog Ref)",
    externalUrl: "https://www.youtube.com/results?search_query=Abide+worship",
    catalogSourcePlaceholder: "Catalog Placeholder: External Index #fixture-402",
    keySignature: "C",
    tempoLabel: "72 BPM",
    themeSummary:
      "Rooted in John 15:5 — apart from Christ we can do nothing; prayer to stay anchored in Him.",
    relevanceExplanation:
      "Explicitly mirrors John 15:4–5 language around dependence and abiding.",
    reviewStatus: "pending_review",
  },
  {
    id: "rec-jn15-p3",
    candidateId: "cand-jn15-03",
    keywordRole: "primary",
    rank: 3,
    title: "Jesus, Only Jesus",
    artist: "Passion / Matt Redman (Catalog Ref)",
    externalUrl:
      "https://www.youtube.com/results?search_query=Jesus+Only+Jesus+Passion",
    catalogSourcePlaceholder: "Catalog Placeholder: External Index #fixture-403",
    keySignature: "G",
    tempoLabel: "70 BPM",
    themeSummary:
      "Exalts Christ as the source and center of life, grace, and worship.",
    relevanceExplanation:
      "Focuses congregation on Christ the True Vine at the start of the set.",
    reviewStatus: "pending_review",
  },
  {
    id: "rec-jn15-p4",
    candidateId: "cand-jn15-04",
    keywordRole: "primary",
    rank: 4,
    title: "예수 열방의 소망 (Jesus, Hope of the Nations)",
    artist: "Korean Worship Catalog Fixture",
    externalUrl:
      "https://www.youtube.com/results?search_query=%EC%98%88%EC%88%98+%EC%97%B4%EB%B0%A9%EC%9D%98+%EC%86%8C%EB%A7%9D",
    catalogSourcePlaceholder: "Catalog Placeholder: Korean Index #fixture-404",
    keySignature: "E",
    tempoLabel: "76 BPM",
    themeSummary:
      "Call to remain anchored in Christ our living hope and light.",
    relevanceExplanation:
      "Connects union with Christ to congregational adoration.",
    reviewStatus: "pending_review",
  },
  {
    id: "rec-jn15-p5",
    candidateId: "cand-jn15-05",
    keywordRole: "primary",
    rank: 5,
    title: "In Christ Alone",
    artist: "Keith Getty & Stuart Townend (Catalog Ref)",
    externalUrl: "https://hymnary.org/text/in_christ_alone_my_hope_is_found",
    catalogSourcePlaceholder: "Catalog Placeholder: Hymnary Index #fixture-405",
    keySignature: "Eb",
    tempoLabel: "74 BPM",
    themeSummary:
      "Gospel cornerstone hymn grounding our standing and endurance solely in Christ.",
    relevanceExplanation:
      "Strong doctrinal summary of abiding union in life and death.",
    reviewStatus: "pending_review",
  },
  {
    id: "rec-jn15-s1-1",
    candidateId: "cand-jn15-06",
    keywordRole: "supporting_1",
    rank: 1,
    title: "Refiner's Fire (정결한 맘 주시옵소서)",
    artist: "Brian Doerksen / Korean Worship",
    externalUrl:
      "https://www.youtube.com/results?search_query=%EC%A0%95%EA%B2%B0%ED%95%9C+%EB%A7%98+%EC%A3%BC%EC%8B%9C%EC%98%B5%EC%86%8C%EC%84%9C",
    catalogSourcePlaceholder: "Catalog Placeholder: Bilingual Index #fixture-501",
    keySignature: "E",
    tempoLabel: "68 BPM",
    themeSummary:
      "Prayer asking God to purify the heart so that our lives bear authentic holiness.",
    relevanceExplanation:
      "Matches Supporting Keyword 1 ('Pruning & Renewal' — καθαίρω).",
    reviewStatus: "pending_review",
  },
  {
    id: "rec-jn15-s1-2",
    candidateId: "cand-jn15-07",
    keywordRole: "supporting_1",
    rank: 2,
    title: "Create in Me a Clean Heart (내 안에 정직한 영을)",
    artist: "Keith Green / Psalm 51 Setting",
    externalUrl:
      "https://www.youtube.com/results?search_query=%EB%82%B4+%EC%95%88%EC%97%90+%EC%A0%95%EC%A7%81%ED%95%9C+%EC%98%81%EC%9D%84",
    catalogSourcePlaceholder: "Catalog Placeholder: Scripture Song #fixture-502",
    keySignature: "G",
    tempoLabel: "64 BPM",
    themeSummary:
      "Short scripture prayer for inner cleansing and renewal of spirit.",
    relevanceExplanation:
      "Ideal gentle transition before the sermon or confession prayer.",
    reviewStatus: "pending_review",
  },
  {
    id: "rec-jn15-s1-3",
    candidateId: "cand-jn15-08",
    keywordRole: "supporting_1",
    rank: 3,
    title: "Change My Heart Oh God",
    artist: "Eddie Espinosa (Catalog Ref)",
    externalUrl:
      "https://www.youtube.com/results?search_query=Change+My+Heart+Oh+God",
    catalogSourcePlaceholder: "Catalog Placeholder: External Index #fixture-503",
    keySignature: "C",
    tempoLabel: "66 BPM",
    themeSummary:
      "Humble prayer to be shaped by the Potter's hand into a vessel of truth.",
    relevanceExplanation:
      "Expresses willingness to undergo the Father's pruning care.",
    reviewStatus: "pending_review",
  },
  {
    id: "rec-jn15-s1-4",
    candidateId: "cand-jn15-09",
    keywordRole: "supporting_1",
    rank: 4,
    title: "주님 말씀하시면 (If You Speak, Lord)",
    artist: "Korean Praise Catalog Fixture",
    externalUrl:
      "https://www.youtube.com/results?search_query=%EC%A3%BC%EB%8B%98+%EB%A7%90%EC%94%80%ED%95%98%EC%8B%9C%EB%A9%B4",
    catalogSourcePlaceholder: "Catalog Placeholder: Korean Index #fixture-504",
    keySignature: "G",
    tempoLabel: "70 BPM",
    themeSummary:
      "Commitment to follow and stop wherever the Lord directs through His word.",
    relevanceExplanation:
      "Connects John 15:3 ('cleansed by the word') to obedient surrender.",
    reviewStatus: "pending_review",
  },
  {
    id: "rec-jn15-s1-5",
    candidateId: "cand-jn15-10",
    keywordRole: "supporting_1",
    rank: 5,
    title: "Take My Life and Let It Be",
    artist: "Frances R. Havergal",
    externalUrl:
      "https://hymnary.org/text/take_my_life_and_let_it_be_consecrated",
    catalogSourcePlaceholder: "Catalog Placeholder: Hymnary Index #fixture-505",
    keySignature: "F",
    tempoLabel: "88 BPM",
    themeSummary:
      "Consecration hymn offering time, hands, voice, and heart to Christ.",
    relevanceExplanation:
      "Supports response to pruning with willing consecration.",
    reviewStatus: "pending_review",
  },
  {
    id: "rec-jn15-s2-1",
    candidateId: "cand-jn15-11",
    keywordRole: "supporting_2",
    rank: 1,
    title: "Build My Life",
    artist: "Pat Barrett / Housefires (Catalog Ref)",
    externalUrl:
      "https://www.youtube.com/results?search_query=Build+My+Life+worship",
    catalogSourcePlaceholder: "Catalog Placeholder: External Index #fixture-601",
    keySignature: "G",
    tempoLabel: "70 BPM",
    themeSummary:
      "Committing to build one's life on the unshakeable love of Christ and reflect His love.",
    relevanceExplanation:
      "Bridges John 15:8–12 love and fruit-bearing into modern congregational praise.",
    reviewStatus: "pending_review",
  },
  {
    id: "rec-jn15-s2-2",
    candidateId: "cand-jn15-12",
    keywordRole: "supporting_2",
    rank: 2,
    title: "예수 사랑하심은 / 사랑의 나눔 있는 곳에",
    artist: "Korean Worship Catalog Fixture",
    externalUrl:
      "https://www.youtube.com/results?search_query=%EC%82%AC%EB%9E%91%EC%9D%98+%EB%82%98%EB%88%94+%EC%9E%88%EB%8A%94+%EA%B3%B3%EC%97%90",
    catalogSourcePlaceholder: "Catalog Placeholder: Korean Index #fixture-602",
    keySignature: "D",
    tempoLabel: "74 BPM",
    themeSummary:
      "Celebrates Christlike love flowing into the community as visible fruit.",
    relevanceExplanation:
      "Emphasizes John 15:12 love as the hallmark fruit of abiding.",
    reviewStatus: "pending_review",
  },
  {
    id: "rec-jn15-s2-3",
    candidateId: "cand-jn15-13",
    keywordRole: "supporting_2",
    rank: 3,
    title: "파송의 노래 (Sending Song — 너의 가는 길에)",
    artist: "Korean Praise Catalog Fixture",
    externalUrl:
      "https://www.youtube.com/results?search_query=%ED%8C%8C%EC%86%A1%EC%9D%98+%EB%85%B8%EB%9E%98",
    catalogSourcePlaceholder: "Catalog Placeholder: Korean Index #fixture-603",
    keySignature: "F",
    tempoLabel: "76 BPM",
    themeSummary:
      "Blessing and commissioning the church to bear lasting fruit in daily vocations.",
    relevanceExplanation:
      "Natural closing benediction song for Supporting Keyword 2 ('Fruitful Witness').",
    reviewStatus: "pending_review",
  },
  {
    id: "rec-jn15-s2-4",
    candidateId: "cand-jn15-14",
    keywordRole: "supporting_2",
    rank: 4,
    title: "Yet Not I But Through Christ In Me",
    artist: "CityAlight (Catalog Ref)",
    externalUrl:
      "https://www.youtube.com/results?search_query=Yet+Not+I+But+Through+Christ+In+Me",
    catalogSourcePlaceholder: "Catalog Placeholder: External Index #fixture-604",
    keySignature: "C",
    tempoLabel: "76 BPM",
    themeSummary:
      "Confesses that every fruit, endurance, and hope is produced by Christ living within.",
    relevanceExplanation:
      "Reinforces John 15:5 ('apart from me you can do nothing') with joyful assurance.",
    reviewStatus: "pending_review",
  },
  {
    id: "rec-jn15-s2-5",
    candidateId: "cand-jn15-15",
    keywordRole: "supporting_2",
    rank: 5,
    title: "부르신 곳에서 (Where You Called Me)",
    artist: "Markers Worship (Catalog Ref)",
    externalUrl:
      "https://www.youtube.com/results?search_query=%EB%B6%80%EB%A5%B4%EC%8B%A0+%EA%B3%B3%EC%97%90%EC%84%9C",
    catalogSourcePlaceholder: "Catalog Placeholder: Korean Index #fixture-605",
    keySignature: "A",
    tempoLabel: "72 BPM",
    themeSummary:
      "Resolves to worship and bear witness right where God has planted each believer.",
    relevanceExplanation:
      "Connects fruitfulness in John 15:8 to weekday obedience.",
    reviewStatus: "pending_review",
  },
];

const JOHN_15_CANDIDATE_POOL: SongCandidate[] = [
  {
    id: "cand-jn15-18",
    candidatePoolNumber: 18,
    title: "O Praise the Name (Anástasis)",
    artist: "Hillsong Worship (Catalog Ref)",
    externalUrl:
      "https://www.youtube.com/results?search_query=O+Praise+the+Name",
    catalogSourcePlaceholder: "Catalog Placeholder: External Index #pool-018",
    keySignature: "C",
    tempoLabel: "72 BPM",
    themeSummary:
      "Resurrection anchor reminding the church why union with the living Christ is possible.",
    matchedKeywordRoles: ["primary"],
    relevanceScoreLabel: "Pool #18 · Gospel foundation",
    poolNotes: "Available in candidate pool as an opening adoration piece.",
  },
  {
    id: "cand-jn15-27",
    candidatePoolNumber: 27,
    title: "주의 말씀은 내 발에 등이요 (Your Word Is a Lamp)",
    artist: "Korean Praise Catalog Fixture",
    externalUrl:
      "https://www.youtube.com/results?search_query=%EC%A3%BC%EC%9D%98+%EB%A7%90%EC%94%80%EC%9D%80+%EB%82%B4+%EB%B0%9C%EC%97%90+%EB%93%B1%EC%9D%B4%EC%9A%94",
    catalogSourcePlaceholder: "Catalog Placeholder: Korean Index #pool-027",
    keySignature: "G",
    tempoLabel: "80 BPM",
    themeSummary:
      "Centers on the cleansing and guiding power of Scripture in daily walking.",
    matchedKeywordRoles: ["supporting_1"],
    relevanceScoreLabel: "Pool #27 · Word cleansing",
    poolNotes: "Kept in candidate pool for Scripture-reading lead-in.",
  },
];

export const INITIAL_PLANS: WorshipMessagePlan[] = [
  {
    id: "plan-psalm-23",
    presetLabel: "Psalm 23 · Shepherd's Guidance",
    updatedAtLabel: "Local Fixture · Unsaved Draft",
    activeRole: "Worship Leader",
    approvalStatus: "draft",
    passage: {
      id: "psalm-23",
      reference: "시편 23:1–6 (Psalm 23:1–6)",
      translation: "개역개정",
      translationReferenceNote:
        "Reference standard: Korean Revised Version (개역개정). Full Scripture text is not stored here; verify verses directly against 개역개정.",
      serviceTitle: "The Shepherd Who Restores Our Steps",
      serviceDateLabel: "Sunday Morning Worship (Draft)",
      targetCongregation: "Main Congregation & Youth",
      coreMessage:
        "Because the Lord actively shepherds His people, we do not walk in scarcity or fear—He restores our souls and guides us along right paths for His name's sake.",
      pastoralContext:
        "Congregation entering a demanding mid-quarter season; emphasize steady trust in God's leading rather than self-driven striving.",
    },
    study: PSALM_23_STUDY,
    keywords: {
      primary: {
        role: "primary",
        label: "Shepherd's Guidance",
        koreanLabel: "목자의 인도하심",
        rationale:
          "Rooted in רָעָה (ra'ah) & נָחָה (nachah): active, relational leadership through both green pastures and dark valleys.",
        linkedLexicalIds: ["lex-ps23-raah", "lex-ps23-shuv-nachah"],
      },
      supporting: [
        {
          role: "supporting_1",
          label: "Sufficiency & Provision",
          koreanLabel: "부족함 없는 공급",
          rationale:
            "Rooted in חָסֵר (chaser): settled confidence that God supplies every needed grace.",
          linkedLexicalIds: ["lex-ps23-chaser"],
        },
        {
          role: "supporting_2",
          label: "Soul Restoration & Peace",
          koreanLabel: "영혼의 소생과 쉼",
          rationale:
            "Rooted in שׁוּב (shuv): inner renewal beside still waters before returning to weekly faithfulness.",
          linkedLexicalIds: ["lex-ps23-shuv-nachah"],
        },
      ],
    },
    candidatePoolTargetCount: PLANNER_POLICY.candidatePoolTargetCount,
    candidatePool: PSALM_23_CANDIDATE_POOL,
    recommendations: PSALM_23_RECOMMENDATIONS,
    customSongs: [
      {
        id: "custom-ps23-01",
        title: "나의 가는 길 (God Will Make a Way)",
        artist: "Don Moen / Korean Congregation Arrangement",
        externalUrl:
          "https://www.youtube.com/results?search_query=%EB%82%98%EC%9D%98+%EA%B0%80%EB%8A%94+%EA%B8%B8+%EC%B0%AC%EC%96%91",
        catalogSourcePlaceholder: "Team-Added Custom Reference (Not Overwritten)",
        keySignature: "G",
        tempoLabel: "70 BPM",
        themeSummary:
          "Congregational favorite affirming that God opens a path in unseen places.",
        addedBy: "Min-jun Park",
        addedByRole: "Praise Team",
        note: "Requested by acoustic team to bridge directly from Psalm 23:3 into the sermon prayer; works smoothly in G.",
        flowPlacement: "Pre-Sermon Bridge",
        createdAtLabel: "Added in Draft",
      },
    ],
    selectedSet: [
      {
        id: "set-1",
        sourceType: "recommended",
        songId: "rec-ps23-p1",
        title: "The Lord's My Shepherd (Crimond / Townend)",
        artist: "Stuart Townend / Traditional Hymn",
        externalUrl:
          "https://hymnary.org/text/the_lords_my_shepherd_ill_not_want",
        keywordRole: "primary",
        serviceSlotLabel: "1 · Call to Worship",
        transitionNote: "Open with Psalm 23:1–3 reading in 개역개정.",
      },
      {
        id: "set-2",
        sourceType: "recommended",
        songId: "rec-ps23-s1-2",
        title: "내 영혼이 은총 입어 (Since Christ My Soul from Sin Set Free)",
        artist: "Korean Hymnal #438 (찬송가 438장)",
        externalUrl:
          "https://www.youtube.com/results?search_query=%EC%B0%AC%EC%86%A1%EA%B0%80+438%EC%9E%A5+%EB%82%B4+%EC%98%81%ED%98%BC%EC%9D%B4+%EC%9D%80%EC%B4%9D+%EC%9E%85%EC%96%B4",
        keywordRole: "supporting_1",
        serviceSlotLabel: "2 · Praise & Thanksgiving",
        transitionNote: "Highlight covenant sufficiency before pastoral prayer.",
      },
      {
        id: "set-3",
        sourceType: "custom",
        songId: "custom-ps23-01",
        title: "나의 가는 길 (God Will Make a Way)",
        artist: "Don Moen / Korean Congregation Arrangement",
        externalUrl:
          "https://www.youtube.com/results?search_query=%EB%82%98%EC%9D%98+%EA%B0%80%EB%8A%94+%EA%B8%B8+%EC%B0%AC%EC%96%91",
        serviceSlotLabel: "3 · Pre-Sermon Bridge (Custom)",
        transitionNote: "Team-added song in key of G leading into message.",
      },
      {
        id: "set-4",
        sourceType: "recommended",
        songId: "rec-ps23-s2-1",
        title: "Still (주 품에 품으소서)",
        artist: "Hillsong Worship / Korean Praise",
        externalUrl:
          "https://www.youtube.com/results?search_query=%EC%A3%BC+%ED%92%88%EC%97%90+%ED%92%88%EC%9C%BC%EC%86%8C%EC%84%9C+Still",
        keywordRole: "supporting_2",
        serviceSlotLabel: "4 · Post-Message Response",
        transitionNote: "Invite quiet reflection and prayer of soul restoration.",
      },
    ],
    relatedVerses: [
      {
        id: "rv-1",
        reference: "요한복음 10:11 (개역개정)",
        translation: "개역개정",
        connectionNote:
          "Jesus identifies Himself as the Good Shepherd who lays down His life for the sheep.",
      },
      {
        id: "rv-2",
        reference: "이사야 40:11 (개역개정)",
        translation: "개역개정",
        connectionNote:
          "Shepherd tenderness toward the weary and young in the flock.",
      },
      {
        id: "rv-3",
        reference: "빌립보서 4:19 (개역개정)",
        translation: "개역개정",
        connectionNote:
          "Connects 'I shall not lack' to God's faithful provision in Christ.",
      },
    ],
    remarks: {
      openingRemark:
        "Welcome the congregation and read 시편 23:1–3 (개역개정) calmly before the first chord, naming that rest begins with who leads us.",
      transitionScript:
        "Between Praise & Pre-Sermon Bridge: remind the church that God's sufficiency is not the absence of valleys, but His unfailing presence inside them.",
      closingPrayerCue:
        "Hold an acoustic pad in C during 'Still (주 품에 품으소서)' while leadership leads a brief prayer for peace over the coming week.",
      teamLogisticsNote:
        "Confirm capo / key transition from G (Custom Bridge) to C (Response) with piano and bass before Thursday rehearsal.",
    },
  },
  {
    id: "plan-john-15",
    presetLabel: "John 15 · Abiding in the True Vine",
    updatedAtLabel: "Local Fixture · Unsaved Draft",
    activeRole: "Worship Leader",
    approvalStatus: "draft",
    passage: {
      id: "john-15",
      reference: "요한복음 15:1–8 (John 15:1–8)",
      translation: "개역개정",
      translationReferenceNote:
        "Reference standard: Korean Revised Version (개역개정). Verify exact wording directly in 개역개정.",
      serviceTitle: "Life and Fruit Only in the Vine",
      serviceDateLabel: "Next Sunday Draft",
      targetCongregation: "All Generations",
      coreMessage:
        "True spiritual vitality cannot be manufactured apart from Christ; abiding in His word and love yields lasting fruit to the Father's glory.",
      pastoralContext:
        "Small-group launch week; encourage relational abiding over activity burnout.",
    },
    study: JOHN_15_STUDY,
    keywords: {
      primary: {
        role: "primary",
        label: "Abiding Union",
        koreanLabel: "그리스도 안에 거함",
        rationale:
          "Grounded in μένω (meno): continuous, dependent indwelling with Christ the True Vine.",
        linkedLexicalIds: ["lex-jn15-meno"],
      },
      supporting: [
        {
          role: "supporting_1",
          label: "Pruning & Renewal",
          koreanLabel: "말씀으로 깨끗케 하심",
          rationale:
            "Grounded in καθαίρω (kathairo): gentle, purposeful pruning through the word.",
          linkedLexicalIds: ["lex-jn15-kathairo"],
        },
        {
          role: "supporting_2",
          label: "Fruitful Witness",
          koreanLabel: "열매 맺는 삶",
          rationale:
            "Grounded in καρπός (karpos): love and witness flowing naturally from union.",
          linkedLexicalIds: ["lex-jn15-karpos"],
        },
      ],
    },
    candidatePoolTargetCount: PLANNER_POLICY.candidatePoolTargetCount,
    candidatePool: JOHN_15_CANDIDATE_POOL,
    recommendations: JOHN_15_RECOMMENDATIONS,
    customSongs: [],
    selectedSet: [
      {
        id: "set-jn-1",
        sourceType: "recommended",
        songId: "rec-jn15-p1",
        title: "주 안에 있는 나에게 (The Trusting Heart to Jesus Clings)",
        artist: "Korean Hymnal #370 (찬송가 370장)",
        externalUrl:
          "https://www.youtube.com/results?search_query=%EC%B0%AC%EC%86%A1%EA%B0%80+370%EC%9E%A5+%EC%A3%BC+%EC%95%88%EC%97%90+%EC%9E%88%EB%8A%94+%EB%82%98%EC%97%90%EA%B2%8C",
        keywordRole: "primary",
        serviceSlotLabel: "1 · Call to Worship",
        transitionNote: "Read 요한복음 15:4–5 (개역개정) before verse 1.",
      },
      {
        id: "set-jn-2",
        sourceType: "recommended",
        songId: "rec-jn15-s1-1",
        title: "Refiner's Fire (정결한 맘 주시옵소서)",
        artist: "Brian Doerksen / Korean Worship",
        externalUrl:
          "https://www.youtube.com/results?search_query=%EC%A0%95%EA%B2%B0%ED%95%9C+%EB%A7%98+%EC%A3%BC%EC%8B%9C%EC%98%B5%EC%86%8C%EC%84%9C",
        keywordRole: "supporting_1",
        serviceSlotLabel: "2 · Confession & Cleansing",
        transitionNote: "Connect pruning to humble prayer of renewal.",
      },
    ],
    relatedVerses: [
      {
        id: "rv-jn-1",
        reference: "갈라디아서 5:22–23 (개역개정)",
        translation: "개역개정",
        connectionNote:
          "Connects fruit of the Spirit to abiding rather than self-effort.",
      },
      {
        id: "rv-jn-2",
        reference: "시편 1:1–3 (개역개정)",
        translation: "개역개정",
        connectionNote:
          "Tree planted by streams of water bearing fruit in season.",
      },
    ],
    remarks: {
      openingRemark:
        "Invite the church to lay down performance and rest in Christ the Vine.",
      transitionScript:
        "Remind the congregation that God prunes branches not to reject them, but to cultivate deeper life.",
      closingPrayerCue:
        "Lead a commissioning prayer for small groups launching this week.",
      teamLogisticsNote:
        "Check bilingual slide timing for 찬송가 370장 and Refiner's Fire.",
    },
  },
];

export const localFixtureResearchProvider = createLocalResearchProvider({
  "psalm-23": PSALM_23_STUDY,
  "john-15": JOHN_15_STUDY,
});

export const localFixtureSongProvider = createLocalSongDiscoveryProvider(
  {
    "psalm-23": {
      catalogSourcePlaceholder:
        "Catalog Placeholder: Local Fixture Song Metadata Index (Up to 100 Candidates Target)",
      candidatePoolTargetCount: PLANNER_POLICY.candidatePoolTargetCount,
      candidatePool: PSALM_23_CANDIDATE_POOL,
      recommendations: PSALM_23_RECOMMENDATIONS,
    },
    "john-15": {
      catalogSourcePlaceholder:
        "Catalog Placeholder: Local Fixture Song Metadata Index (Up to 100 Candidates Target)",
      candidatePoolTargetCount: PLANNER_POLICY.candidatePoolTargetCount,
      candidatePool: JOHN_15_CANDIDATE_POOL,
      recommendations: JOHN_15_RECOMMENDATIONS,
    },
  },
  {
    passageIdByReference: {
      "시편 23:1–6 (Psalm 23:1–6)": "psalm-23",
      "시편 23:1–6": "psalm-23",
      "시편 23편": "psalm-23",
      "Psalm 23:1–6": "psalm-23",
      "Psalm 23": "psalm-23",
      "요한복음 15:1–8 (John 15:1–8)": "john-15",
      "요한복음 15:1–8": "john-15",
      "요한복음 15장": "john-15",
      "John 15:1–8": "john-15",
      "John 15": "john-15",
    },
  }
);
