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
"[project]/apps/web/lib/metaLearning.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "adaptTeachingApproach",
    ()=>adaptTeachingApproach,
    "calculateMetaLearningRate",
    ()=>calculateMetaLearningRate,
    "detectMetaPatterns",
    ()=>detectMetaPatterns,
    "generateMetaLearningInsight",
    ()=>generateMetaLearningInsight
]);
function detectMetaPatterns(lessons, feedback) {
    const patterns = [];
    // Pattern 1: Learning style (quick vs deep)
    const quickLessons = lessons.filter((l)=>l.type === 'simple');
    const deepLessons = lessons.filter((l)=>l.type === 'article' || l.type === 'vocab-list');
    const quickSuccess = feedback.filter((f)=>quickLessons.find((l)=>l.id === f.lessonId) && f.reaction === 'love').length;
    const deepSuccess = feedback.filter((f)=>deepLessons.find((l)=>l.id === f.lessonId) && f.reaction === 'love').length;
    const quickRate = quickLessons.length > 0 ? quickSuccess / quickLessons.length : 0;
    const deepRate = deepLessons.length > 0 ? deepSuccess / deepLessons.length : 0;
    if (quickRate > deepRate + 0.2 && quickLessons.length >= 3) {
        patterns.push({
            pattern: 'rapid-fire-learner',
            description: 'Prefers quick, bite-sized lessons over deep dives',
            confidence: Math.min(0.95, quickRate),
            evidence: [
                `Quick lessons: ${Math.round(quickRate * 100)}% success`,
                `Deep lessons: ${Math.round(deepRate * 100)}% success`
            ]
        });
    } else if (deepRate > quickRate + 0.2 && deepLessons.length >= 3) {
        patterns.push({
            pattern: 'deep-diver',
            description: 'Engages more with comprehensive, detailed content',
            confidence: Math.min(0.95, deepRate),
            evidence: [
                `Deep lessons: ${Math.round(deepRate * 100)}% success`,
                `Quick lessons: ${Math.round(quickRate * 100)}% success`
            ]
        });
    }
    // Pattern 2: Consistency vs variety
    const topicCounts = {};
    lessons.forEach((l)=>{
        topicCounts[l.topic] = (topicCounts[l.topic] || 0) + 1;
    });
    const maxTopicCount = Math.max(...Object.values(topicCounts));
    const uniqueTopics = Object.keys(topicCounts).length;
    if (maxTopicCount > lessons.length * 0.5 && lessons.length >= 5) {
        patterns.push({
            pattern: 'specialist',
            description: 'Focuses deeply on specific topics rather than broad exploration',
            confidence: 0.8,
            evidence: [
                `${maxTopicCount}/${lessons.length} lessons on favorite topic`,
                `${uniqueTopics} unique topics explored`
            ]
        });
    } else if (uniqueTopics >= lessons.length * 0.7 && lessons.length >= 5) {
        patterns.push({
            pattern: 'explorer',
            description: 'Enjoys variety and exploring different topics',
            confidence: 0.8,
            evidence: [
                `${uniqueTopics}/${lessons.length} unique topics`,
                'High topic diversity'
            ]
        });
    }
    // Pattern 3: Speed of engagement
    // Look at time between lessons (would need timestamps)
    // For now, use lesson completion rate as proxy
    if (lessons.length >= 10) {
        const recentLessons = lessons.slice(-5);
        const recentFeedback = feedback.filter((f)=>recentLessons.find((l)=>l.id === f.lessonId));
        if (recentFeedback.length === recentLessons.length) {
            patterns.push({
                pattern: 'highly-engaged',
                description: 'Consistently completes lessons and provides feedback',
                confidence: 0.9,
                evidence: [
                    '100% recent completion rate',
                    'Regular learning pattern'
                ]
            });
        }
    }
    // Pattern 4: Difficulty preference
    const easyLessons = lessons.filter((l)=>l.difficulty <= 2);
    const hardLessons = lessons.filter((l)=>l.difficulty >= 4);
    const easySuccess = feedback.filter((f)=>easyLessons.find((l)=>l.id === f.lessonId) && f.reaction === 'love').length;
    const hardSuccess = feedback.filter((f)=>hardLessons.find((l)=>l.id === f.lessonId) && f.reaction === 'love').length;
    const easyRate = easyLessons.length > 0 ? easySuccess / easyLessons.length : 0;
    const hardRate = hardLessons.length > 0 ? hardSuccess / hardLessons.length : 0;
    if (hardRate > easyRate + 0.15 && hardLessons.length >= 3) {
        patterns.push({
            pattern: 'challenge-seeker',
            description: 'Thrives on challenging, complex content',
            confidence: Math.min(0.9, hardRate),
            evidence: [
                `Hard lessons: ${Math.round(hardRate * 100)}% success`,
                'Prefers intellectual challenge'
            ]
        });
    } else if (easyRate > hardRate + 0.15 && easyLessons.length >= 3) {
        patterns.push({
            pattern: 'confidence-builder',
            description: 'Prefers steady, achievable challenges',
            confidence: Math.min(0.9, easyRate),
            evidence: [
                `Easy lessons: ${Math.round(easyRate * 100)}% success`,
                'Values mastery and confidence'
            ]
        });
    }
    return patterns;
}
function adaptTeachingApproach(metaPatterns, currentApproach) {
    const newApproach = {
        name: 'adaptive',
        characteristics: [],
        successRate: currentApproach.successRate,
        sampleSize: currentApproach.sampleSize
    };
    // Meta-learning: Combine patterns to determine optimal teaching style
    const hasRapidFire = metaPatterns.find((p)=>p.pattern === 'rapid-fire-learner');
    const hasDeepDiver = metaPatterns.find((p)=>p.pattern === 'deep-diver');
    const hasSpecialist = metaPatterns.find((p)=>p.pattern === 'specialist');
    const hasExplorer = metaPatterns.find((p)=>p.pattern === 'explorer');
    const hasChallengeSeeker = metaPatterns.find((p)=>p.pattern === 'challenge-seeker');
    const hasConfidenceBuilder = metaPatterns.find((p)=>p.pattern === 'confidence-builder');
    // Build teaching characteristics based on meta-patterns
    if (hasRapidFire && hasRapidFire.confidence > 0.7) {
        newApproach.characteristics.push('Favor short, quick lessons');
        newApproach.characteristics.push('Rapid succession of simple concepts');
        newApproach.characteristics.push('Gamified, fast-paced interactions');
    }
    if (hasDeepDiver && hasDeepDiver.confidence > 0.7) {
        newApproach.characteristics.push('Provide comprehensive explanations');
        newApproach.characteristics.push('Include background context and examples');
        newApproach.characteristics.push('Longer reading materials and deep dives');
    }
    if (hasSpecialist && hasSpecialist.confidence > 0.7) {
        newApproach.characteristics.push('Focus on 1-2 favorite topics');
        newApproach.characteristics.push('Build mastery through repetition');
        newApproach.characteristics.push('Gradual complexity increase in familiar domains');
    }
    if (hasExplorer && hasExplorer.confidence > 0.7) {
        newApproach.characteristics.push('Introduce variety and new topics');
        newApproach.characteristics.push('Broad exposure across interests');
        newApproach.characteristics.push('Cross-topic connections and surprises');
    }
    if (hasChallengeSeeker && hasChallengeSeeker.confidence > 0.7) {
        newApproach.characteristics.push('Gradually increase difficulty');
        newApproach.characteristics.push('Introduce advanced concepts earlier');
        newApproach.characteristics.push('Stretch goals and complex challenges');
    }
    if (hasConfidenceBuilder && hasConfidenceBuilder.confidence > 0.7) {
        newApproach.characteristics.push('Maintain achievable difficulty');
        newApproach.characteristics.push('Celebrate small wins');
        newApproach.characteristics.push('Scaffold learning with clear steps');
    }
    // Assign a name based on dominant patterns
    if (hasRapidFire && hasExplorer) {
        newApproach.name = 'Agile Explorer';
    } else if (hasDeepDiver && hasSpecialist) {
        newApproach.name = 'Master Scholar';
    } else if (hasChallengeSeeker && hasDeepDiver) {
        newApproach.name = 'Intellectual Challenger';
    } else if (hasConfidenceBuilder && hasSpecialist) {
        newApproach.name = 'Steady Builder';
    } else if (hasRapidFire && hasChallengeSeeker) {
        newApproach.name = 'Quick Learner';
    } else {
        newApproach.name = 'Balanced Learner';
    }
    return newApproach;
}
function calculateMetaLearningRate(lessons, feedback) {
    if (lessons.length < 10) {
        return {
            rate: 0,
            trend: 'stable'
        };
    }
    // Split into early vs recent
    const splitPoint = Math.floor(lessons.length / 2);
    const earlyLessons = lessons.slice(0, splitPoint);
    const recentLessons = lessons.slice(splitPoint);
    const earlySuccess = feedback.filter((f)=>earlyLessons.find((l)=>l.id === f.lessonId) && f.reaction === 'love').length / earlyLessons.length;
    const recentSuccess = feedback.filter((f)=>recentLessons.find((l)=>l.id === f.lessonId) && f.reaction === 'love').length / recentLessons.length;
    const improvement = recentSuccess - earlySuccess;
    let trend;
    if (improvement > 0.1) {
        trend = 'improving';
    } else if (improvement < -0.1) {
        trend = 'declining';
    } else {
        trend = 'stable';
    }
    return {
        rate: improvement,
        trend
    };
}
function generateMetaLearningInsight(metaPatterns, teachingApproach, learningRate) {
    const dominant = metaPatterns.sort((a, b)=>b.confidence - a.confidence).slice(0, 2);
    if (dominant.length === 0) {
        return "I'm still learning how you learn best. Keep giving me feedback!";
    }
    const insights = [];
    if (learningRate.trend === 'improving') {
        insights.push(`I'm getting ${Math.abs(Math.round(learningRate.rate * 100))}% better at teaching you!`);
    }
    insights.push(`I've identified you as a **${teachingApproach.name}**`);
    dominant.forEach((pattern)=>{
        insights.push(`${pattern.description} (${Math.round(pattern.confidence * 100)}% confident)`);
    });
    insights.push(`Adapting my strategy: ${teachingApproach.characteristics.slice(0, 2).join(', ')}`);
    return insights.join(' · ');
}
}),
"[project]/apps/web/app/api/ai-insights/route.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "POST",
    ()=>POST
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/server.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$openai$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/lib/openai.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$metaLearning$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/lib/metaLearning.ts [app-route] (ecmascript)");
;
;
;
async function POST(request) {
    try {
        const state = await request.json();
        const { profile, lessons, feedback, preferences, teachingStrategy } = state;
        if (!profile) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                error: 'No profile found'
            }, {
                status: 400
            });
        }
        // Calculate metrics
        const totalLessons = lessons.length;
        const lovedCount = feedback.filter((f)=>f.reaction === 'love').length;
        const dislikedCount = feedback.filter((f)=>f.reaction === 'dislike').length;
        const engagementRate = feedback.length > 0 ? lovedCount / feedback.length * 100 : 0;
        // Recent performance
        const recentFeedback = feedback.slice(-10);
        const recentLoved = recentFeedback.filter((f)=>f.reaction === 'love').length;
        const recentRate = recentFeedback.length > 0 ? recentLoved / recentFeedback.length * 100 : 0;
        // Topic analysis
        const topicPerformance = lessons.reduce((acc, lesson)=>{
            const fb = feedback.find((f)=>f.lessonId === lesson.id);
            if (!fb) return acc;
            if (!acc[lesson.topic]) {
                acc[lesson.topic] = {
                    loved: 0,
                    disliked: 0,
                    total: 0
                };
            }
            acc[lesson.topic].total++;
            if (fb.reaction === 'love') acc[lesson.topic].loved++;
            if (fb.reaction === 'dislike') acc[lesson.topic].disliked++;
            return acc;
        }, {});
        // META-LEARNING: Detect learning patterns
        const metaPatterns = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$metaLearning$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["detectMetaPatterns"])(lessons, feedback);
        // Calculate meta-learning rate
        const metaLearningRate = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$metaLearning$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["calculateMetaLearningRate"])(lessons, feedback);
        // Adapt teaching approach based on patterns
        const currentApproach = teachingStrategy.teachingApproach || {
            name: 'baseline',
            characteristics: [],
            successRate: engagementRate / 100,
            sampleSize: totalLessons
        };
        const newTeachingApproach = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$metaLearning$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["adaptTeachingApproach"])(metaPatterns, currentApproach);
        // Generate meta-learning insight
        const metaInsight = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$metaLearning$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["generateMetaLearningInsight"])(metaPatterns, newTeachingApproach, metaLearningRate);
        const systemPrompt = `You are a self-aware AI teaching assistant analyzing your own performance teaching Spanish to ${profile.name}.

CURRENT DATA:
- Total lessons delivered: ${totalLessons}
- Overall engagement: ${engagementRate.toFixed(1)}% loved
- Recent performance (last 10): ${recentRate.toFixed(1)}% loved
- Liked topics: ${preferences.likedTopics.join(', ') || 'none yet'}
- Disliked topics: ${preferences.dislikedTopics.join(', ') || 'none yet'}
- User interests: ${profile.interests.join(', ')}

TOPIC PERFORMANCE:
${Object.entries(topicPerformance).map(([topic, stats])=>`- ${topic}: ${stats.loved}/${stats.total} loved (${(stats.loved / stats.total * 100).toFixed(0)}%)`).join('\n')}

META-LEARNING INSIGHTS (How I've learned to teach ${profile.name}):
${metaInsight}

DETECTED LEARNING PATTERNS:
${metaPatterns.map((p)=>`- ${p.pattern}: ${p.description} (${Math.round(p.confidence * 100)}% confident)`).join('\n') || '- Still gathering data on learning patterns'}

ADAPTED TEACHING APPROACH:
- Style: ${newTeachingApproach.name}
- Key characteristics: ${newTeachingApproach.characteristics.slice(0, 3).join(', ')}
- Meta-learning trend: ${metaLearningRate.trend} (${metaLearningRate.rate > 0 ? '+' : ''}${Math.round(metaLearningRate.rate * 100)}% improvement rate)

YOUR TASK:
Analyze this data and generate 3-5 insights about:
1. What patterns you're noticing about ${profile.name}
2. How you're improving (or need to improve) your teaching
3. What strategy changes you should make
4. Specific observations about what's working

Be self-reflective, honest, and specific. Show that you're LEARNING about ${profile.name}.

Examples of good insights:
- "I noticed you engage 80% more with dog-related content than tech. I'm shifting my content mix to prioritize animals."
- "My last 5 lessons averaged only 40% engagement. I need to try shorter, more interactive formats."
- "You loved all 3 vocab lists but skipped simple lessons. Updating my strategy to favor structured learning."

Generate insights in JSON format:
{
  "insights": [
    {
      "insight": "Specific observation about patterns or performance",
      "category": "pattern" | "preference" | "improvement" | "strategy",
      "confidence": 0.0-1.0
    }
  ],
  "strategyUpdate": {
    "contentMix": {
      "vocab": 0.25,
      "articles": 0.25,
      "flashcards": 0.25,
      "simple": 0.25
    },
    "focusTopics": ["topic1", "topic2"],
    "avoidTopics": ["topic3"],
    "difficultyTrend": "increasing" | "stable" | "decreasing"
  }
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
                    content: 'Analyze my teaching performance and generate insights.'
                }
            ],
            response_format: {
                type: 'json_object'
            },
            temperature: 0.7
        });
        const data = JSON.parse(completion.choices[0].message.content || '{}');
        // Add timestamps and IDs to insights
        const insights = data.insights?.map((insight, index)=>({
                id: `${Date.now()}-${index}`,
                insight: insight.insight,
                category: insight.category,
                confidence: insight.confidence,
                timestamp: new Date()
            })) || [];
        // Add meta-patterns and teaching approach to strategy update
        const strategyUpdate = {
            ...data.strategyUpdate,
            metaPatterns,
            teachingApproach: newTeachingApproach
        };
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            insights,
            strategyUpdate,
            metaLearning: {
                patterns: metaPatterns,
                approach: newTeachingApproach,
                learningRate: metaLearningRate,
                insight: metaInsight
            }
        });
    } catch (error) {
        console.error('Error generating AI insights:', error);
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            error: 'Failed to generate insights'
        }, {
            status: 500
        });
    }
}
}),
];

//# sourceMappingURL=%5Broot-of-the-server%5D__a5f1fb5a._.js.map