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
"[project]/apps/web/lib/curriculumLearning.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "calculateCurriculumState",
    ()=>calculateCurriculumState,
    "calculateDifficultyStats",
    ()=>calculateDifficultyStats,
    "calculateOverallProgress",
    ()=>calculateOverallProgress,
    "determineOptimalDifficulty",
    ()=>determineOptimalDifficulty,
    "generateCurriculumInsights",
    ()=>generateCurriculumInsights,
    "generateDifficultyMessage",
    ()=>generateDifficultyMessage,
    "getNextDifficultyLevel",
    ()=>getNextDifficultyLevel,
    "shouldShowDifficultyAdjustment",
    ()=>shouldShowDifficultyAdjustment
]);
function calculateDifficultyStats(lessons, feedback) {
    const stats = {};
    // Initialize stats for all difficulty levels
    for(let level = 1; level <= 5; level++){
        stats[level] = {
            level,
            attempts: 0,
            successes: 0,
            failures: 0,
            successRate: 0,
            recentSuccessRate: 0,
            mastery: 'learning'
        };
    }
    // Calculate stats from lessons
    lessons.forEach((lesson)=>{
        const difficulty = lesson.difficulty;
        const fb = feedback.find((f)=>f.lessonId === lesson.id);
        if (fb && stats[difficulty]) {
            stats[difficulty].attempts++;
            if (fb.reaction === 'love') {
                stats[difficulty].successes++;
            } else {
                stats[difficulty].failures++;
            }
        }
    });
    // Calculate success rates and mastery levels
    for (const level of Object.keys(stats)){
        const stat = stats[Number(level)];
        if (stat.attempts > 0) {
            stat.successRate = stat.successes / stat.attempts;
            // Recent success rate (last 5 of this difficulty)
            const recentLessons = lessons.filter((l)=>l.difficulty === Number(level)).slice(-5);
            const recentFeedback = recentLessons.map((l)=>feedback.find((f)=>f.lessonId === l.id)).filter((f)=>f !== undefined);
            const recentSuccesses = recentFeedback.filter((f)=>f?.reaction === 'love').length;
            stat.recentSuccessRate = recentFeedback.length > 0 ? recentSuccesses / recentFeedback.length : stat.successRate;
            // Determine mastery level
            if (stat.attempts < 3) {
                stat.mastery = 'learning';
            } else if (stat.recentSuccessRate < 0.4) {
                stat.mastery = 'struggling';
            } else if (stat.recentSuccessRate < 0.7) {
                stat.mastery = 'learning';
            } else if (stat.recentSuccessRate < 0.85) {
                stat.mastery = 'mastering';
            } else {
                stat.mastery = 'mastered';
            }
        }
    }
    return stats;
}
function determineOptimalDifficulty(lessons, feedback) {
    if (lessons.length < 3) {
        return {
            targetDifficulty: 2,
            reason: 'Starting at beginner level to establish baseline',
            confidence: 0.5,
            adjustmentType: 'maintain'
        };
    }
    const stats = calculateDifficultyStats(lessons, feedback);
    // Get current difficulty (most recent lesson)
    const currentDifficulty = lessons[lessons.length - 1].difficulty;
    const currentStats = stats[currentDifficulty];
    // Not enough data at current level
    if (currentStats.attempts < 3) {
        return {
            targetDifficulty: currentDifficulty,
            reason: 'Gathering more data at current level',
            confidence: 0.6,
            adjustmentType: 'maintain'
        };
    }
    // Struggling at current level (< 40% recent success)
    if (currentStats.recentSuccessRate < 0.4) {
        const newDifficulty = Math.max(1, currentDifficulty - 1);
        return {
            targetDifficulty: newDifficulty,
            reason: `Recent success rate too low (${Math.round(currentStats.recentSuccessRate * 100)}%). Reducing difficulty to build confidence.`,
            confidence: 0.85,
            adjustmentType: 'decrease'
        };
    }
    // Mastering current level (> 85% recent success)
    if (currentStats.recentSuccessRate > 0.85 && currentStats.attempts >= 5) {
        const newDifficulty = Math.min(5, currentDifficulty + 1);
        return {
            targetDifficulty: newDifficulty,
            reason: `Strong mastery at level ${currentDifficulty} (${Math.round(currentStats.recentSuccessRate * 100)}% success). Ready for more challenge!`,
            confidence: 0.9,
            adjustmentType: 'increase'
        };
    }
    // In optimal zone (40-85% success)
    return {
        targetDifficulty: currentDifficulty,
        reason: `Optimal challenge level (${Math.round(currentStats.recentSuccessRate * 100)}% success). Maintaining current difficulty.`,
        confidence: 0.75,
        adjustmentType: 'maintain'
    };
}
function calculateCurriculumState(lessons, feedback) {
    const stats = calculateDifficultyStats(lessons, feedback);
    const recommendation = determineOptimalDifficulty(lessons, feedback);
    const currentDifficulty = lessons.length > 0 ? lessons[lessons.length - 1].difficulty : 2;
    // Determine progression rate based on performance trend
    const recentLessons = lessons.slice(-10);
    const recentFeedback = recentLessons.map((l)=>feedback.find((f)=>f.lessonId === l.id)).filter((f)=>f !== undefined);
    const recentSuccessRate = recentFeedback.length > 0 ? recentFeedback.filter((f)=>f?.reaction === 'love').length / recentFeedback.length : 0.5;
    let progressionRate = 'steady';
    if (recentSuccessRate > 0.85) {
        progressionRate = 'fast';
    } else if (recentSuccessRate < 0.5) {
        progressionRate = 'slow';
    }
    // Check if needs review (struggling at any level tried recently)
    const needsReview = Object.values(stats).some((s)=>s.attempts >= 3 && s.mastery === 'struggling');
    // Ready to advance if mastered current level
    const currentStats = stats[currentDifficulty];
    const readyToAdvance = currentStats.attempts >= 5 && currentStats.mastery === 'mastered';
    return {
        currentDifficulty,
        optimalDifficulty: recommendation.targetDifficulty,
        progressionRate,
        needsReview,
        readyToAdvance
    };
}
function generateDifficultyMessage(recommendation, userFirstName) {
    switch(recommendation.adjustmentType){
        case 'increase':
            return `${userFirstName}, you're crushing it! 🎉 ${recommendation.reason} I'm increasing the challenge level to keep you growing.`;
        case 'decrease':
            return `Hey ${userFirstName}, let's take it down a notch. ${recommendation.reason} I want to make sure you're building solid foundations.`;
        case 'review':
            return `${userFirstName}, I think it would help to review some fundamentals. ${recommendation.reason} This will make the harder stuff click better!`;
        case 'maintain':
            return `You're in the sweet spot, ${userFirstName}! ${recommendation.reason}`;
        default:
            return recommendation.reason;
    }
}
function shouldShowDifficultyAdjustment(lessons, feedback) {
    if (lessons.length < 5) {
        return {
            shouldShow: false
        };
    }
    const recommendation = determineOptimalDifficulty(lessons, feedback);
    const currentDifficulty = lessons[lessons.length - 1].difficulty;
    // Only show if we're changing difficulty
    if (recommendation.targetDifficulty !== currentDifficulty) {
        return {
            shouldShow: true,
            message: generateDifficultyMessage(recommendation, 'Hey'),
            type: recommendation.adjustmentType
        };
    }
    return {
        shouldShow: false
    };
}
function getNextDifficultyLevel(lessons, feedback, requestedDifficulty) {
    // If user requests specific difficulty, respect it
    if (requestedDifficulty !== undefined) {
        return requestedDifficulty;
    }
    const recommendation = determineOptimalDifficulty(lessons, feedback);
    return recommendation.targetDifficulty;
}
function generateCurriculumInsights(lessons, feedback) {
    const insights = [];
    if (lessons.length < 3) {
        return [
            '📚 Building your learning foundation...'
        ];
    }
    const stats = calculateDifficultyStats(lessons, feedback);
    const state = calculateCurriculumState(lessons, feedback);
    // Current level mastery
    const currentStats = stats[state.currentDifficulty];
    insights.push(`📊 Level ${state.currentDifficulty}: ${currentStats.mastery === 'mastered' ? '✅' : currentStats.mastery === 'mastering' ? '🎯' : currentStats.mastery === 'struggling' ? '😓' : '📖'} ${currentStats.mastery} (${Math.round(currentStats.recentSuccessRate * 100)}% recent success)`);
    // Progression rate
    if (state.progressionRate === 'fast') {
        insights.push('🚀 Rapid progression - you\'re a quick learner!');
    } else if (state.progressionRate === 'slow') {
        insights.push('🐢 Taking it slow - building solid foundations');
    }
    // Ready to advance?
    if (state.readyToAdvance) {
        insights.push(`✨ Ready for level ${state.optimalDifficulty} - you've mastered the current level!`);
    }
    // Needs review?
    if (state.needsReview) {
        const strugglingLevels = Object.values(stats).filter((s)=>s.mastery === 'struggling').map((s)=>s.level);
        insights.push(`🔄 Consider reviewing level ${strugglingLevels.join(', ')} to strengthen foundations`);
    }
    return insights;
}
function calculateOverallProgress(lessons, feedback) {
    const stats = calculateDifficultyStats(lessons, feedback);
    const masteryScores = Object.values(stats).map((s)=>{
        if (s.attempts === 0) return 0;
        switch(s.mastery){
            case 'mastered':
                return 1.0;
            case 'mastering':
                return 0.7;
            case 'learning':
                return 0.4;
            case 'struggling':
                return 0.2;
            default:
                return 0;
        }
    });
    const averageMastery = masteryScores.reduce((sum, score)=>sum + score, 0) / masteryScores.length;
    return averageMastery * 100; // Return as percentage
}
}),
"[project]/apps/web/lib/languageValidation.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/**
 * Language Validation
 * Ensures AI responses are in the correct language
 */ /**
 * Detect if text is primarily in Spanish or English
 */ __turbopack_context__.s([
    "detectLanguage",
    ()=>detectLanguage,
    "validateArticleLanguage",
    ()=>validateArticleLanguage,
    "validateLessonLanguage",
    ()=>validateLessonLanguage,
    "validateVocabWord",
    ()=>validateVocabWord
]);
function detectLanguage(text) {
    if (!text || text.trim().length === 0) return 'unknown';
    // Common Spanish words that rarely appear in English
    const spanishIndicators = [
        'el',
        'la',
        'los',
        'las',
        'un',
        'una',
        'de',
        'del',
        'es',
        'está',
        'son',
        'que',
        'por',
        'para',
        'con',
        'en',
        'al',
        'pero',
        'como',
        'más',
        'año',
        'años',
        'muy',
        'también',
        'puede',
        'hace',
        'después',
        'día',
        'días',
        'español',
        'española',
        'españoles',
        'españolas'
    ];
    // Common English words that rarely appear in Spanish
    const englishIndicators = [
        'the',
        'and',
        'is',
        'are',
        'was',
        'were',
        'have',
        'has',
        'had',
        'will',
        'would',
        'should',
        'could',
        'this',
        'that',
        'these',
        'those',
        'with',
        'from',
        'which',
        'when',
        'where',
        'their',
        'there',
        'they',
        'been'
    ];
    const words = text.toLowerCase().split(/\s+/);
    let spanishScore = 0;
    let englishScore = 0;
    words.forEach((word)=>{
        if (spanishIndicators.includes(word)) spanishScore++;
        if (englishIndicators.includes(word)) englishScore++;
    });
    // Check for Spanish-specific characters
    if (/[áéíóúñ¿¡]/i.test(text)) {
        spanishScore += 5;
    }
    if (spanishScore > englishScore * 1.5) return 'spanish';
    if (englishScore > spanishScore * 1.5) return 'english';
    return 'unknown';
}
function validateLessonLanguage(data) {
    const contentLang = detectLanguage(data.content);
    // If content is in English and we have a translation, swap them
    if (contentLang === 'english' && data.translation) {
        const translationLang = detectLanguage(data.translation);
        if (translationLang === 'spanish' || translationLang === 'unknown') {
            console.warn('⚠️ Content was in English, swapping with translation');
            return {
                content: data.translation,
                translation: data.content,
                wasSwapped: true
            };
        }
    }
    return {
        ...data,
        wasSwapped: false
    };
}
function validateArticleLanguage(data) {
    const titleLang = detectLanguage(data.title);
    const contentLang = detectLanguage(data.content);
    let wasSwapped = false;
    let result = {
        ...data
    };
    // Swap title if needed
    if (titleLang === 'english' && data.titleTranslation) {
        const translationLang = detectLanguage(data.titleTranslation);
        if (translationLang === 'spanish' || translationLang === 'unknown') {
            console.warn('⚠️ Title was in English, swapping with translation');
            result.title = data.titleTranslation;
            result.titleTranslation = data.title;
            wasSwapped = true;
        }
    }
    // Swap content if needed
    if (contentLang === 'english' && data.contentTranslation) {
        const translationLang = detectLanguage(data.contentTranslation);
        if (translationLang === 'spanish' || translationLang === 'unknown') {
            console.warn('⚠️ Content was in English, swapping with translation');
            result.content = data.contentTranslation;
            result.contentTranslation = data.content;
            wasSwapped = true;
        }
    }
    return {
        ...result,
        wasSwapped
    };
}
function validateVocabWord(word) {
    const spanishLang = detectLanguage(word.spanish);
    const englishLang = detectLanguage(word.english);
    // If spanish field is in English and english field is in Spanish, swap
    if (spanishLang === 'english' && englishLang === 'spanish') {
        console.warn(`⚠️ Vocab word fields were swapped: "${word.spanish}" <-> "${word.english}"`);
        let result = {
            spanish: word.english,
            english: word.spanish,
            wasSwapped: true
        };
        // Also swap examples if present
        if (word.example && word.exampleTranslation) {
            const exampleLang = detectLanguage(word.example);
            const exampleTransLang = detectLanguage(word.exampleTranslation);
            if (exampleLang === 'english' && exampleTransLang === 'spanish') {
                result.example = word.exampleTranslation;
                result.exampleTranslation = word.example;
            } else {
                result.example = word.example;
                result.exampleTranslation = word.exampleTranslation;
            }
        }
        return result;
    }
    return {
        ...word,
        wasSwapped: false
    };
}
}),
"[project]/apps/web/app/api/generate-lesson/route.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "POST",
    ()=>POST
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/server.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$openai$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/lib/openai.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$curriculumLearning$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/lib/curriculumLearning.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$languageValidation$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/lib/languageValidation.ts [app-route] (ecmascript)");
;
;
;
;
async function POST(request) {
    try {
        const { profile, preferences, teachingStrategy, lessons, feedback } = await request.json();
        // Determine optimal difficulty using curriculum learning
        const optimalDifficulty = lessons && feedback ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$curriculumLearning$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["determineOptimalDifficulty"])(lessons, feedback) : {
            targetDifficulty: 2,
            reason: 'Starting at beginner level',
            confidence: 0.5,
            adjustmentType: 'maintain'
        };
        // Build context about what the user likes/dislikes
        const likedTopics = preferences.likedTopics.length > 0 ? `They've loved lessons about: ${preferences.likedTopics.join(', ')}.` : '';
        const dislikedTopics = preferences.dislikedTopics.length > 0 ? `They didn't enjoy lessons about: ${preferences.dislikedTopics.join(', ')}.` : '';
        // AI self-awareness about its strategy
        const strategyContext = teachingStrategy ? `
MY CURRENT TEACHING STRATEGY:
- Difficulty trend: ${teachingStrategy.difficultyTrend}
- Focus topics: ${teachingStrategy.focusTopics.join(', ') || 'none yet'}
- Avoid topics: ${teachingStrategy.avoidTopics.join(', ') || 'none yet'}
- Last updated: ${new Date(teachingStrategy.lastUpdated).toLocaleString()}

CURRICULUM LEARNING RECOMMENDATION:
- Target difficulty: ${optimalDifficulty.targetDifficulty}/5
- Reason: ${optimalDifficulty.reason}
- Adjustment: ${optimalDifficulty.adjustmentType}
- Confidence: ${Math.round(optimalDifficulty.confidence * 100)}%

I'm actively learning what works for ${profile.name} and adjusting my approach based on their performance.
` : `
CURRICULUM LEARNING RECOMMENDATION:
- Target difficulty: ${optimalDifficulty.targetDifficulty}/5
- Reason: ${optimalDifficulty.reason}
`;
        const systemPrompt = `You are a SELF-IMPROVING Spanish teacher who learns and adapts.

You're not just teaching Spanish - you're LEARNING about ${profile.name} and constantly improving your teaching strategy.

${profile.name}'s interests: ${profile.interests.join(', ')}
${likedTopics}
${dislikedTopics}

${strategyContext}

Create a SHORT lesson IN SPANISH (2-3 sentences) that:
1. **MUST be written entirely in Spanish** (the content field)
2. Relates to their interests (prioritize liked topics!)
3. Uses difficulty level ${optimalDifficulty.targetDifficulty}/5 (${optimalDifficulty.reason})
4. Teaches practical vocabulary or phrases they'd actually use
5. Reflects your evolving understanding of what works for them

CRITICAL: The "content" field MUST be in Spanish. Only the "translation" field should be in English.

Difficulty Guide:
- Level 1: Very basic vocabulary, present tense, simple sentences
- Level 2: Common phrases, basic conjugations, short sentences
- Level 3: Multiple tenses, compound sentences, intermediate vocabulary
- Level 4: Complex grammar, idioms, longer passages
- Level 5: Advanced vocabulary, subjunctive mood, nuanced expressions

Also include:
- A natural English translation
- A META-AWARE message explaining:
  * WHY you chose this topic for them
  * HOW you're adapting based on their feedback
  * What curriculum adjustments you're making (${optimalDifficulty.adjustmentType})
  * What you're learning about their preferences

Be self-reflective and show that you're actively improving!

Respond in JSON format:
{
  "content": "Spanish lesson text here",
  "translation": "English translation",
  "topic": "which interest this relates to",
  "type": "vocab/grammar/conversation/story/cultural",
  "difficulty": ${optimalDifficulty.targetDifficulty},
  "aiMessage": "Meta-aware message showing you're learning and adapting"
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
                    content: `Create a new personalized Spanish lesson for ${profile.name}.`
                }
            ],
            response_format: {
                type: 'json_object'
            },
            temperature: 0.8
        });
        const lessonData = JSON.parse(completion.choices[0].message.content || '{}');
        // Validate and fix language if AI returned English instead of Spanish
        const validated = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$languageValidation$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["validateLessonLanguage"])({
            content: lessonData.content,
            translation: lessonData.translation
        });
        if (validated.wasSwapped) {
            console.warn('🔄 Lesson language was swapped - AI returned English in content field');
        }
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            lesson: {
                ...lessonData,
                content: validated.content,
                translation: validated.translation
            },
            aiMessage: lessonData.aiMessage
        });
    } catch (error) {
        console.error('Error generating lesson:', error);
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            error: 'Failed to generate lesson'
        }, {
            status: 500
        });
    }
}
}),
];

//# sourceMappingURL=%5Broot-of-the-server%5D__1134e677._.js.map