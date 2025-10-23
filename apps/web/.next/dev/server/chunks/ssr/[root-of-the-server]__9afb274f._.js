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
"[project]/apps/web/app/onboarding/page.tsx [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>OnboardingPage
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
const commonInterests = [
    'dogs',
    'cats',
    'cooking',
    'travel',
    'music',
    'sports',
    'tech',
    'crypto',
    'art',
    'design',
    'gaming',
    'fitness',
    'nature',
    'photography',
    'movies',
    'books',
    'fashion',
    'food'
];
const interestEmoji = {
    dogs: '🐶',
    cats: '🐱',
    cooking: '🍳',
    travel: '✈️',
    music: '🎵',
    sports: '🏅',
    tech: '💻',
    crypto: '🪙',
    art: '🎨',
    design: '🧩',
    gaming: '🎮',
    fitness: '💪',
    nature: '🌿',
    photography: '📸',
    movies: '🎬',
    books: '📚',
    fashion: '👗',
    food: '🍽️'
};
const formatInterest = (label)=>{
    if (!label) return label;
    return label.charAt(0).toUpperCase() + label.slice(1);
};
function OnboardingPage() {
    const router = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useRouter"])();
    const setProfile = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$store$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useLearningStore"])((state)=>state.setProfile);
    const [step, setStep] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(1);
    const [name, setName] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('');
    const [selectedInterests, setSelectedInterests] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])([]);
    const [customInterest, setCustomInterest] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('');
    const totalSteps = 2;
    const stepProgress = Math.round(step / totalSteps * 100);
    const toggleInterest = (interest)=>{
        setSelectedInterests((prev)=>prev.includes(interest) ? prev.filter((i)=>i !== interest) : [
                ...prev,
                interest
            ]);
    };
    const addCustomInterest = ()=>{
        if (customInterest.trim() && !selectedInterests.includes(customInterest.trim())) {
            setSelectedInterests([
                ...selectedInterests,
                customInterest.trim()
            ]);
            setCustomInterest('');
        }
    };
    const handleComplete = ()=>{
        setProfile({
            name,
            interests: selectedInterests,
            nativeLanguage: 'English'
        });
        router.push('/learn');
    };
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "relative flex min-h-screen flex-col px-5 pb-14 pt-10",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "mx-auto flex w-full max-w-5xl items-center justify-between",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "flex items-center gap-3",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-500 via-pink-500 to-purple-500 text-2xl text-white shadow-lg",
                                children: "¡Hola!"
                            }, void 0, false, {
                                fileName: "[project]/apps/web/app/onboarding/page.tsx",
                                lineNumber: 79,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                        className: "text-xs font-semibold uppercase tracking-[0.3em] text-orange-500 dark:text-orange-300",
                                        children: "Spanish that learns you"
                                    }, void 0, false, {
                                        fileName: "[project]/apps/web/app/onboarding/page.tsx",
                                        lineNumber: 83,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h1", {
                                        className: "text-xl font-semibold text-zinc-800 dark:text-white",
                                        children: "Let’s design your personal Spanish universe"
                                    }, void 0, false, {
                                        fileName: "[project]/apps/web/app/onboarding/page.tsx",
                                        lineNumber: 86,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/apps/web/app/onboarding/page.tsx",
                                lineNumber: 82,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/apps/web/app/onboarding/page.tsx",
                        lineNumber: 78,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "hidden md:flex items-center gap-3 text-sm text-zinc-600 dark:text-zinc-400",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                className: "inline-flex h-2 w-2 rounded-full bg-emerald-400"
                            }, void 0, false, {
                                fileName: "[project]/apps/web/app/onboarding/page.tsx",
                                lineNumber: 92,
                                columnNumber: 11
                            }, this),
                            "Adaptive AI ready to listen"
                        ]
                    }, void 0, true, {
                        fileName: "[project]/apps/web/app/onboarding/page.tsx",
                        lineNumber: 91,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/apps/web/app/onboarding/page.tsx",
                lineNumber: 77,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "mx-auto mt-10 w-full max-w-5xl",
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "glass-panel p-10 shadow-xl",
                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "flex flex-col gap-6",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                className: "text-xs font-semibold uppercase tracking-[0.4em] text-orange-500 dark:text-orange-300",
                                                children: [
                                                    "Step ",
                                                    step,
                                                    " of ",
                                                    totalSteps
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/apps/web/app/onboarding/page.tsx",
                                                lineNumber: 102,
                                                columnNumber: 17
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                                                className: "mt-2 text-3xl font-semibold text-zinc-900 dark:text-white",
                                                children: step === 1 ? 'First, let’s get acquainted' : `Amazing, ${name}! What inspires you?`
                                            }, void 0, false, {
                                                fileName: "[project]/apps/web/app/onboarding/page.tsx",
                                                lineNumber: 105,
                                                columnNumber: 17
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                className: "mt-2 text-sm text-zinc-600 dark:text-zinc-400",
                                                children: "Share a little bit about yourself so every lesson feels crafted just for you."
                                            }, void 0, false, {
                                                fileName: "[project]/apps/web/app/onboarding/page.tsx",
                                                lineNumber: 108,
                                                columnNumber: 17
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/apps/web/app/onboarding/page.tsx",
                                        lineNumber: 101,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "w-full sm:w-48",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                className: "h-2 w-full overflow-hidden rounded-full bg-zinc-200/70 dark:bg-zinc-700",
                                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    className: "h-full rounded-full bg-gradient-to-r from-orange-500 via-pink-500 to-purple-500 transition-all",
                                                    style: {
                                                        width: `${stepProgress}%`
                                                    }
                                                }, void 0, false, {
                                                    fileName: "[project]/apps/web/app/onboarding/page.tsx",
                                                    lineNumber: 114,
                                                    columnNumber: 19
                                                }, this)
                                            }, void 0, false, {
                                                fileName: "[project]/apps/web/app/onboarding/page.tsx",
                                                lineNumber: 113,
                                                columnNumber: 17
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                className: "mt-2 text-xs font-medium uppercase tracking-[0.2em] text-zinc-500 dark:text-zinc-400",
                                                children: "Journey progress"
                                            }, void 0, false, {
                                                fileName: "[project]/apps/web/app/onboarding/page.tsx",
                                                lineNumber: 119,
                                                columnNumber: 17
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/apps/web/app/onboarding/page.tsx",
                                        lineNumber: 112,
                                        columnNumber: 15
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/apps/web/app/onboarding/page.tsx",
                                lineNumber: 100,
                                columnNumber: 13
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "card-divider"
                            }, void 0, false, {
                                fileName: "[project]/apps/web/app/onboarding/page.tsx",
                                lineNumber: 125,
                                columnNumber: 13
                            }, this),
                            step === 1 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "space-y-10 animate-fade-in",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                className: "max-w-xl",
                                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                    className: "text-base leading-relaxed text-zinc-600 dark:text-zinc-400",
                                                    children: "I’ll remember your name, your vibe, and every 🧠 insight you share. Together we’ll build a Spanish practice that feels like your world."
                                                }, void 0, false, {
                                                    fileName: "[project]/apps/web/app/onboarding/page.tsx",
                                                    lineNumber: 131,
                                                    columnNumber: 21
                                                }, this)
                                            }, void 0, false, {
                                                fileName: "[project]/apps/web/app/onboarding/page.tsx",
                                                lineNumber: 130,
                                                columnNumber: 19
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                className: "rounded-2xl border border-orange-100/70 bg-orange-50/70 px-5 py-4 text-sm text-orange-700 shadow-inner dark:border-orange-400/20 dark:bg-orange-500/10 dark:text-orange-200",
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                        className: "font-semibold",
                                                        children: "Pro tip"
                                                    }, void 0, false, {
                                                        fileName: "[project]/apps/web/app/onboarding/page.tsx",
                                                        lineNumber: 137,
                                                        columnNumber: 21
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                        children: "Your learning streak begins as soon as you introduce yourself."
                                                    }, void 0, false, {
                                                        fileName: "[project]/apps/web/app/onboarding/page.tsx",
                                                        lineNumber: 138,
                                                        columnNumber: 21
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/apps/web/app/onboarding/page.tsx",
                                                lineNumber: 136,
                                                columnNumber: 19
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/apps/web/app/onboarding/page.tsx",
                                        lineNumber: 129,
                                        columnNumber: 17
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "space-y-4",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                                className: "text-sm font-semibold uppercase tracking-[0.3em] text-zinc-500 dark:text-zinc-400",
                                                children: "Your name"
                                            }, void 0, false, {
                                                fileName: "[project]/apps/web/app/onboarding/page.tsx",
                                                lineNumber: 143,
                                                columnNumber: 19
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                className: "relative",
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                                        type: "text",
                                                        value: name,
                                                        onChange: (e)=>setName(e.target.value),
                                                        placeholder: "Hola, me llamo...",
                                                        className: "w-full rounded-xl border border-zinc-200/70 bg-white/80 px-5 py-4 text-lg font-medium text-zinc-900 shadow-sm transition focus:border-orange-400 focus:outline-none focus:ring-4 focus:ring-orange-200/50 dark:border-zinc-700 dark:bg-zinc-900/60 dark:text-white dark:focus:border-orange-400 dark:focus:ring-orange-500/30",
                                                        autoFocus: true
                                                    }, void 0, false, {
                                                        fileName: "[project]/apps/web/app/onboarding/page.tsx",
                                                        lineNumber: 147,
                                                        columnNumber: 21
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                        className: "pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-2xl",
                                                        children: "✨"
                                                    }, void 0, false, {
                                                        fileName: "[project]/apps/web/app/onboarding/page.tsx",
                                                        lineNumber: 155,
                                                        columnNumber: 21
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/apps/web/app/onboarding/page.tsx",
                                                lineNumber: 146,
                                                columnNumber: 19
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/apps/web/app/onboarding/page.tsx",
                                        lineNumber: 142,
                                        columnNumber: 17
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                className: "text-sm text-zinc-500 dark:text-zinc-400",
                                                children: "We’ll greet you by name, celebrate your wins, and tailor every insight to you."
                                            }, void 0, false, {
                                                fileName: "[project]/apps/web/app/onboarding/page.tsx",
                                                lineNumber: 162,
                                                columnNumber: 19
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                onClick: ()=>name.trim() && setStep(2),
                                                disabled: !name.trim(),
                                                className: "inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 via-pink-500 to-purple-500 px-6 py-3 text-base font-semibold text-white shadow-lg transition hover:shadow-xl disabled:from-zinc-200 disabled:via-zinc-300 disabled:to-zinc-400 disabled:text-zinc-600 disabled:shadow-none disabled:cursor-not-allowed",
                                                children: [
                                                    "Continue",
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        className: "text-lg",
                                                        children: "→"
                                                    }, void 0, false, {
                                                        fileName: "[project]/apps/web/app/onboarding/page.tsx",
                                                        lineNumber: 171,
                                                        columnNumber: 21
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/apps/web/app/onboarding/page.tsx",
                                                lineNumber: 165,
                                                columnNumber: 19
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/apps/web/app/onboarding/page.tsx",
                                        lineNumber: 161,
                                        columnNumber: 17
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/apps/web/app/onboarding/page.tsx",
                                lineNumber: 128,
                                columnNumber: 15
                            }, this),
                            step === 2 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "space-y-10 animate-fade-in",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                className: "max-w-xl space-y-3",
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h3", {
                                                        className: "text-2xl font-semibold text-zinc-900 dark:text-white",
                                                        children: [
                                                            name,
                                                            ", let’s fill your world with Spanish."
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/apps/web/app/onboarding/page.tsx",
                                                        lineNumber: 181,
                                                        columnNumber: 21
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                        className: "text-base leading-relaxed text-zinc-600 dark:text-zinc-400",
                                                        children: "Pick the moments, hobbies, and passions that make you, you. I’ll weave them into stories, vocabulary, and conversations you can’t wait to read."
                                                    }, void 0, false, {
                                                        fileName: "[project]/apps/web/app/onboarding/page.tsx",
                                                        lineNumber: 184,
                                                        columnNumber: 21
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/apps/web/app/onboarding/page.tsx",
                                                lineNumber: 180,
                                                columnNumber: 19
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                className: "rounded-2xl border border-purple-100/70 bg-purple-50/70 px-5 py-4 text-sm text-purple-700 shadow-inner dark:border-purple-400/20 dark:bg-purple-500/10 dark:text-purple-200",
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                        className: "font-semibold",
                                                        children: "Adaptive promise"
                                                    }, void 0, false, {
                                                        fileName: "[project]/apps/web/app/onboarding/page.tsx",
                                                        lineNumber: 190,
                                                        columnNumber: 21
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                        children: "I’ll rebalance topics every time you react with ❤️ or 🙅."
                                                    }, void 0, false, {
                                                        fileName: "[project]/apps/web/app/onboarding/page.tsx",
                                                        lineNumber: 191,
                                                        columnNumber: 21
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/apps/web/app/onboarding/page.tsx",
                                                lineNumber: 189,
                                                columnNumber: 19
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/apps/web/app/onboarding/page.tsx",
                                        lineNumber: 179,
                                        columnNumber: 17
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "space-y-6",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                        className: "text-xs font-semibold uppercase tracking-[0.4em] text-zinc-500 dark:text-zinc-400",
                                                        children: "Choose your sparks"
                                                    }, void 0, false, {
                                                        fileName: "[project]/apps/web/app/onboarding/page.tsx",
                                                        lineNumber: 197,
                                                        columnNumber: 21
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                        className: "mt-2 text-sm text-zinc-600 dark:text-zinc-400",
                                                        children: "Select as many as you like — I’ll remix them into lessons each day."
                                                    }, void 0, false, {
                                                        fileName: "[project]/apps/web/app/onboarding/page.tsx",
                                                        lineNumber: 200,
                                                        columnNumber: 21
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/apps/web/app/onboarding/page.tsx",
                                                lineNumber: 196,
                                                columnNumber: 19
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                className: "flex flex-wrap gap-3",
                                                children: commonInterests.map((interest)=>{
                                                    const isSelected = selectedInterests.includes(interest);
                                                    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                        onClick: ()=>toggleInterest(interest),
                                                        className: `group inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-all ${isSelected ? 'scale-105 bg-gradient-to-r from-orange-500 via-pink-500 to-purple-500 text-white shadow-lg' : 'bg-white/80 text-zinc-700 shadow-sm hover:-translate-y-0.5 hover:shadow-lg dark:bg-zinc-900/70 dark:text-zinc-200'}`,
                                                        children: [
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                className: "text-base",
                                                                children: interestEmoji[interest] || '✨'
                                                            }, void 0, false, {
                                                                fileName: "[project]/apps/web/app/onboarding/page.tsx",
                                                                lineNumber: 217,
                                                                columnNumber: 27
                                                            }, this),
                                                            formatInterest(interest)
                                                        ]
                                                    }, interest, true, {
                                                        fileName: "[project]/apps/web/app/onboarding/page.tsx",
                                                        lineNumber: 208,
                                                        columnNumber: 25
                                                    }, this);
                                                })
                                            }, void 0, false, {
                                                fileName: "[project]/apps/web/app/onboarding/page.tsx",
                                                lineNumber: 204,
                                                columnNumber: 19
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/apps/web/app/onboarding/page.tsx",
                                        lineNumber: 195,
                                        columnNumber: 17
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "rounded-2xl border border-zinc-200/70 bg-white/70 p-6 shadow-sm dark:border-zinc-700 dark:bg-zinc-900/60",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                className: "text-sm font-semibold uppercase tracking-[0.3em] text-zinc-500 dark:text-zinc-400",
                                                children: "Add your own vibe"
                                            }, void 0, false, {
                                                fileName: "[project]/apps/web/app/onboarding/page.tsx",
                                                lineNumber: 226,
                                                columnNumber: 19
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                className: "mt-4 flex flex-col gap-3 sm:flex-row",
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                                        type: "text",
                                                        value: customInterest,
                                                        onChange: (e)=>setCustomInterest(e.target.value),
                                                        onKeyDown: (e)=>e.key === 'Enter' && addCustomInterest(),
                                                        placeholder: "e.g. kitesurfing, indie game design, rooftop gardening…",
                                                        className: "flex-1 rounded-xl border border-zinc-200/70 bg-white/80 px-4 py-3 text-sm text-zinc-900 shadow-sm transition focus:border-purple-400 focus:outline-none focus:ring-4 focus:ring-purple-200/40 dark:border-zinc-700 dark:bg-zinc-900/70 dark:text-white dark:focus:border-purple-400 dark:focus:ring-purple-500/25"
                                                    }, void 0, false, {
                                                        fileName: "[project]/apps/web/app/onboarding/page.tsx",
                                                        lineNumber: 230,
                                                        columnNumber: 21
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                        onClick: addCustomInterest,
                                                        className: "inline-flex items-center justify-center gap-2 rounded-xl border border-transparent bg-gradient-to-r from-purple-500 via-pink-500 to-orange-500 px-5 py-3 text-sm font-semibold text-white shadow-lg transition hover:shadow-xl",
                                                        children: [
                                                            "Add interest",
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                children: "+"
                                                            }, void 0, false, {
                                                                fileName: "[project]/apps/web/app/onboarding/page.tsx",
                                                                lineNumber: 243,
                                                                columnNumber: 23
                                                            }, this)
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/apps/web/app/onboarding/page.tsx",
                                                        lineNumber: 238,
                                                        columnNumber: 21
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/apps/web/app/onboarding/page.tsx",
                                                lineNumber: 229,
                                                columnNumber: 19
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                className: "mt-2 text-xs text-zinc-500 dark:text-zinc-400",
                                                children: "The more you share, the more surprising and delightful your lessons will feel."
                                            }, void 0, false, {
                                                fileName: "[project]/apps/web/app/onboarding/page.tsx",
                                                lineNumber: 246,
                                                columnNumber: 19
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/apps/web/app/onboarding/page.tsx",
                                        lineNumber: 225,
                                        columnNumber: 17
                                    }, this),
                                    selectedInterests.length > 0 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "space-y-4",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                className: "text-xs font-semibold uppercase tracking-[0.4em] text-zinc-500 dark:text-zinc-400",
                                                children: "Your personal palette"
                                            }, void 0, false, {
                                                fileName: "[project]/apps/web/app/onboarding/page.tsx",
                                                lineNumber: 253,
                                                columnNumber: 21
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                className: "flex flex-wrap gap-3",
                                                children: selectedInterests.map((interest)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                        className: "inline-flex items-center gap-2 rounded-full border border-orange-200/70 bg-orange-100/70 px-4 py-2 text-sm font-medium text-orange-700 shadow-inner dark:border-orange-400/30 dark:bg-orange-500/15 dark:text-orange-200",
                                                        children: [
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                children: interestEmoji[interest] || '✨'
                                                            }, void 0, false, {
                                                                fileName: "[project]/apps/web/app/onboarding/page.tsx",
                                                                lineNumber: 262,
                                                                columnNumber: 27
                                                            }, this),
                                                            formatInterest(interest)
                                                        ]
                                                    }, interest, true, {
                                                        fileName: "[project]/apps/web/app/onboarding/page.tsx",
                                                        lineNumber: 258,
                                                        columnNumber: 25
                                                    }, this))
                                            }, void 0, false, {
                                                fileName: "[project]/apps/web/app/onboarding/page.tsx",
                                                lineNumber: 256,
                                                columnNumber: 21
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/apps/web/app/onboarding/page.tsx",
                                        lineNumber: 252,
                                        columnNumber: 19
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                onClick: ()=>setStep(1),
                                                className: "inline-flex items-center gap-2 text-sm font-semibold text-zinc-500 transition hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white",
                                                children: "← Back"
                                            }, void 0, false, {
                                                fileName: "[project]/apps/web/app/onboarding/page.tsx",
                                                lineNumber: 271,
                                                columnNumber: 19
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                onClick: handleComplete,
                                                disabled: selectedInterests.length === 0,
                                                className: "inline-flex items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-orange-500 via-pink-500 to-purple-500 px-6 py-3 text-base font-semibold text-white shadow-xl transition hover:shadow-2xl disabled:from-zinc-200 disabled:via-zinc-300 disabled:to-zinc-400 disabled:text-zinc-600 disabled:shadow-none disabled:cursor-not-allowed",
                                                children: [
                                                    "Let’s start learning",
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        className: "text-lg",
                                                        children: "🚀"
                                                    }, void 0, false, {
                                                        fileName: "[project]/apps/web/app/onboarding/page.tsx",
                                                        lineNumber: 283,
                                                        columnNumber: 21
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/apps/web/app/onboarding/page.tsx",
                                                lineNumber: 277,
                                                columnNumber: 19
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/apps/web/app/onboarding/page.tsx",
                                        lineNumber: 270,
                                        columnNumber: 17
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/apps/web/app/onboarding/page.tsx",
                                lineNumber: 178,
                                columnNumber: 15
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/apps/web/app/onboarding/page.tsx",
                        lineNumber: 99,
                        columnNumber: 11
                    }, this)
                }, void 0, false, {
                    fileName: "[project]/apps/web/app/onboarding/page.tsx",
                    lineNumber: 98,
                    columnNumber: 9
                }, this)
            }, void 0, false, {
                fileName: "[project]/apps/web/app/onboarding/page.tsx",
                lineNumber: 97,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/apps/web/app/onboarding/page.tsx",
        lineNumber: 76,
        columnNumber: 5
    }, this);
}
}),
];

//# sourceMappingURL=%5Broot-of-the-server%5D__9afb274f._.js.map