module.exports = [
"[externals]/next/dist/compiled/next-server/app-route-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/app-route-turbo.runtime.dev.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/compiled/next-server/app-route-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/app-route-turbo.runtime.dev.js"));

module.exports = mod;
}),
"[externals]/next/dist/compiled/@opentelemetry/api [external] (next/dist/compiled/@opentelemetry/api, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/compiled/@opentelemetry/api", () => require("next/dist/compiled/@opentelemetry/api"));

module.exports = mod;
}),
"[externals]/next/dist/compiled/next-server/app-page-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/app-page-turbo.runtime.dev.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js"));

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
"[externals]/next/dist/shared/lib/no-fallback-error.external.js [external] (next/dist/shared/lib/no-fallback-error.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/shared/lib/no-fallback-error.external.js", () => require("next/dist/shared/lib/no-fallback-error.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/after-task-async-storage.external.js [external] (next/dist/server/app-render/after-task-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/server/app-render/after-task-async-storage.external.js", () => require("next/dist/server/app-render/after-task-async-storage.external.js"));

module.exports = mod;
}),
"[project]/apps/web/lib/openai.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "openai",
    ()=>openai
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$openai$2f$index$2e$mjs__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/node_modules/openai/index.mjs [app-route] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$openai$2f$client$2e$mjs__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__OpenAI__as__default$3e$__ = __turbopack_context__.i("[project]/node_modules/openai/client.mjs [app-route] (ecmascript) <export OpenAI as default>");
;
let openaiInstance = null;
const openai = {
    get client () {
        if (!openaiInstance) {
            if (!process.env.OPENAI_API_KEY) {
                throw new Error('Missing OPENAI_API_KEY environment variable');
            }
            openaiInstance = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$openai$2f$client$2e$mjs__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__OpenAI__as__default$3e$__["default"]({
                apiKey: process.env.OPENAI_API_KEY
            });
        }
        return openaiInstance;
    },
    // Proxy all OpenAI methods
    get chat () {
        return this.client.chat;
    },
    get completions () {
        return this.client.completions;
    }
};
}),
"[project]/apps/web/lib/experienceSignals.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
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
"[project]/apps/web/app/api/generate-vocab/route.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "POST",
    ()=>POST
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/server.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$openai$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/lib/openai.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$experienceSignals$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/lib/experienceSignals.ts [app-route] (ecmascript)");
;
;
;
async function POST(request) {
    try {
        const { profile, preferences, lessons = [], feedback = [], vocabularyGaps = {}, wordClicks = [], existingVocabWords = [], recentVocabHistory = [] } = await request.json();
        const normalizedExistingWords = new Set(existingVocabWords.map((word)=>word.toLowerCase().trim()));
        const recentHistorySection = recentVocabHistory.length ? recentVocabHistory.map((entry)=>`${entry.topic}: ${entry.words.join(', ')}`).join('\n- ') : 'No prior vocabulary lists yet';
        const topicPerformance = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$experienceSignals$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["computeTopicPerformance"])(lessons, feedback);
        const rankedTopics = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$experienceSignals$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["rankTopicsByExperience"])({
            interests: profile.interests,
            preferences,
            topicPerformance,
            explorationBias: 0.3
        });
        const primaryTopic = rankedTopics[0] || preferences.likedTopics[0] || profile.interests[0];
        const explorationTopic = rankedTopics.find((topic)=>{
            if (topic === primaryTopic) return false;
            const stats = topicPerformance[topic];
            return (stats?.total ?? 0) < 1;
        });
        const topicInsights = Object.values(topicPerformance).filter((stat)=>stat.total > 0).sort((a, b)=>b.recencyScore - a.recencyScore).slice(0, 3).map((stat)=>`${stat.topic}: ${Math.round(stat.successRate * 100)}% success (${stat.loves}/${stat.total})`);
        const topGaps = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$experienceSignals$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getTopVocabularyGaps"])(vocabularyGaps, 5);
        const gapLines = topGaps.map((gap)=>`${gap.spanish} (${gap.english}) — clicked ${gap.clickCount}x${gap.contexts.length ? ` | contexts: ${gap.contexts.join(' / ')}` : ''}`);
        const recentClicks = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$experienceSignals$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getRecentWordClicks"])(wordClicks, 5).filter((click)=>!topGaps.find((gap)=>gap.spanish.toLowerCase() === click.spanish.toLowerCase())).map((click)=>`${click.spanish} (${click.english}) from lesson ${click.lessonId}`);
        const systemPrompt = `You are creating a personalized Spanish vocabulary list for ${profile.name}.

PRIMARY TOPIC FOCUS: ${primaryTopic}
${explorationTopic ? `EXPLORATION TARGET: ${explorationTopic} (introduce lightly if it supports growth)\n` : ''}

RECENT TOPIC PERFORMANCE SIGNALS:
- ${topicInsights.join('\n- ') || 'Insufficient feedback data yet'}

VOCABULARY GAPS TO REINFORCE (user struggled with these words):
- ${gapLines.join('\n- ') || 'None surfaced yet'}

RECENT WORD LOOKUPS SHOWING CURIOSITY:
- ${recentClicks.join('\n- ') || 'No additional word lookups yet'}

WORDS RECENTLY COVERED (avoid duplicates):
- ${recentHistorySection}

Preferred content length: ${preferences.preferredContentLength}

Create a list of 10-12 useful Spanish words/phrases related to "${primaryTopic}" that a beginner/intermediate learner would actually use in real life.
Blend in at least 2-3 entries that directly revisit the exact "Vocabulary gaps" terms so the learner can review them with fresh context.
Use the recent curiosity clicks to inspire supporting vocabulary or phrases when helpful.

For each word, provide:
1. **Spanish word/phrase** (MUST be in Spanish)
2. English translation
3. **A SHORT example sentence IN SPANISH** showing how to use it (MUST be in Spanish)
4. English translation of the example

CRITICAL: The "spanish" and "example" fields MUST be in Spanish. Only "english" and "exampleTranslation" should be in English.

Make it personal and practical for someone interested in ${primaryTopic}, and weave in gentle exploration of ${explorationTopic || 'adjacent topics'} only if it supports progress.

SELF-IMPROVEMENT CHECK-IN:
- Briefly note how the selected words respond to the learner's feedback/gaps.${gapLines.length > 0 ? ' Mention the reinforced words explicitly.' : ''}
- Celebrate any positive momentum from RECENT TOPIC PERFORMANCE if available.
- If gaps list was empty, describe how you'll gather better signals next time.

Respond in JSON format:
{
  "topic": "Main theme you focused on (likely ${primaryTopic})",
  "words": [
    {
      "spanish": "word",
      "english": "translation",
      "example": "Example sentence in Spanish.",
      "exampleTranslation": "Example sentence in English."
    }
  ],
  "aiMessage": "Friendly meta-aware message about how this list uses their experience data"
}`;
        const completion = await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$openai$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["openai"].chat.completions.create({
            model: 'gpt-4o-mini',
            messages: [
                {
                    role: 'system',
                    content: systemPrompt
                },
                {
                    role: 'user',
                    content: `Create a vocabulary list about ${primaryTopic} for ${profile.name}.`
                }
            ],
            response_format: {
                type: 'json_object'
            },
            temperature: 0.8
        });
        const data = JSON.parse(completion.choices[0].message.content || '{}');
        const dedupedWords = [];
        const seen = new Set(normalizedExistingWords);
        for (const word of Array.isArray(data.words) ? data.words : []){
            if (!word?.spanish) continue;
            const normalized = word.spanish.toLowerCase().trim();
            if (seen.has(normalized)) {
                continue;
            }
            seen.add(normalized);
            dedupedWords.push(word);
        }
        if (dedupedWords.length === 0 && Array.isArray(data.words)) {
            dedupedWords.push(...data.words.filter((word)=>word?.spanish).slice(0, 10));
        }
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            vocabList: {
                id: Date.now().toString(),
                topic: data.topic ?? primaryTopic,
                words: dedupedWords
            },
            aiMessage: data.aiMessage
        });
    } catch (error) {
        console.error('Error generating vocab list:', error);
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            error: 'Failed to generate vocab list'
        }, {
            status: 500
        });
    }
}
}),
];

//# sourceMappingURL=%5Broot-of-the-server%5D__71d9e357._.js.map