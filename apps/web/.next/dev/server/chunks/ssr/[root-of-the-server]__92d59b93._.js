module.exports = [
"[externals]/next/dist/compiled/next-server/app-page-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/app-page-turbo.runtime.dev.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/action-async-storage.external.js [external] (next/dist/server/app-render/action-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/server/app-render/action-async-storage.external.js", () => require("next/dist/server/app-render/action-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/work-unit-async-storage.external.js [external] (next/dist/server/app-render/work-unit-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/server/app-render/work-unit-async-storage.external.js", () => require("next/dist/server/app-render/work-unit-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/work-async-storage.external.js [external] (next/dist/server/app-render/work-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/server/app-render/work-async-storage.external.js", () => require("next/dist/server/app-render/work-async-storage.external.js"));

module.exports = mod;
}),
"[project]/apps/web/lib/experienceSignals.ts [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "computeTopicPerformance",
    ()=>computeTopicPerformance,
    "getRecentWordClicks",
    ()=>getRecentWordClicks,
    "getTopVocabularyGaps",
    ()=>getTopVocabularyGaps,
    "rankTopicsByExperience",
    ()=>rankTopicsByExperience
]);
function computeTopicPerformance(lessons = [], feedback = []) {
    if (lessons.length === 0 || feedback.length === 0) {
        return {};
    }
    const lessonById = new Map(lessons.map((lesson)=>[
            lesson.id,
            lesson
        ]));
    const sortedFeedback = [
        ...feedback
    ].sort((a, b)=>new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
    const stats = {};
    sortedFeedback.forEach((event, index)=>{
        const lesson = lessonById.get(event.lessonId);
        if (!lesson || !lesson.topic) {
            return;
        }
        const topicKey = lesson.topic;
        const recencyWeight = sortedFeedback.length > 0 ? (index + 1) / sortedFeedback.length : 1;
        if (!stats[topicKey]) {
            stats[topicKey] = {
                topic: topicKey,
                loves: 0,
                dislikes: 0,
                total: 0,
                successRate: 0,
                recencyScore: 0,
                lastFeedbackTimestamp: null
            };
        }
        const topicStats = stats[topicKey];
        topicStats.total += 1;
        if (event.reaction === 'love') {
            topicStats.loves += 1;
            topicStats.recencyScore += recencyWeight;
        } else if (event.reaction === 'dislike') {
            topicStats.dislikes += 1;
            topicStats.recencyScore -= recencyWeight;
        }
        topicStats.lastFeedbackTimestamp = event.timestamp;
    });
    Object.values(stats).forEach((topicStats)=>{
        topicStats.successRate = topicStats.total > 0 ? topicStats.loves / topicStats.total : 0;
        // Normalize recency score to -1..1
        const normalizedRecency = topicStats.total > 0 ? topicStats.recencyScore / topicStats.total : 0;
        topicStats.recencyScore = Math.max(-1, Math.min(1, normalizedRecency));
    });
    return stats;
}
function rankTopicsByExperience(options) {
    const { interests = [], preferences, topicPerformance = {}, explorationBias = 0.2 } = options;
    const liked = new Set(preferences?.likedTopics ?? []);
    const disliked = new Set(preferences?.dislikedTopics ?? []);
    const topicCandidates = new Set([
        ...interests,
        ...preferences?.likedTopics ?? [],
        ...preferences?.dislikedTopics ?? [],
        ...Object.keys(topicPerformance)
    ]);
    const ranked = Array.from(topicCandidates).map((topic)=>{
        const perf = topicPerformance[topic];
        let score = 0.5;
        if (interests.includes(topic)) score += 0.15;
        if (liked.has(topic)) score += 0.2;
        if (disliked.has(topic)) score -= 0.35;
        if (perf) {
            score += (perf.successRate - 0.5) * 0.6;
            score += perf.recencyScore * 0.25;
        }
        const trials = perf?.total ?? 0;
        if (trials === 0 && (interests.includes(topic) || liked.has(topic))) {
            score += explorationBias;
        }
        return {
            topic,
            score: Math.max(0, Math.min(1.2, score)),
            trials
        };
    });
    ranked.sort((a, b)=>{
        if (b.score === a.score) {
            return (b.trials ?? 0) - (a.trials ?? 0);
        }
        return b.score - a.score;
    });
    return ranked.map((entry)=>entry.topic);
}
function getTopVocabularyGaps(gaps = {}, limit = 5) {
    return Object.values(gaps).sort((a, b)=>{
        if (b.needsReview !== a.needsReview) {
            return Number(b.needsReview) - Number(a.needsReview);
        }
        if (b.clickCount !== a.clickCount) {
            return b.clickCount - a.clickCount;
        }
        return new Date(b.lastSeen).getTime() - new Date(a.lastSeen).getTime();
    }).slice(0, limit);
}
function getRecentWordClicks(wordClicks = [], limit = 5) {
    return [
        ...wordClicks
    ].sort((a, b)=>new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()).slice(0, limit);
}
}),
"[project]/apps/web/lib/articleRecommendation.ts [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "calculateExplorationBonus",
    ()=>calculateExplorationBonus,
    "getTopFeatures",
    ()=>getTopFeatures,
    "scoreArticle",
    ()=>scoreArticle,
    "selectOptimalFeatures",
    ()=>selectOptimalFeatures,
    "thompsonSample",
    ()=>thompsonSample,
    "updateArticlePreferences",
    ()=>updateArticlePreferences
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$experienceSignals$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/lib/experienceSignals.ts [app-ssr] (ecmascript)");
;
function thompsonSample(preference) {
    // Beta distribution parameters (Bayesian approach)
    const alpha = preference.successCount + 1; // Prior: start at 1
    const beta = preference.failureCount + 1;
    // Sample from Beta(alpha, beta) using simplified approximation
    // In production, would use proper Beta sampling
    const mean = alpha / (alpha + beta);
    const variance = alpha * beta / ((alpha + beta) ** 2 * (alpha + beta + 1));
    const stdDev = Math.sqrt(variance);
    // Add random exploration bonus
    const sample = mean + (Math.random() - 0.5) * stdDev * 2;
    return Math.max(0, Math.min(1, sample));
}
function calculateExplorationBonus(preference, totalArticles) {
    const totalTrials = preference.successCount + preference.failureCount;
    if (totalTrials === 0) return 1.0; // Maximal exploration for untried features
    // UCB formula: sqrt(2 * ln(total) / trials)
    const bonus = Math.sqrt(2 * Math.log(totalArticles + 1) / totalTrials);
    return Math.min(bonus, 1.0);
}
function scoreArticle(article, articlePreferences, totalArticles, explorationRate = 0.1) {
    if (!article.features) return 0.5; // Neutral score if no features
    const features = article.features;
    const featureKeys = [
        `length:${features.length}`,
        `tone:${features.tone}`,
        `style:${features.style}`,
        `topic:${article.topic}`,
        `difficulty:${article.difficulty}`
    ];
    let totalScore = 0;
    let featureCount = 0;
    for (const featureKey of featureKeys){
        const preference = articlePreferences[featureKey] || {
            feature: featureKey,
            successCount: 0,
            failureCount: 0,
            explorationBonus: 1.0
        };
        // Thompson Sampling score for this feature
        const sampledScore = thompsonSample(preference);
        // Add exploration bonus
        const explorationBonus = calculateExplorationBonus(preference, totalArticles);
        // Weighted combination
        const featureScore = sampledScore * (1 - explorationRate) + explorationBonus * explorationRate;
        totalScore += featureScore;
        featureCount++;
    }
    return featureCount > 0 ? totalScore / featureCount : 0.5;
}
function updateArticlePreferences(article, liked, currentPreferences) {
    if (!article.features) return currentPreferences;
    const features = article.features;
    const featureKeys = [
        `length:${features.length}`,
        `tone:${features.tone}`,
        `style:${features.style}`,
        `topic:${article.topic}`,
        `difficulty:${article.difficulty}`
    ];
    const updated = {
        ...currentPreferences
    };
    for (const featureKey of featureKeys){
        if (!updated[featureKey]) {
            updated[featureKey] = {
                feature: featureKey,
                successCount: 0,
                failureCount: 0,
                explorationBonus: 1.0
            };
        }
        // Update counts based on feedback
        if (liked) {
            updated[featureKey].successCount++;
        } else {
            updated[featureKey].failureCount++;
        }
    }
    return updated;
}
function selectOptimalFeatures(articlePreferences, userProfile, learningPreferences, topicPerformance, totalArticles, explorationRate = 0.1) {
    const lengthOptions = [
        'short',
        'medium',
        'long'
    ];
    const toneOptions = [
        'casual',
        'formal',
        'humorous'
    ];
    const styleOptions = [
        'news',
        'opinion',
        'tutorial',
        'story'
    ];
    const lengthPriority = learningPreferences?.preferredContentLength ? {
        [`length:${learningPreferences.preferredContentLength}`]: 0.12
    } : undefined;
    // Score each option using Thompson Sampling
    const bestLength = selectBest(lengthOptions.map((l)=>`length:${l}`), articlePreferences, totalArticles, lengthPriority);
    const bestTone = selectBest(toneOptions.map((t)=>`tone:${t}`), articlePreferences, totalArticles);
    const bestStyle = selectBest(styleOptions.map((s)=>`style:${s}`), articlePreferences, totalArticles);
    const rankedTopics = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$experienceSignals$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["rankTopicsByExperience"])({
        interests: userProfile.interests,
        preferences: learningPreferences,
        topicPerformance
    });
    const topicCandidates = rankedTopics.length > 0 ? rankedTopics : [
        ...userProfile.interests
    ];
    const topicScores = topicCandidates.map((topic)=>{
        let score = scoreFeature(`topic:${topic}`, articlePreferences, totalArticles);
        const perf = topicPerformance?.[topic];
        if (perf) {
            score = score * (1 - explorationRate) + perf.successRate * explorationRate;
            score += perf.recencyScore * 0.1;
        }
        if (learningPreferences?.likedTopics?.includes(topic)) {
            score += 0.08;
        }
        if (learningPreferences?.dislikedTopics?.includes(topic)) {
            score *= 0.4;
        }
        return {
            topic,
            score
        };
    });
    topicScores.sort((a, b)=>b.score - a.score);
    const bestTopic = topicScores[0]?.topic || learningPreferences?.likedTopics?.[0] || userProfile.interests[0];
    return {
        length: bestLength?.split(':')[1],
        tone: bestTone?.split(':')[1],
        style: bestStyle?.split(':')[1],
        topic: bestTopic
    };
}
function selectBest(options, preferences, totalArticles, priorityBoosts) {
    const scored = options.map((option)=>({
            option,
            score: scoreFeature(option, preferences, totalArticles) + (priorityBoosts?.[option] ?? 0)
        }));
    scored.sort((a, b)=>b.score - a.score);
    return scored[0].option;
}
function scoreFeature(featureKey, preferences, totalArticles) {
    const preference = preferences[featureKey] || {
        feature: featureKey,
        successCount: 0,
        failureCount: 0,
        explorationBonus: 1.0
    };
    const sampledScore = thompsonSample(preference);
    const explorationBonus = calculateExplorationBonus(preference, totalArticles);
    // Favor exploration for untried features
    return sampledScore * 0.7 + explorationBonus * 0.3;
}
function getTopFeatures(preferences, topN = 5) {
    const features = Object.values(preferences).map((pref)=>({
            feature: pref.feature,
            successRate: pref.successCount / Math.max(1, pref.successCount + pref.failureCount),
            trials: pref.successCount + pref.failureCount
        })).filter((f)=>f.trials > 0).sort((a, b)=>b.successRate - a.successRate).slice(0, topN);
    return features;
}
}),
"[project]/apps/web/lib/store.ts [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "useLearningStore",
    ()=>useLearningStore
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zustand$2f$esm$2f$react$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/zustand/esm/react.mjs [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zustand$2f$esm$2f$middleware$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/zustand/esm/middleware.mjs [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$articleRecommendation$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/lib/articleRecommendation.ts [app-ssr] (ecmascript)");
;
;
;
const initialState = {
    profile: null,
    preferences: {
        likedTopics: [],
        dislikedTopics: [],
        strugglingWith: [],
        masteringQuickly: [],
        preferredContentLength: 'short'
    },
    lessons: [],
    feedback: [],
    currentLesson: null,
    streak: 0,
    flashcards: [],
    vocabLists: [],
    aiInsights: [],
    teachingStrategy: {
        contentMix: {
            vocab: 0.25,
            articles: 0.25,
            flashcards: 0.25,
            simple: 0.25
        },
        difficultyTrend: 'stable',
        focusTopics: [],
        avoidTopics: [],
        lastUpdated: new Date()
    },
    articlePreferences: {},
    wordClicks: [],
    vocabularyGaps: {}
};
const useLearningStore = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zustand$2f$esm$2f$react$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["create"])()((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zustand$2f$esm$2f$middleware$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["persist"])((set)=>({
        ...initialState,
        setProfile: (profile)=>set({
                profile
            }),
        addLesson: (lesson)=>set((state)=>({
                    lessons: [
                        ...state.lessons,
                        lesson
                    ]
                })),
        setCurrentLesson: (lesson)=>set({
                currentLesson: lesson
            }),
        addFeedback: (feedback)=>set((state)=>{
                const newFeedback = [
                    ...state.feedback,
                    feedback
                ];
                // Update preferences based on feedback
                const lesson = state.lessons.find((l)=>l.id === feedback.lessonId);
                if (!lesson) return {
                    feedback: newFeedback
                };
                const updatedPreferences = {
                    ...state.preferences
                };
                if (feedback.reaction === 'love') {
                    if (!updatedPreferences.likedTopics.includes(lesson.topic)) {
                        updatedPreferences.likedTopics.push(lesson.topic);
                    }
                    // Remove from disliked if it was there
                    updatedPreferences.dislikedTopics = updatedPreferences.dislikedTopics.filter((t)=>t !== lesson.topic);
                } else {
                    if (!updatedPreferences.dislikedTopics.includes(lesson.topic)) {
                        updatedPreferences.dislikedTopics.push(lesson.topic);
                    }
                    // Remove from liked if it was there
                    updatedPreferences.likedTopics = updatedPreferences.likedTopics.filter((t)=>t !== lesson.topic);
                }
                return {
                    feedback: newFeedback,
                    preferences: updatedPreferences
                };
            }),
        updatePreferences: (preferences)=>set((state)=>({
                    preferences: {
                        ...state.preferences,
                        ...preferences
                    }
                })),
        addFlashcard: (flashcard)=>set((state)=>({
                    flashcards: [
                        ...state.flashcards,
                        flashcard
                    ]
                })),
        updateFlashcard: (id, updates)=>set((state)=>({
                    flashcards: state.flashcards.map((card)=>card.id === id ? {
                            ...card,
                            ...updates
                        } : card)
                })),
        getDueFlashcards: ()=>{
            const now = new Date();
            return useLearningStore.getState().flashcards.filter((card)=>new Date(card.nextReview) <= now);
        },
        addVocabList: (vocabList)=>set((state)=>({
                    vocabLists: [
                        ...state.vocabLists,
                        vocabList
                    ]
                })),
        addAIInsight: (insight)=>set((state)=>({
                    aiInsights: [
                        ...state.aiInsights,
                        insight
                    ]
                })),
        updateTeachingStrategy: (strategy)=>set((state)=>({
                    teachingStrategy: {
                        ...state.teachingStrategy,
                        ...strategy,
                        lastUpdated: new Date()
                    }
                })),
        getEngagementRate: ()=>{
            const state = useLearningStore.getState();
            if (state.feedback.length === 0) return 0;
            const loved = state.feedback.filter((f)=>f.reaction === 'love').length;
            return Math.round(loved / state.feedback.length * 100);
        },
        getRecentPerformance: ()=>{
            const state = useLearningStore.getState();
            const recent = state.feedback.slice(-10);
            const loved = recent.filter((f)=>f.reaction === 'love').length;
            return {
                loved,
                total: recent.length
            };
        },
        updateArticlePreference: (article, liked)=>set((state)=>({
                    articlePreferences: (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$articleRecommendation$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["updateArticlePreferences"])(article, liked, state.articlePreferences)
                })),
        trackWordClick: (spanish, english, lessonId, context)=>set((state)=>{
                const normalizedWord = spanish.toLowerCase().trim();
                // Add to word clicks
                const wordClick = {
                    spanish,
                    english,
                    timestamp: new Date(),
                    lessonId,
                    context
                };
                // Update vocabulary gaps
                const existingGap = state.vocabularyGaps[normalizedWord];
                const updatedGaps = {
                    ...state.vocabularyGaps
                };
                if (existingGap) {
                    updatedGaps[normalizedWord] = {
                        ...existingGap,
                        clickCount: existingGap.clickCount + 1,
                        lastSeen: new Date(),
                        contexts: context && !existingGap.contexts.includes(context) ? [
                            ...existingGap.contexts,
                            context
                        ].slice(-3) // Keep last 3 contexts
                         : existingGap.contexts,
                        needsReview: true
                    };
                } else {
                    updatedGaps[normalizedWord] = {
                        spanish,
                        english,
                        clickCount: 1,
                        lastSeen: new Date(),
                        contexts: context ? [
                            context
                        ] : [],
                        needsReview: true
                    };
                }
                return {
                    wordClicks: [
                        ...state.wordClicks,
                        wordClick
                    ],
                    vocabularyGaps: updatedGaps
                };
            }),
        markWordAsKnown: (spanish)=>set((state)=>{
                const normalizedWord = spanish.toLowerCase().trim();
                const updatedGaps = {
                    ...state.vocabularyGaps
                };
                if (updatedGaps[normalizedWord]) {
                    // Don't delete, just mark as no longer needing review
                    updatedGaps[normalizedWord] = {
                        ...updatedGaps[normalizedWord],
                        needsReview: false
                    };
                }
                return {
                    vocabularyGaps: updatedGaps
                };
            }),
        isWordKnown: (spanish)=>{
            const normalizedWord = spanish.toLowerCase().trim();
            const gap = useLearningStore.getState().vocabularyGaps[normalizedWord];
            return gap ? !gap.needsReview : false;
        },
        getVocabularyGaps: ()=>{
            const state = useLearningStore.getState();
            return Object.values(state.vocabularyGaps).filter((gap)=>gap.needsReview).sort((a, b)=>b.clickCount - a.clickCount); // Most clicked first
        },
        reset: ()=>set(initialState)
    }), {
    name: 'spanish-learning-storage'
}));
}),
"[project]/apps/web/app/page.tsx [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>Home
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/navigation.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$store$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/lib/store.ts [app-ssr] (ecmascript)");
'use client';
;
;
;
;
function Home() {
    const router = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useRouter"])();
    const profile = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$store$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useLearningStore"])((state)=>state.profile);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        if (profile) {
            router.push('/learn');
        } else {
            router.push('/onboarding');
        }
    }, [
        profile,
        router
    ]);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "min-h-screen bg-gradient-to-br from-orange-50 via-yellow-50 to-pink-50 flex items-center justify-center",
        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            className: "text-center",
            children: [
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "inline-block animate-spin rounded-full h-12 w-12 border-4 border-orange-500 border-t-transparent"
                }, void 0, false, {
                    fileName: "[project]/apps/web/app/page.tsx",
                    lineNumber: 22,
                    columnNumber: 9
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                    className: "mt-4 text-zinc-600",
                    children: "Loading..."
                }, void 0, false, {
                    fileName: "[project]/apps/web/app/page.tsx",
                    lineNumber: 23,
                    columnNumber: 9
                }, this)
            ]
        }, void 0, true, {
            fileName: "[project]/apps/web/app/page.tsx",
            lineNumber: 21,
            columnNumber: 7
        }, this)
    }, void 0, false, {
        fileName: "[project]/apps/web/app/page.tsx",
        lineNumber: 20,
        columnNumber: 5
    }, this);
}
}),
];

//# sourceMappingURL=%5Broot-of-the-server%5D__92d59b93._.js.map