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
"[project]/apps/web/lib/articleRecommendation.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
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
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$experienceSignals$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/lib/experienceSignals.ts [app-route] (ecmascript)");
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
    const rankedTopics = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$experienceSignals$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["rankTopicsByExperience"])({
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
"[project]/apps/web/lib/realArticles.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/**
 * REAL ARTICLE FETCHING
 *
 * Fetches actual Spanish articles from real sources and adapts them
 * to user's learning level and preferences using Thompson Sampling
 */ __turbopack_context__.s([
    "CURATED_ARTICLES",
    ()=>CURATED_ARTICLES,
    "SPANISH_SOURCES",
    ()=>SPANISH_SOURCES,
    "analyzeArticleFeatures",
    ()=>analyzeArticleFeatures,
    "getAvailableTopics",
    ()=>getAvailableTopics,
    "getMixedRealArticles",
    ()=>getMixedRealArticles,
    "getRandomRealArticle",
    ()=>getRandomRealArticle,
    "getRealArticlesByTopic",
    ()=>getRealArticlesByTopic,
    "selectBestRealArticle",
    ()=>selectBestRealArticle
]);
const SPANISH_SOURCES = {
    'el-pais': {
        name: 'El País',
        url: 'https://elpais.com',
        rss: 'https://feeds.elpais.com/mrss-s/pages/ep/site/elpais.com/portada',
        difficulty: 4,
        tone: 'formal'
    },
    'bbc-mundo': {
        name: 'BBC Mundo',
        url: 'https://www.bbc.com/mundo',
        rss: 'https://feeds.bbci.co.uk/mundo/rss.xml',
        difficulty: 3,
        tone: 'formal'
    },
    'verne': {
        name: 'Verne (El País)',
        url: 'https://verne.elpais.com',
        difficulty: 3,
        tone: 'casual'
    },
    'univisión': {
        name: 'Univisión',
        url: 'https://www.univision.com',
        difficulty: 3,
        tone: 'casual'
    }
};
const CURATED_ARTICLES = {
    technology: [
        {
            title: 'La inteligencia artificial transforma el aprendizaje de idiomas',
            content: `La tecnología de IA está revolucionando cómo aprendemos idiomas. Los sistemas adaptativos ahora pueden personalizar lecciones en tiempo real, ajustando la dificultad según el rendimiento del estudiante. Aplicaciones modernas utilizan algoritmos de aprendizaje por refuerzo, similares a los que usa Netflix para recomendar películas. Estos sistemas aprenden qué contenido funciona mejor para cada usuario individual, creando una experiencia única de aprendizaje.`,
            source: 'Tech Today',
            url: 'https://example.com/ai-learning',
            topic: 'technology',
            difficulty: 3
        },
        {
            title: 'Nuevos teléfonos con traducción instantánea',
            content: `Los últimos smartphones incluyen traducción en tiempo real. Puedes hablar en español y la otra persona escucha en inglés automáticamente. Esta tecnología usa redes neuronales avanzadas para traducir con precisión natural. Es como tener un intérprete profesional en tu bolsillo.`,
            source: 'Mobile World',
            url: 'https://example.com/translation-phones',
            topic: 'technology',
            difficulty: 2
        }
    ],
    food: [
        {
            title: 'La revolución de la cocina molecular española',
            content: `Chefs españoles están reinventando la gastronomía tradicional. Utilizan técnicas científicas para transformar texturas y sabores. El famoso Ferran Adrià fue pionero con su restaurante El Bulli. Hoy, muchos restaurantes españoles combinan tradición con innovación. Los espumas, geles y esferificaciones se han vuelto comunes en la alta cocina española.`,
            source: 'Gastronomía Hoy',
            url: 'https://example.com/molecular-cuisine',
            topic: 'food',
            difficulty: 4
        },
        {
            title: 'Receta fácil: Tortilla española perfecta',
            content: `La tortilla española es un plato clásico muy simple. Solo necesitas huevos, patatas, cebolla, sal y aceite de oliva. Pela y corta las patatas en rodajas finas. Fríelas con la cebolla hasta que estén tiernas. Bate los huevos, mezcla todo y cocina en la sartén. Dale la vuelta con cuidado. ¡Lista en 30 minutos!`,
            source: 'Cocina Fácil',
            url: 'https://example.com/tortilla-recipe',
            topic: 'food',
            difficulty: 1
        },
        {
            title: 'Tapas españolas: cultura en cada bocado',
            content: `Las tapas son más que comida en España. Representan una forma de vida social. Ir de tapas significa compartir pequeños platos con amigos. Cada región tiene sus especialidades: patatas bravas en Madrid, pan con tomate en Cataluña, jamón en Andalucía. Esta tradición gastronómica combina diversidad culinaria con interacción social.`,
            source: 'Cultura Española',
            url: 'https://example.com/tapas-culture',
            topic: 'food',
            difficulty: 3
        }
    ],
    sports: [
        {
            title: 'El fútbol español domina Europa',
            content: `Los clubes españoles han ganado numerosos títulos europeos. El Real Madrid y el Barcelona son dos de los equipos más exitosos del mundo. La liga española, La Liga, atrae a los mejores jugadores internacionales. El estilo de juego español se caracteriza por el control del balón y el pase preciso. Esta filosofía del "tiki-taka" ha influenciado el fútbol mundial.`,
            source: 'Deporte Total',
            url: 'https://example.com/spanish-football',
            topic: 'sports',
            difficulty: 3
        },
        {
            title: 'Rafael Nadal: el rey de la tierra batida',
            content: `Nadal ha ganado Roland Garros 14 veces. Es considerado el mejor tenista en tierra batida de la historia. Su intensidad y espíritu competitivo son legendarios. Ha inspirado a millones de jóvenes deportistas en España y el mundo. Su rivalidad con Federer y Djokovic ha definido una era dorada del tenis.`,
            source: 'Tenis Mundial',
            url: 'https://example.com/nadal',
            topic: 'sports',
            difficulty: 2
        }
    ],
    travel: [
        {
            title: 'Barcelona: arquitectura y cultura mediterránea',
            content: `Barcelona combina historia antigua con diseño modernista. La Sagrada Familia de Gaudí es el símbolo de la ciudad. El barrio gótico conserva calles medievales estrechas. Las Ramblas bullen de vida día y noche. La ciudad ofrece playas urbanas, gastronomía excepcional y una vibrante vida nocturna. Es uno de los destinos turísticos más populares de Europa.`,
            source: 'Viajes España',
            url: 'https://example.com/barcelona',
            topic: 'travel',
            difficulty: 3
        },
        {
            title: 'Guía rápida: visitando Madrid',
            content: `Madrid es la capital de España. Está en el centro del país. Puedes visitar el Museo del Prado con arte famoso. El Parque del Retiro es perfecto para pasear. La Puerta del Sol es el corazón de la ciudad. Prueba churros con chocolate en San Ginés. El metro es fácil y conecta toda la ciudad. ¡Madrid te espera!`,
            source: 'Turismo Fácil',
            url: 'https://example.com/madrid-guide',
            topic: 'travel',
            difficulty: 1
        }
    ],
    culture: [
        {
            title: 'El flamenco: pasión y tradición andaluza',
            content: `El flamenco es Patrimonio de la Humanidad. Combina cante, baile y guitarra en una expresión artística única. Tiene raíces en culturas gitana, árabe y española. Los tablaos flamencos ofrecen actuaciones íntimas y emocionantes. Grandes artistas como Camarón de la Isla y Paco de Lucía han llevado el flamenco al mundo. Es una experiencia cultural imprescindible en España.`,
            source: 'Cultura Viva',
            url: 'https://example.com/flamenco',
            topic: 'culture',
            difficulty: 4
        },
        {
            title: 'Las fiestas de San Fermín en Pamplona',
            content: `Cada julio, Pamplona celebra San Fermín. La fiesta es famosa por los encierros de toros. Miles de personas corren delante de los toros por las calles. También hay música, bailes y eventos tradicionales. La gente viste de blanco con pañuelos rojos. Es una experiencia única llena de energía y tradición española.`,
            source: 'Fiestas de España',
            url: 'https://example.com/san-fermin',
            topic: 'culture',
            difficulty: 2
        }
    ],
    business: [
        {
            title: 'Startups españolas atraen inversión récord',
            content: `El ecosistema emprendedor español está en auge. Empresas como Cabify, Glovo y Wallapop han alcanzado valoraciones millonarias. Barcelona y Madrid se han convertido en hubs tecnológicos europeos. Los inversores internacionales ven potencial en el talento español. El sector tecnológico español ha generado miles de empleos cualificados en los últimos años.`,
            source: 'Negocios Hoy',
            url: 'https://example.com/startups-spain',
            topic: 'business',
            difficulty: 4
        },
        {
            title: 'Trabajar en España: horarios y cultura laboral',
            content: `La jornada laboral en España suele ser de 9 a 18 horas. Muchas empresas tienen pausa para comer de 14 a 15 horas. El equilibrio vida-trabajo es importante para los españoles. Las vacaciones suelen ser de un mes al año. La cultura laboral valora las relaciones personales y el trabajo en equipo.`,
            source: 'Trabajo y Vida',
            url: 'https://example.com/work-culture',
            topic: 'business',
            difficulty: 2
        }
    ],
    environment: [
        {
            title: 'España lidera energías renovables en Europa',
            content: `España está a la vanguardia de energía solar y eólica. El país tiene condiciones ideales para energía renovable. Parques eólicos en Galicia y plantas solares en Andalucía generan electricidad limpia. El gobierno ha establecido objetivos ambiciosos para reducir emisiones. Para 2030, España planea que el 70% de su electricidad sea renovable.`,
            source: 'Eco España',
            url: 'https://example.com/renewable-energy',
            topic: 'environment',
            difficulty: 4
        },
        {
            title: 'Parques nacionales de España',
            content: `España tiene 16 parques nacionales hermosos. Doñana en Andalucía protege especies únicas. Los Picos de Europa ofrecen montañas impresionantes. Las Islas Atlánticas tienen playas vírgenes. Estos parques conservan la biodiversidad española. Puedes hacer senderismo, observar animales y disfrutar de la naturaleza. Son perfectos para escapadas de fin de semana.`,
            source: 'Naturaleza España',
            url: 'https://example.com/national-parks',
            topic: 'environment',
            difficulty: 2
        }
    ],
    health: [
        {
            title: 'La dieta mediterránea: salud y longevidad',
            content: `La dieta mediterránea es reconocida mundialmente por sus beneficios. Se basa en aceite de oliva, pescado, verduras frescas y frutos secos. Estudios científicos demuestran que reduce enfermedades cardiovasculares. España, junto con Italia y Grecia, ejemplifica este estilo de alimentación. La UNESCO la declaró Patrimonio Cultural Inmaterial. No es solo una dieta, es un estilo de vida saludable.`,
            source: 'Salud y Bienestar',
            url: 'https://example.com/mediterranean-diet',
            topic: 'health',
            difficulty: 3
        }
    ],
    history: [
        {
            title: 'La Alhambra: joya de la arquitectura islámica',
            content: `La Alhambra de Granada es uno de los monumentos más visitados de España. Fue construida durante el reino nazarí en los siglos XIII y XIV. Sus palacios, jardines y fortalezas muestran el esplendor de Al-Ándalus. La decoración con azulejos y las fuentes son espectaculares. Este palacio representa la convivencia de culturas en la España medieval.`,
            source: 'Historia de España',
            url: 'https://example.com/alhambra',
            topic: 'history',
            difficulty: 4
        },
        {
            title: 'Cristóbal Colón y el descubrimiento de América',
            content: `En 1492, Colón salió de España hacia el oeste. Quería llegar a Asia pero encontró América. Los Reyes Católicos, Isabel y Fernando, financiaron su viaje. Colón hizo cuatro viajes al Nuevo Mundo. Este evento cambió la historia mundial para siempre. España comenzó su imperio colonial en América.`,
            source: 'Historia Fácil',
            url: 'https://example.com/columbus',
            topic: 'history',
            difficulty: 2
        }
    ]
};
function getRealArticlesByTopic(topic) {
    const topicKey = topic.toLowerCase();
    const articles = CURATED_ARTICLES[topicKey] || [];
    return articles.map((article, index)=>({
            id: `real-${topicKey}-${index}`,
            title: article.title,
            titleTranslation: '',
            content: article.content,
            contentTranslation: '',
            source: article.source,
            topic: article.topic,
            difficulty: article.difficulty,
            url: article.url,
            features: analyzeArticleFeatures(article.content, article.difficulty)
        }));
}
function analyzeArticleFeatures(content, difficulty) {
    const wordCount = content.split(/\s+/).length;
    // Determine length
    let length;
    if (wordCount < 80) length = 'short';
    else if (wordCount < 150) length = 'medium';
    else length = 'long';
    // Determine tone (heuristic based on vocabulary complexity)
    const hasFormalWords = /utilizan|representa|combina|constituye|establece/i.test(content);
    const hasCasualWords = /fácil|simple|puedes|lista|perfecto/i.test(content);
    let tone;
    if (hasFormalWords && !hasCasualWords) tone = 'formal';
    else if (hasCasualWords && !hasFormalWords) tone = 'casual';
    else tone = difficulty >= 4 ? 'formal' : 'casual';
    // Determine style
    let style;
    if (content.includes('pasos') || content.includes('necesitas') || content.includes('puedes')) {
        style = 'tutorial';
    } else if (content.includes('considero') || content.includes('creo')) {
        style = 'opinion';
    } else if (content.includes('historia') || content.includes('había')) {
        style = 'story';
    } else {
        style = 'news';
    }
    return {
        length,
        tone,
        style,
        visuallyRich: false,
        timeSensitive: false
    };
}
function getAvailableTopics() {
    return Object.keys(CURATED_ARTICLES);
}
function selectBestRealArticle(topic, targetFeatures, difficulty) {
    const articles = getRealArticlesByTopic(topic);
    if (articles.length === 0) return null;
    // Score each article based on feature match
    const scoredArticles = articles.map((article)=>{
        let score = 0;
        // Difficulty match (most important)
        const difficultyDiff = Math.abs(article.difficulty - difficulty);
        score += (5 - difficultyDiff) * 3; // Max 15 points
        // Feature matches
        if (article.features?.length === targetFeatures.length) score += 5;
        if (article.features?.tone === targetFeatures.tone) score += 4;
        if (article.features?.style === targetFeatures.style) score += 3;
        return {
            article,
            score
        };
    });
    // Sort by score and return best match
    scoredArticles.sort((a, b)=>b.score - a.score);
    return scoredArticles[0].article;
}
function getRandomRealArticle(topics) {
    if (topics.length === 0) {
        topics = getAvailableTopics();
    }
    // Pick random topic
    const randomTopic = topics[Math.floor(Math.random() * topics.length)];
    const articles = getRealArticlesByTopic(randomTopic);
    if (articles.length === 0) return null;
    // Pick random article
    return articles[Math.floor(Math.random() * articles.length)];
}
function getMixedRealArticles(count = 5) {
    const allTopics = getAvailableTopics();
    const mixed = [];
    for(let i = 0; i < count; i++){
        const article = getRandomRealArticle(allTopics);
        if (article) mixed.push(article);
    }
    return mixed;
}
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
"[project]/apps/web/app/api/generate-article/route.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "POST",
    ()=>POST
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/server.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$openai$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/lib/openai.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$articleRecommendation$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/lib/articleRecommendation.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$realArticles$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/lib/realArticles.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$curriculumLearning$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/lib/curriculumLearning.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$experienceSignals$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/lib/experienceSignals.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$languageValidation$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/lib/languageValidation.ts [app-route] (ecmascript)");
;
;
;
;
;
;
;
async function POST(request) {
    try {
        const body = await request.json();
        const { profile, preferences, articlePreferences = {}, lessons = [], feedback = [] } = body;
        const lessonHistory = lessons ?? [];
        const feedbackHistory = feedback ?? [];
        const topicPerformance = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$experienceSignals$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["computeTopicPerformance"])(lessonHistory, feedbackHistory);
        const topicInsights = Object.values(topicPerformance).filter((stat)=>stat.total > 0).sort((a, b)=>b.recencyScore - a.recencyScore).slice(0, 3).map((stat)=>`${stat.topic}: ${Math.round(stat.successRate * 100)}% success (${stat.loves}/${stat.total})`);
        const explorationCandidate = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$experienceSignals$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["rankTopicsByExperience"])({
            interests: profile.interests,
            preferences,
            topicPerformance,
            explorationBias: 0.35
        }).find((topic)=>(topicPerformance[topic]?.total ?? 0) < 2);
        // Use Thompson Sampling to select optimal article features
        const optimalFeatures = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$articleRecommendation$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["selectOptimalFeatures"])(articlePreferences, profile, preferences, topicPerformance, lessonHistory.length);
        // Use Curriculum Learning to determine optimal difficulty
        const optimalDifficulty = lessons && feedback ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$curriculumLearning$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["determineOptimalDifficulty"])(lessons, feedback) : {
            targetDifficulty: 2,
            reason: 'Starting at beginner level',
            confidence: 0.5,
            adjustmentType: 'maintain'
        };
        const topic = optimalFeatures.topic;
        // Try to find a real article that matches preferences
        let realArticle = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$realArticles$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["selectBestRealArticle"])(topic, optimalFeatures, optimalDifficulty.targetDifficulty);
        // If no exact match, get a random article on the topic or any topic from interests
        if (!realArticle) {
            realArticle = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$realArticles$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getRandomRealArticle"])([
                topic,
                ...profile.interests
            ]);
        }
        // If we have a real article, translate it and add meta-aware messaging
        if (realArticle) {
            // Translate the real article
            const translationPrompt = `You are translating a REAL Spanish article for ${profile.name}.

ARTICLE TO TRANSLATE:
Title: ${realArticle.title}
Content: ${realArticle.content}

Your task:
1. Translate the title to English
2. Translate the full content to English (natural, readable translation)
3. Explain WHY this article was selected using Thompson Sampling + Curriculum Learning

LEARNED PREFERENCES (Thompson Sampling):
- Preferred length: ${optimalFeatures.length}
- Preferred tone: ${optimalFeatures.tone}
- Preferred style: ${optimalFeatures.style}
- Topic: ${topic} (from ${Object.keys(articlePreferences).length} features analyzed)

CURRICULUM LEARNING:
- Target difficulty: ${optimalDifficulty.targetDifficulty}/5
- Reason: ${optimalDifficulty.reason}
- Current adjustment: ${optimalDifficulty.adjustmentType}

RECENT TOPIC PERFORMANCE SIGNALS:
- ${topicInsights.join('\n- ') || 'Insufficient data yet'}
${explorationCandidate ? `\nEXPLORATION TARGET: ${explorationCandidate} (high interest, low data)\n` : ''}

Respond with JSON:
{
  "titleTranslation": "English translation of title",
  "contentTranslation": "English translation of content",
  "aiMessage": "META-AWARE explanation: Why this REAL article was selected based on Thompson Sampling preferences (${optimalFeatures.length}, ${optimalFeatures.tone}, ${optimalFeatures.style}) and Curriculum Learning (level ${optimalDifficulty.targetDifficulty}). Mention it's a real article and the confidence level based on feature match. Reference exploration-exploitation tradeoff."
}`;
            const completion = await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$openai$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["openai"].chat.completions.create({
                model: 'gpt-4o-mini',
                messages: [
                    {
                        role: 'system',
                        content: translationPrompt
                    },
                    {
                        role: 'user',
                        content: 'Translate this real article and explain the selection.'
                    }
                ],
                response_format: {
                    type: 'json_object'
                },
                temperature: 0.5
            });
            const translation = JSON.parse(completion.choices[0].message.content || '{}');
            // Combine real article with translation
            const data = {
                ...realArticle,
                titleTranslation: translation.titleTranslation,
                contentTranslation: translation.contentTranslation,
                aiMessage: translation.aiMessage,
                features: realArticle.features || (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$realArticles$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["analyzeArticleFeatures"])(realArticle.content, realArticle.difficulty)
            };
            // Validate language (real articles should already be in Spanish, but check anyway)
            const validated = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$languageValidation$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["validateArticleLanguage"])({
                title: data.title,
                titleTranslation: data.titleTranslation,
                content: data.content,
                contentTranslation: data.contentTranslation
            });
            if (validated.wasSwapped) {
                console.warn('🔄 Real article language was swapped - content may have been mislabeled');
            }
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                article: {
                    id: Date.now().toString(),
                    ...data,
                    title: validated.title,
                    titleTranslation: validated.titleTranslation,
                    content: validated.content,
                    contentTranslation: validated.contentTranslation
                },
                aiMessage: data.aiMessage
            });
        }
        // Fallback: Generate article if no real article found
        const systemPrompt = `You are a SELF-IMPROVING Spanish news curator for ${profile.name}.

LEARNED PREFERENCES (Thompson Sampling):
- Length: ${optimalFeatures.length}
- Tone: ${optimalFeatures.tone}
- Style: ${optimalFeatures.style}
- Topic: ${topic}

CURRICULUM LEARNING:
- Target difficulty: ${optimalDifficulty.targetDifficulty}/5
- Reason: ${optimalDifficulty.reason}

RECENT TOPIC PERFORMANCE SIGNALS:
- ${topicInsights.join('\n- ') || 'Insufficient data yet'}
${explorationCandidate ? `\nEXPLORATION TARGET: ${explorationCandidate} (high interest, low data)\n` : ''}

Create a Spanish article matching these preferences.

CRITICAL: "title" and "content" fields MUST be in Spanish. Only "titleTranslation" and "contentTranslation" should be in English.

JSON response:
{
  "title": "Spanish headline (MUST BE IN SPANISH)",
  "titleTranslation": "English headline",
  "content": "Full article in Spanish (MUST BE IN SPANISH)",
  "contentTranslation": "Full English translation",
  "source": "Generated Article",
  "topic": "${topic}",
  "difficulty": ${optimalDifficulty.targetDifficulty},
  "features": {
    "length": "${optimalFeatures.length}",
    "tone": "${optimalFeatures.tone}",
    "style": "${optimalFeatures.style}",
    "visuallyRich": false,
    "timeSensitive": true
  },
  "aiMessage": "META-AWARE: Explain why these features were selected using Thompson Sampling and Curriculum Learning."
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
                    content: `Create an article about ${topic} for ${profile.name}.`
                }
            ],
            response_format: {
                type: 'json_object'
            },
            temperature: 0.9
        });
        const data = JSON.parse(completion.choices[0].message.content || '{}');
        // Validate and fix language
        const validated = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$languageValidation$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["validateArticleLanguage"])({
            title: data.title,
            titleTranslation: data.titleTranslation,
            content: data.content,
            contentTranslation: data.contentTranslation
        });
        if (validated.wasSwapped) {
            console.warn('🔄 Article language was swapped - AI returned English in Spanish fields');
        }
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            article: {
                id: Date.now().toString(),
                ...data,
                title: validated.title,
                titleTranslation: validated.titleTranslation,
                content: validated.content,
                contentTranslation: validated.contentTranslation
            },
            aiMessage: data.aiMessage
        });
    } catch (error) {
        console.error('Error generating article:', error);
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            error: 'Failed to generate article'
        }, {
            status: 500
        });
    }
}
}),
];

//# sourceMappingURL=%5Broot-of-the-server%5D__785c758a._.js.map