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
"[project]/apps/web/app/api/generate-flashcards/route.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "POST",
    ()=>POST
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/server.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$openai$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/lib/openai.ts [app-route] (ecmascript)");
;
;
async function POST(request) {
    try {
        const { profile, preferences, existingFlashcards } = await request.json();
        // Pick a topic the user loves or one of their interests
        const topic = preferences.likedTopics.length > 0 ? preferences.likedTopics[Math.floor(Math.random() * preferences.likedTopics.length)] : profile.interests[Math.floor(Math.random() * profile.interests.length)];
        const seenWords = Array.isArray(existingFlashcards) ? Array.from(new Set(existingFlashcards.map((word)=>typeof word === 'string' ? word.trim().toLowerCase() : '').filter(Boolean))) : [];
        const avoidList = seenWords.slice(-80); // keep prompt concise
        const avoidanceInstructions = avoidList.length > 0 ? `Avoid repeating any of these Spanish words/phrases the learner has already studied:
- ${avoidList.join('\n- ')}

If you accidentally repeat one, replace it with a different, still beginner-friendly option.` : 'Make sure each flashcard teaches a distinct new Spanish word or phrase.';
        const systemPrompt = `You are creating Spanish flashcards for ${profile.name}.

Topic: ${topic}

Create 8-10 flashcard pairs for essential Spanish words/phrases related to "${topic}".

${avoidanceInstructions}

Each flashcard should be:
- Practical and useful
- Appropriate for beginners
- Something they'd actually say in conversation

CRITICAL: The "spanish" field MUST be in Spanish. Only "english" field should be in English.

Respond in JSON format:
{
  "flashcards": [
    {
      "spanish": "Spanish word or short phrase (MUST BE IN SPANISH)",
      "english": "English translation",
      "topic": "${topic}"
    }
  ],
  "aiMessage": "Brief friendly message about practicing these flashcards"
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
                    content: `Create flashcards about ${topic}.`
                }
            ],
            response_format: {
                type: 'json_object'
            },
            temperature: 0.7
        });
        const data = JSON.parse(completion.choices[0].message.content || '{}');
        // Add spaced repetition fields
        const now = new Date();
        const flashcardsWithSR = (data.flashcards ?? []).map((card, index)=>({
                id: `${Date.now()}-${index}`,
                spanish: card.spanish,
                english: card.english,
                topic: card.topic,
                nextReview: now,
                interval: 1,
                easeFactor: 2.5,
                reviewCount: 0
            }));
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            flashcards: flashcardsWithSR,
            aiMessage: data.aiMessage
        });
    } catch (error) {
        console.error('Error generating flashcards:', error);
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            error: 'Failed to generate flashcards'
        }, {
            status: 500
        });
    }
}
}),
];

//# sourceMappingURL=%5Broot-of-the-server%5D__fbf93c63._.js.map