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
"[project]/apps/web/app/my-lessons/page.tsx [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>MyLessonsPage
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
function MyLessonsPage() {
    const router = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useRouter"])();
    const { lessons, setCurrentLesson } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$store$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useLearningStore"])();
    const [filter, setFilter] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('all');
    // Filter lessons
    const filteredLessons = lessons.filter((lesson)=>{
        if (filter === 'all') return true;
        if (filter === 'articles') return lesson.type === 'article';
        if (filter === 'vocab') return lesson.type === 'vocab-list';
        if (filter === 'flashcards') return lesson.type === 'flashcard';
        return true;
    }).reverse(); // Show newest first
    const articleLessons = lessons.filter((l)=>l.type === 'article');
    const vocabLessons = lessons.filter((l)=>l.type === 'vocab-list');
    const flashcardLessons = lessons.filter((l)=>l.type === 'flashcard');
    const startLesson = (lesson)=>{
        setCurrentLesson(lesson);
        router.push('/learn');
    };
    const getDifficultyColor = (difficulty)=>{
        if (difficulty <= 2) return 'bg-green-100 text-green-800';
        if (difficulty <= 3) return 'bg-yellow-100 text-yellow-800';
        if (difficulty <= 4) return 'bg-orange-100 text-orange-800';
        return 'bg-red-100 text-red-800';
    };
    const formatDate = (date)=>{
        const now = new Date();
        const diffMs = now.getTime() - new Date(date).getTime();
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);
        const diffDays = Math.floor(diffMs / 86400000);
        if (diffMins < 1) return 'Just now';
        if (diffMins < 60) return `${diffMins}m ago`;
        if (diffHours < 24) return `${diffHours}h ago`;
        if (diffDays < 7) return `${diffDays}d ago`;
        return new Date(date).toLocaleDateString();
    };
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "min-h-screen bg-gradient-to-br from-orange-50 via-yellow-50 to-pink-50 pb-24 pt-14",
        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            className: "container mx-auto px-4 py-8",
            children: [
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "mb-8",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h1", {
                            className: "text-4xl font-bold text-gray-900 mb-2",
                            children: "📚 My Lessons"
                        }, void 0, false, {
                            fileName: "[project]/apps/web/app/my-lessons/page.tsx",
                            lineNumber: 58,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                            className: "text-gray-600",
                            children: "All your uploaded articles and generated lessons"
                        }, void 0, false, {
                            fileName: "[project]/apps/web/app/my-lessons/page.tsx",
                            lineNumber: 59,
                            columnNumber: 11
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/apps/web/app/my-lessons/page.tsx",
                    lineNumber: 57,
                    columnNumber: 9
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "grid grid-cols-1 md:grid-cols-4 gap-4 mb-8",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "bg-white rounded-lg shadow-lg p-6",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "text-3xl font-bold text-blue-600",
                                    children: lessons.length
                                }, void 0, false, {
                                    fileName: "[project]/apps/web/app/my-lessons/page.tsx",
                                    lineNumber: 65,
                                    columnNumber: 13
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "text-sm text-gray-600",
                                    children: "Total Lessons"
                                }, void 0, false, {
                                    fileName: "[project]/apps/web/app/my-lessons/page.tsx",
                                    lineNumber: 66,
                                    columnNumber: 13
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/apps/web/app/my-lessons/page.tsx",
                            lineNumber: 64,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "bg-white rounded-lg shadow-lg p-6",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "text-3xl font-bold text-green-600",
                                    children: articleLessons.length
                                }, void 0, false, {
                                    fileName: "[project]/apps/web/app/my-lessons/page.tsx",
                                    lineNumber: 69,
                                    columnNumber: 13
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "text-sm text-gray-600",
                                    children: "Articles"
                                }, void 0, false, {
                                    fileName: "[project]/apps/web/app/my-lessons/page.tsx",
                                    lineNumber: 70,
                                    columnNumber: 13
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/apps/web/app/my-lessons/page.tsx",
                            lineNumber: 68,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "bg-white rounded-lg shadow-lg p-6",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "text-3xl font-bold text-purple-600",
                                    children: vocabLessons.length
                                }, void 0, false, {
                                    fileName: "[project]/apps/web/app/my-lessons/page.tsx",
                                    lineNumber: 73,
                                    columnNumber: 13
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "text-sm text-gray-600",
                                    children: "Vocab Lists"
                                }, void 0, false, {
                                    fileName: "[project]/apps/web/app/my-lessons/page.tsx",
                                    lineNumber: 74,
                                    columnNumber: 13
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/apps/web/app/my-lessons/page.tsx",
                            lineNumber: 72,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "bg-white rounded-lg shadow-lg p-6",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "text-3xl font-bold text-orange-600",
                                    children: flashcardLessons.length
                                }, void 0, false, {
                                    fileName: "[project]/apps/web/app/my-lessons/page.tsx",
                                    lineNumber: 77,
                                    columnNumber: 13
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "text-sm text-gray-600",
                                    children: "Flashcard Sets"
                                }, void 0, false, {
                                    fileName: "[project]/apps/web/app/my-lessons/page.tsx",
                                    lineNumber: 78,
                                    columnNumber: 13
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/apps/web/app/my-lessons/page.tsx",
                            lineNumber: 76,
                            columnNumber: 11
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/apps/web/app/my-lessons/page.tsx",
                    lineNumber: 63,
                    columnNumber: 9
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "flex gap-3 mb-6",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                            onClick: ()=>setFilter('all'),
                            className: `px-4 py-2 rounded-lg font-semibold transition-colors ${filter === 'all' ? 'bg-blue-600 text-white' : 'bg-white text-gray-700 hover:bg-gray-100'}`,
                            children: [
                                "All (",
                                lessons.length,
                                ")"
                            ]
                        }, void 0, true, {
                            fileName: "[project]/apps/web/app/my-lessons/page.tsx",
                            lineNumber: 84,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                            onClick: ()=>setFilter('articles'),
                            className: `px-4 py-2 rounded-lg font-semibold transition-colors ${filter === 'articles' ? 'bg-blue-600 text-white' : 'bg-white text-gray-700 hover:bg-gray-100'}`,
                            children: [
                                "Articles (",
                                articleLessons.length,
                                ")"
                            ]
                        }, void 0, true, {
                            fileName: "[project]/apps/web/app/my-lessons/page.tsx",
                            lineNumber: 94,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                            onClick: ()=>setFilter('vocab'),
                            className: `px-4 py-2 rounded-lg font-semibold transition-colors ${filter === 'vocab' ? 'bg-blue-600 text-white' : 'bg-white text-gray-700 hover:bg-gray-100'}`,
                            children: [
                                "Vocab Lists (",
                                vocabLessons.length,
                                ")"
                            ]
                        }, void 0, true, {
                            fileName: "[project]/apps/web/app/my-lessons/page.tsx",
                            lineNumber: 104,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                            onClick: ()=>setFilter('flashcards'),
                            className: `px-4 py-2 rounded-lg font-semibold transition-colors ${filter === 'flashcards' ? 'bg-blue-600 text-white' : 'bg-white text-gray-700 hover:bg-gray-100'}`,
                            children: [
                                "Flashcards (",
                                flashcardLessons.length,
                                ")"
                            ]
                        }, void 0, true, {
                            fileName: "[project]/apps/web/app/my-lessons/page.tsx",
                            lineNumber: 114,
                            columnNumber: 11
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/apps/web/app/my-lessons/page.tsx",
                    lineNumber: 83,
                    columnNumber: 9
                }, this),
                filteredLessons.length > 0 ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6",
                    children: filteredLessons.map((lesson)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "bg-white rounded-lg shadow-lg overflow-hidden hover:shadow-xl transition-shadow",
                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "p-6",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "flex items-center justify-between mb-3",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                className: "bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-xs font-semibold uppercase",
                                                children: lesson.type === 'article' ? '📰 Article' : lesson.type === 'vocab-list' ? '📝 Vocab' : lesson.type === 'flashcard' ? '🎴 Flashcards' : '📖 Lesson'
                                            }, void 0, false, {
                                                fileName: "[project]/apps/web/app/my-lessons/page.tsx",
                                                lineNumber: 137,
                                                columnNumber: 21
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                className: "text-xs text-gray-500",
                                                children: formatDate(lesson.createdAt)
                                            }, void 0, false, {
                                                fileName: "[project]/apps/web/app/my-lessons/page.tsx",
                                                lineNumber: 142,
                                                columnNumber: 21
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/apps/web/app/my-lessons/page.tsx",
                                        lineNumber: 136,
                                        columnNumber: 19
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h3", {
                                        className: "text-lg font-semibold text-gray-900 mb-2 line-clamp-2",
                                        children: lesson.content
                                    }, void 0, false, {
                                        fileName: "[project]/apps/web/app/my-lessons/page.tsx",
                                        lineNumber: 148,
                                        columnNumber: 19
                                    }, this),
                                    lesson.type === 'article' && lesson.article && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "text-sm text-gray-600 mb-4 space-y-1",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                children: [
                                                    "📰 ",
                                                    lesson.article.source
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/apps/web/app/my-lessons/page.tsx",
                                                lineNumber: 155,
                                                columnNumber: 23
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                children: [
                                                    "🏷️ ",
                                                    lesson.topic
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/apps/web/app/my-lessons/page.tsx",
                                                lineNumber: 156,
                                                columnNumber: 23
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                className: "flex items-center gap-2",
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        children: "⚡"
                                                    }, void 0, false, {
                                                        fileName: "[project]/apps/web/app/my-lessons/page.tsx",
                                                        lineNumber: 158,
                                                        columnNumber: 25
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        className: `px-2 py-0.5 rounded-full text-xs font-semibold ${getDifficultyColor(lesson.difficulty)}`,
                                                        children: [
                                                            "Difficulty ",
                                                            lesson.difficulty,
                                                            "/5"
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/apps/web/app/my-lessons/page.tsx",
                                                        lineNumber: 159,
                                                        columnNumber: 25
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/apps/web/app/my-lessons/page.tsx",
                                                lineNumber: 157,
                                                columnNumber: 23
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/apps/web/app/my-lessons/page.tsx",
                                        lineNumber: 154,
                                        columnNumber: 21
                                    }, this),
                                    lesson.type === 'vocab-list' && lesson.vocabList && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "text-sm text-gray-600 mb-4 space-y-1",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                children: [
                                                    "📝 ",
                                                    lesson.vocabList.words.length,
                                                    " words"
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/apps/web/app/my-lessons/page.tsx",
                                                lineNumber: 169,
                                                columnNumber: 23
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                children: [
                                                    "🏷️ ",
                                                    lesson.topic
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/apps/web/app/my-lessons/page.tsx",
                                                lineNumber: 170,
                                                columnNumber: 23
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/apps/web/app/my-lessons/page.tsx",
                                        lineNumber: 168,
                                        columnNumber: 21
                                    }, this),
                                    lesson.type === 'flashcard' && lesson.flashcards && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "text-sm text-gray-600 mb-4 space-y-1",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                children: [
                                                    "🎴 ",
                                                    lesson.flashcards.length,
                                                    " cards"
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/apps/web/app/my-lessons/page.tsx",
                                                lineNumber: 177,
                                                columnNumber: 23
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                children: [
                                                    "🏷️ ",
                                                    lesson.topic
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/apps/web/app/my-lessons/page.tsx",
                                                lineNumber: 178,
                                                columnNumber: 23
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/apps/web/app/my-lessons/page.tsx",
                                        lineNumber: 176,
                                        columnNumber: 21
                                    }, this),
                                    lesson.type === 'simple' && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "text-sm text-gray-600 mb-4",
                                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                            className: "italic",
                                            children: lesson.translation
                                        }, void 0, false, {
                                            fileName: "[project]/apps/web/app/my-lessons/page.tsx",
                                            lineNumber: 185,
                                            columnNumber: 23
                                        }, this)
                                    }, void 0, false, {
                                        fileName: "[project]/apps/web/app/my-lessons/page.tsx",
                                        lineNumber: 184,
                                        columnNumber: 21
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                        onClick: ()=>startLesson(lesson),
                                        className: "w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors",
                                        children: lesson.type === 'article' ? '📖 Read Article' : lesson.type === 'vocab-list' ? '📝 Study Vocab' : lesson.type === 'flashcard' ? '🎴 Practice Cards' : '📖 Start Lesson'
                                    }, void 0, false, {
                                        fileName: "[project]/apps/web/app/my-lessons/page.tsx",
                                        lineNumber: 190,
                                        columnNumber: 19
                                    }, this),
                                    lesson.type === 'article' && lesson.article?.url && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("a", {
                                        href: lesson.article.url,
                                        target: "_blank",
                                        rel: "noopener noreferrer",
                                        className: "block mt-2 w-full text-center bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold py-2 px-4 rounded-lg transition-colors text-sm",
                                        children: "🔗 View Original"
                                    }, void 0, false, {
                                        fileName: "[project]/apps/web/app/my-lessons/page.tsx",
                                        lineNumber: 201,
                                        columnNumber: 21
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/apps/web/app/my-lessons/page.tsx",
                                lineNumber: 134,
                                columnNumber: 17
                            }, this)
                        }, lesson.id, false, {
                            fileName: "[project]/apps/web/app/my-lessons/page.tsx",
                            lineNumber: 130,
                            columnNumber: 15
                        }, this))
                }, void 0, false, {
                    fileName: "[project]/apps/web/app/my-lessons/page.tsx",
                    lineNumber: 128,
                    columnNumber: 11
                }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "bg-white rounded-lg shadow-lg p-12 text-center",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "text-6xl mb-4",
                            children: "📚"
                        }, void 0, false, {
                            fileName: "[project]/apps/web/app/my-lessons/page.tsx",
                            lineNumber: 216,
                            columnNumber: 13
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h3", {
                            className: "text-2xl font-semibold text-gray-900 mb-2",
                            children: filter === 'all' ? 'No Lessons Yet' : `No ${filter} lessons yet`
                        }, void 0, false, {
                            fileName: "[project]/apps/web/app/my-lessons/page.tsx",
                            lineNumber: 217,
                            columnNumber: 13
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                            className: "text-gray-600 mb-6",
                            children: filter === 'all' ? 'Upload your first article to start building your lesson library' : 'Try selecting a different filter or upload more content'
                        }, void 0, false, {
                            fileName: "[project]/apps/web/app/my-lessons/page.tsx",
                            lineNumber: 220,
                            columnNumber: 13
                        }, this),
                        filter === 'all' && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                            onClick: ()=>router.push('/upload-simple'),
                            className: "bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors",
                            children: "📰 Upload Your First Article"
                        }, void 0, false, {
                            fileName: "[project]/apps/web/app/my-lessons/page.tsx",
                            lineNumber: 226,
                            columnNumber: 15
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/apps/web/app/my-lessons/page.tsx",
                    lineNumber: 215,
                    columnNumber: 11
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "mt-8 flex gap-4 justify-center",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                            onClick: ()=>router.push('/upload-simple'),
                            className: "inline-flex items-center gap-2 px-6 py-3 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 transition-colors shadow-lg",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                    children: "📰"
                                }, void 0, false, {
                                    fileName: "[project]/apps/web/app/my-lessons/page.tsx",
                                    lineNumber: 242,
                                    columnNumber: 13
                                }, this),
                                "Upload Article"
                            ]
                        }, void 0, true, {
                            fileName: "[project]/apps/web/app/my-lessons/page.tsx",
                            lineNumber: 238,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                            onClick: ()=>router.push('/learn'),
                            className: "inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors shadow-lg",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                    children: "📖"
                                }, void 0, false, {
                                    fileName: "[project]/apps/web/app/my-lessons/page.tsx",
                                    lineNumber: 249,
                                    columnNumber: 13
                                }, this),
                                "Continue Learning"
                            ]
                        }, void 0, true, {
                            fileName: "[project]/apps/web/app/my-lessons/page.tsx",
                            lineNumber: 245,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                            onClick: ()=>router.back(),
                            className: "inline-flex items-center gap-2 px-6 py-3 bg-white text-gray-700 font-semibold rounded-lg hover:bg-gray-100 transition-colors shadow",
                            children: "← Back"
                        }, void 0, false, {
                            fileName: "[project]/apps/web/app/my-lessons/page.tsx",
                            lineNumber: 252,
                            columnNumber: 11
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/apps/web/app/my-lessons/page.tsx",
                    lineNumber: 237,
                    columnNumber: 9
                }, this)
            ]
        }, void 0, true, {
            fileName: "[project]/apps/web/app/my-lessons/page.tsx",
            lineNumber: 55,
            columnNumber: 7
        }, this)
    }, void 0, false, {
        fileName: "[project]/apps/web/app/my-lessons/page.tsx",
        lineNumber: 54,
        columnNumber: 5
    }, this);
}
}),
];

//# sourceMappingURL=%5Broot-of-the-server%5D__52a93e1b._.js.map