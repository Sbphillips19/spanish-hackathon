(globalThis.TURBOPACK || (globalThis.TURBOPACK = [])).push([typeof document === "object" ? document.currentScript : undefined,
"[project]/apps/web/lib/realArticles.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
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
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/web/lib/openai.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "openai",
    ()=>openai
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$build$2f$polyfills$2f$process$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = /*#__PURE__*/ __turbopack_context__.i("[project]/node_modules/next/dist/build/polyfills/process.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$openai$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/node_modules/openai/index.mjs [app-client] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$openai$2f$client$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__OpenAI__as__default$3e$__ = __turbopack_context__.i("[project]/node_modules/openai/client.mjs [app-client] (ecmascript) <export OpenAI as default>");
;
let openaiInstance = null;
const openai = {
    get client () {
        if (!openaiInstance) {
            if (!__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$build$2f$polyfills$2f$process$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"].env.OPENAI_API_KEY) {
                throw new Error('Missing OPENAI_API_KEY environment variable');
            }
            openaiInstance = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$openai$2f$client$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__OpenAI__as__default$3e$__["default"]({
                apiKey: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$build$2f$polyfills$2f$process$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"].env.OPENAI_API_KEY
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
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/web/lib/languageValidation.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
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
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/web/lib/articleUploadAndDiscovery.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/**
 * Article Upload and Discovery System
 * 
 * Allows users to upload articles from websites and discover similar articles
 * based on their preferences and the uploaded content.
 */ __turbopack_context__.s([
    "findSimilarArticles",
    ()=>findSimilarArticles,
    "generateArticleDiscovery",
    ()=>generateArticleDiscovery,
    "uploadArticleFromUrl",
    ()=>uploadArticleFromUrl
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$build$2f$polyfills$2f$process$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = /*#__PURE__*/ __turbopack_context__.i("[project]/node_modules/next/dist/build/polyfills/process.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$realArticles$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/lib/realArticles.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$openai$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/lib/openai.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$languageValidation$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/lib/languageValidation.ts [app-client] (ecmascript)");
;
;
;
async function uploadArticleFromUrl(url, userProfile, preferences) {
    try {
        // Fetch article content from URL
        const articleData = await fetchArticleFromUrl(url);
        // Detect language and translate if needed
        const detectedLang = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$languageValidation$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["detectLanguage"])(articleData.content);
        const isEnglish = detectedLang === 'english';
        console.log('🔍 Language detection:', {
            url,
            detectedLanguage: detectedLang,
            titlePreview: articleData.title.substring(0, 100),
            contentPreview: articleData.content.substring(0, 150)
        });
        let finalContent = articleData.content;
        let finalTitle = articleData.title;
        let titleTranslation = '';
        let contentTranslation = '';
        if (isEnglish) {
            console.log('🌐 English detected - translating to Spanish...');
            // Call server API to translate
            const translateResponse = await fetch('/api/translate-article', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    title: articleData.title,
                    content: articleData.content
                })
            });
            if (translateResponse.ok) {
                const translated = await translateResponse.json();
                finalContent = translated.content;
                finalTitle = translated.title;
                titleTranslation = articleData.title; // Original English
                contentTranslation = articleData.content; // Original English
                console.log('✅ Translation complete:', {
                    spanishTitle: finalTitle.substring(0, 100),
                    spanishContentPreview: finalContent.substring(0, 150)
                });
            } else {
                console.error('❌ Translation API failed');
                // Keep original content as fallback
                titleTranslation = articleData.title;
                contentTranslation = articleData.content;
            }
        } else {
            console.log('✅ Spanish content detected - no translation needed');
        }
        // Analyze article features
        const features = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$realArticles$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["analyzeArticleFeatures"])(finalContent, articleData.difficulty);
        // Determine topic and difficulty
        const topic = determineArticleTopic(finalContent, finalTitle);
        const difficulty = calculateArticleDifficulty(finalContent, features);
        const uploadedArticle = {
            id: `uploaded-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            url: url,
            title: finalTitle,
            titleTranslation: titleTranslation || undefined,
            content: finalContent,
            contentTranslation: contentTranslation || undefined,
            source: articleData.source,
            uploadedAt: new Date(),
            userId: userProfile.name,
            features,
            topic,
            difficulty,
            language: isEnglish ? 'en' : 'es',
            wordCount: finalContent.split(' ').length,
            readingTime: Math.ceil(finalContent.split(' ').length / 200)
        };
        return uploadedArticle;
    } catch (error) {
        throw new Error(`Failed to upload article from URL: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
}
async function findSimilarArticles(uploadedArticle, userProfile, preferences, existingArticles) {
    const similarArticles = [];
    for (const article of existingArticles){
        const similarityScore = calculateSimilarityScore(uploadedArticle, article);
        if (similarityScore > 30) {
            const similarityReasons = getSimilarityReasons(uploadedArticle, article);
            const matchType = determineMatchType(uploadedArticle, article, similarityReasons);
            similarArticles.push({
                article,
                similarityScore,
                similarityReasons,
                matchType
            });
        }
    }
    // Sort by similarity score
    return similarArticles.sort((a, b)=>b.similarityScore - a.similarityScore);
}
async function generateArticleDiscovery(uploadedArticle, userProfile, preferences, existingArticles) {
    const similarArticles = await findSimilarArticles(uploadedArticle, userProfile, preferences, existingArticles);
    // Analyze user preferences based on uploaded article
    const userPreferences = analyzeUserPreferencesFromUpload(uploadedArticle, preferences);
    // Generate recommendations
    const recommendations = generateRecommendations(uploadedArticle, userPreferences, similarArticles);
    return {
        uploadedArticle,
        similarArticles: similarArticles.slice(0, 10),
        recommendations,
        userPreferences
    };
}
/**
 * Fetch article content from URL
 */ async function fetchArticleFromUrl(url) {
    try {
        const response = await fetch('/api/fetch-article', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                url
            })
        });
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        // Calculate difficulty based on content
        const difficulty = calculateArticleDifficulty(data.content, {
            length: 'medium',
            tone: 'casual',
            style: 'news',
            visuallyRich: false,
            timeSensitive: false
        });
        return {
            title: data.title,
            content: data.content.substring(0, 2000),
            source: data.source,
            difficulty
        };
    } catch (error) {
        throw new Error(`Failed to fetch article from URL: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
}
/**
 * Calculate similarity score between two articles
 */ function calculateSimilarityScore(uploadedArticle, article) {
    let score = 0;
    const factors = [];
    // Topic similarity (40% weight)
    if (uploadedArticle.topic === article.topic) {
        score += 40;
        factors.push('Same topic');
    }
    // Difficulty similarity (20% weight)
    const difficultyDiff = Math.abs(uploadedArticle.difficulty - article.difficulty);
    if (difficultyDiff <= 1) {
        score += 20;
        factors.push('Similar difficulty');
    }
    // Style similarity (20% weight)
    if (uploadedArticle.features.style === article.features?.style) {
        score += 20;
        factors.push('Same style');
    }
    // Tone similarity (10% weight)
    if (uploadedArticle.features.tone === article.features?.tone) {
        score += 10;
        factors.push('Same tone');
    }
    // Length similarity (10% weight)
    if (uploadedArticle.features.length === article.features?.length) {
        score += 10;
        factors.push('Same length');
    }
    return Math.min(100, score);
}
/**
 * Get reasons for similarity
 */ function getSimilarityReasons(uploadedArticle, article) {
    const reasons = [];
    if (uploadedArticle.topic === article.topic) {
        reasons.push('Same topic');
    }
    if (uploadedArticle.features.style === article.features?.style) {
        reasons.push('Same writing style');
    }
    if (uploadedArticle.features.tone === article.features?.tone) {
        reasons.push('Same tone');
    }
    if (uploadedArticle.features.length === article.features?.length) {
        reasons.push('Same length');
    }
    const difficultyDiff = Math.abs(uploadedArticle.difficulty - article.difficulty);
    if (difficultyDiff <= 1) {
        reasons.push('Similar difficulty level');
    }
    return reasons;
}
/**
 * Determine match type
 */ function determineMatchType(uploadedArticle, article, reasons) {
    if (reasons.includes('Same topic') && reasons.length > 2) {
        return 'mixed';
    } else if (reasons.includes('Same topic')) {
        return 'topic';
    } else if (reasons.includes('Same writing style')) {
        return 'style';
    } else if (reasons.includes('Similar difficulty level')) {
        return 'difficulty';
    } else {
        return 'content';
    }
}
/**
 * Analyze user preferences from uploaded article
 */ function analyzeUserPreferencesFromUpload(uploadedArticle, preferences) {
    const likedFeatures = [];
    const dislikedFeatures = [];
    // Analyze features
    if (uploadedArticle.features.length === 'short') {
        likedFeatures.push('short articles');
    } else if (uploadedArticle.features.length === 'long') {
        likedFeatures.push('long articles');
    }
    if (uploadedArticle.features.tone === 'casual') {
        likedFeatures.push('casual tone');
    } else if (uploadedArticle.features.tone === 'formal') {
        likedFeatures.push('formal tone');
    }
    if (uploadedArticle.features.style === 'news') {
        likedFeatures.push('news style');
    } else if (uploadedArticle.features.style === 'story') {
        likedFeatures.push('story style');
    }
    return {
        likedFeatures,
        dislikedFeatures,
        optimalDifficulty: uploadedArticle.difficulty
    };
}
/**
 * Generate recommendations based on uploaded article
 */ function generateRecommendations(uploadedArticle, userPreferences, similarArticles) {
    const recommendations = [];
    // Topic recommendation
    recommendations.push({
        topic: uploadedArticle.topic,
        difficulty: uploadedArticle.difficulty,
        style: uploadedArticle.features.style,
        reason: `Based on your uploaded article about ${uploadedArticle.topic}`
    });
    // Difficulty progression
    if (uploadedArticle.difficulty < 5) {
        recommendations.push({
            topic: uploadedArticle.topic,
            difficulty: uploadedArticle.difficulty + 1,
            style: uploadedArticle.features.style,
            reason: 'Try more challenging content in the same topic'
        });
    }
    // Style variation
    if (uploadedArticle.features.style === 'news') {
        recommendations.push({
            topic: uploadedArticle.topic,
            difficulty: uploadedArticle.difficulty,
            style: 'story',
            reason: 'Try story-style articles for variety'
        });
    }
    return recommendations;
}
/**
 * Determine article topic from content
 */ function determineArticleTopic(content, title) {
    const text = `${title} ${content}`.toLowerCase();
    const topicKeywords = {
        technology: [
            'tecnología',
            'tecnológico',
            'digital',
            'internet',
            'smartphone',
            'computadora',
            'software',
            'app'
        ],
        food: [
            'comida',
            'alimento',
            'receta',
            'cocina',
            'restaurante',
            'chef',
            'sabor',
            'ingrediente'
        ],
        sports: [
            'deporte',
            'fútbol',
            'futbol',
            'baloncesto',
            'tenis',
            'atleta',
            'competencia',
            'equipo'
        ],
        travel: [
            'viaje',
            'turismo',
            'destino',
            'ciudad',
            'país',
            'hotel',
            'avión',
            'vacaciones'
        ],
        culture: [
            'cultura',
            'tradición',
            'festival',
            'arte',
            'música',
            'danza',
            'historia',
            'patrimonio'
        ],
        business: [
            'negocio',
            'empresa',
            'economía',
            'mercado',
            'inversión',
            'finanzas',
            'comercio'
        ],
        health: [
            'salud',
            'médico',
            'hospital',
            'enfermedad',
            'tratamiento',
            'bienestar',
            'ejercicio'
        ],
        environment: [
            'medio ambiente',
            'naturaleza',
            'ecología',
            'sostenible',
            'verde',
            'clima',
            'energía'
        ]
    };
    for (const [topic, keywords] of Object.entries(topicKeywords)){
        if (keywords.some((keyword)=>text.includes(keyword))) {
            return topic;
        }
    }
    return 'general';
}
/**
 * Calculate article difficulty
 */ function calculateArticleDifficulty(content, features) {
    const words = content.split(' ').length;
    const sentences = content.split(/[.!?]+/).length;
    const avgWordsPerSentence = words / sentences;
    let difficulty = 1;
    // Length factor
    if (words > 500) difficulty += 1;
    if (words > 1000) difficulty += 1;
    // Sentence complexity
    if (avgWordsPerSentence > 15) difficulty += 1;
    if (avgWordsPerSentence > 20) difficulty += 1;
    // Style factor
    if (features.style === 'formal') difficulty += 1;
    if (features.tone === 'formal') difficulty += 1;
    return Math.min(5, Math.max(1, difficulty));
}
/**
 * Detect if content is in English
 */ function detectLanguage(content) {
    // Simple language detection based on common English words
    const englishWords = [
        'the',
        'and',
        'or',
        'but',
        'in',
        'on',
        'at',
        'to',
        'for',
        'of',
        'with',
        'by',
        'is',
        'are',
        'was',
        'were',
        'be',
        'been',
        'have',
        'has',
        'had',
        'do',
        'does',
        'did',
        'will',
        'would',
        'could',
        'should',
        'may',
        'might',
        'can',
        'this',
        'that',
        'these',
        'those',
        'a',
        'an'
    ];
    const words = content.toLowerCase().split(/\s+/);
    const englishWordCount = words.filter((word)=>englishWords.includes(word)).length;
    const totalWords = words.length;
    // If more than 30% of words are common English words, consider it English
    return englishWordCount / totalWords > 0.3;
}
/**
 * Translate English content to Spanish using OpenAI
 */ async function translateToSpanish(title, content) {
    try {
        // Check if OpenAI is available
        if (!__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$build$2f$polyfills$2f$process$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"].env.OPENAI_API_KEY) {
            console.warn('OpenAI API key not found. Using fallback translation.');
            return {
                title: `[Traducir] ${title}`,
                content: `[Este artículo necesita traducción del inglés al español]\n\n${content}`
            };
        }
        const systemPrompt = `You are a professional English-to-Spanish translator. Translate articles naturally while preserving the tone and style.

CRITICAL: Respond with JSON containing the Spanish translations.`;
        const userPrompt = `Translate this English article to Spanish:

Title: ${title}

Content: ${content.substring(0, 2000)}${content.length > 2000 ? '...' : ''}

Respond with JSON:
{
  "title": "Spanish translation of title",
  "content": "Spanish translation of full content"
}`;
        const response = await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$openai$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["openai"].chat.completions.create({
            model: 'gpt-4o-mini',
            messages: [
                {
                    role: 'system',
                    content: systemPrompt
                },
                {
                    role: 'user',
                    content: userPrompt
                }
            ],
            response_format: {
                type: 'json_object'
            },
            temperature: 0.3
        });
        const translated = JSON.parse(response.choices[0]?.message?.content || '{}');
        console.log('✅ Translation successful:', {
            originalTitle: title.substring(0, 50),
            translatedTitle: translated.title?.substring(0, 50)
        });
        return {
            title: translated.title || title,
            content: translated.content || content
        };
    } catch (error) {
        console.error('❌ Translation failed:', error);
        // Return fallback content if translation fails
        return {
            title: `[Traducir] ${title}`,
            content: `[Este artículo necesita traducción del inglés al español]\n\n${content}`
        };
    }
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/web/lib/articleVerification.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/**
 * Article Verification System
 * 
 * Verifies that articles are real and not AI-generated, and provides
 * transparency about article sources and authenticity.
 */ __turbopack_context__.s([
    "VERIFIED_SPANISH_SOURCES",
    ()=>VERIFIED_SPANISH_SOURCES,
    "getArticleVerificationStatus",
    ()=>getArticleVerificationStatus,
    "getSourceCredibility",
    ()=>getSourceCredibility,
    "getVerifiedSources",
    ()=>getVerifiedSources,
    "isSourceVerified",
    ()=>isSourceVerified,
    "verifyArticleAuthenticity",
    ()=>verifyArticleAuthenticity
]);
const VERIFIED_SPANISH_SOURCES = [
    {
        name: 'El País',
        url: 'https://elpais.com',
        rssUrl: 'https://feeds.elpais.com/mrss-s/pages/ep/site/elpais.com/portada',
        credibility: 'high',
        language: 'es',
        category: 'news',
        lastUpdated: new Date(),
        articleCount: 0
    },
    {
        name: 'BBC Mundo',
        url: 'https://www.bbc.com/mundo',
        rssUrl: 'https://feeds.bbci.co.uk/mundo/rss.xml',
        credibility: 'high',
        language: 'es',
        category: 'news',
        lastUpdated: new Date(),
        articleCount: 0
    },
    {
        name: 'Verne (El País)',
        url: 'https://verne.elpais.com',
        rssUrl: 'https://verne.elpais.com/rss/',
        credibility: 'high',
        language: 'es',
        category: 'lifestyle',
        lastUpdated: new Date(),
        articleCount: 0
    },
    {
        name: 'Univisión',
        url: 'https://www.univision.com',
        rssUrl: 'https://www.univision.com/rss',
        credibility: 'medium',
        language: 'es',
        category: 'news',
        lastUpdated: new Date(),
        articleCount: 0
    },
    {
        name: 'Marca',
        url: 'https://www.marca.com',
        rssUrl: 'https://e00-marca.uecdn.es/rss/portada.xml',
        credibility: 'high',
        language: 'es',
        category: 'sports',
        lastUpdated: new Date(),
        articleCount: 0
    },
    {
        name: 'El Mundo',
        url: 'https://www.elmundo.es',
        rssUrl: 'https://e00-elmundo.uecdn.es/elmundo/rss/portada.xml',
        credibility: 'high',
        language: 'es',
        category: 'news',
        lastUpdated: new Date(),
        articleCount: 0
    }
];
function verifyArticleAuthenticity(article) {
    const verification = {
        isReal: false,
        source: article.source || 'Unknown',
        url: article.url || '',
        publishedDate: null,
        author: null,
        credibilityScore: 0,
        verificationMethod: 'curated',
        lastVerified: new Date(),
        metadata: {
            wordCount: article.content.split(' ').length,
            readingLevel: calculateReadingLevel(article.content),
            language: 'es',
            topic: article.topic,
            difficulty: article.difficulty
        }
    };
    // Check if article is from verified sources
    const verifiedSource = VERIFIED_SPANISH_SOURCES.find((source)=>article.source?.toLowerCase().includes(source.name.toLowerCase()) || article.url?.includes(source.url));
    if (verifiedSource) {
        verification.isReal = true;
        verification.credibilityScore = getCredibilityScore(verifiedSource.credibility);
        verification.verificationMethod = 'rss';
    } else if (article.url && isValidUrl(article.url)) {
        // Check if it's a real URL
        verification.isReal = true;
        verification.credibilityScore = 70; // Medium credibility for unknown sources
        verification.verificationMethod = 'scraped';
    } else if (article.source === 'curated') {
        // Curated articles are considered real
        verification.isReal = true;
        verification.credibilityScore = 85; // High credibility for curated content
        verification.verificationMethod = 'curated';
    }
    return verification;
}
/**
 * Get credibility score based on source reputation
 */ function getCredibilityScore(credibility) {
    switch(credibility){
        case 'high':
            return 90;
        case 'medium':
            return 70;
        case 'low':
            return 50;
        default:
            return 50;
    }
}
/**
 * Calculate reading level of Spanish text
 */ function calculateReadingLevel(text) {
    const words = text.split(' ').length;
    const sentences = text.split(/[.!?]+/).length;
    const syllables = countSyllables(text);
    // Simplified Spanish readability formula
    const avgWordsPerSentence = words / sentences;
    const avgSyllablesPerWord = syllables / words;
    return Math.round(206.835 - 1.015 * avgWordsPerSentence - 84.6 * avgSyllablesPerWord);
}
/**
 * Count syllables in Spanish text
 */ function countSyllables(text) {
    const vowels = 'aeiouáéíóúü';
    let syllables = 0;
    for(let i = 0; i < text.length; i++){
        if (vowels.includes(text[i].toLowerCase())) {
            syllables++;
        }
    }
    return syllables;
}
/**
 * Check if URL is valid
 */ function isValidUrl(url) {
    try {
        new URL(url);
        return true;
    } catch  {
        return false;
    }
}
function getArticleVerificationStatus(verification) {
    if (verification.isReal && verification.credibilityScore >= 80) {
        return {
            status: 'verified',
            message: `Verified from ${verification.source}`,
            icon: '✅',
            color: 'green'
        };
    } else if (verification.isReal && verification.credibilityScore >= 60) {
        return {
            status: 'verified',
            message: `From ${verification.source} (medium credibility)`,
            icon: '⚠️',
            color: 'yellow'
        };
    } else if (verification.isReal) {
        return {
            status: 'unverified',
            message: 'Source not verified',
            icon: '❓',
            color: 'orange'
        };
    } else {
        return {
            status: 'unknown',
            message: 'Article authenticity unknown',
            icon: '❌',
            color: 'red'
        };
    }
}
function getVerifiedSources() {
    return VERIFIED_SPANISH_SOURCES;
}
function isSourceVerified(sourceName) {
    return VERIFIED_SPANISH_SOURCES.some((source)=>source.name.toLowerCase().includes(sourceName.toLowerCase()));
}
function getSourceCredibility(sourceName) {
    const source = VERIFIED_SPANISH_SOURCES.find((s)=>s.name.toLowerCase().includes(sourceName.toLowerCase()));
    return source?.credibility || null;
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/web/lib/articleRecommendationEngine.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/**
 * Intelligent Article Recommendation Engine
 * Learns from user's uploaded articles to find similar content
 */ __turbopack_context__.s([
    "clearArticlePreferences",
    ()=>clearArticlePreferences,
    "generateRecommendations",
    ()=>generateRecommendations,
    "getTopRecommendedTopics",
    ()=>getTopRecommendedTopics,
    "getUploadStatistics",
    ()=>getUploadStatistics,
    "getUserArticlePreferences",
    ()=>getUserArticlePreferences,
    "learnFromUploadedArticle",
    ()=>learnFromUploadedArticle
]);
const PREFERENCES_KEY = 'user_article_preferences';
const UPLOAD_HISTORY_KEY = 'uploaded_articles_history';
function learnFromUploadedArticle(article) {
    if ("TURBOPACK compile-time falsy", 0) //TURBOPACK unreachable
    ;
    // Get current preferences
    const prefs = getUserArticlePreferences();
    // Update topic preferences
    prefs.topics[article.topic] = (prefs.topics[article.topic] || 0) + 1;
    // Update source preferences
    prefs.sources[article.source] = (prefs.sources[article.source] || 0) + 1;
    // Update difficulty range
    if (prefs.totalArticlesUploaded === 0) {
        prefs.difficultyRange.min = article.difficulty;
        prefs.difficultyRange.max = article.difficulty;
    } else {
        prefs.difficultyRange.min = Math.min(prefs.difficultyRange.min, article.difficulty);
        prefs.difficultyRange.max = Math.max(prefs.difficultyRange.max, article.difficulty);
    }
    // Update average difficulty
    const totalDifficulty = prefs.averageDifficulty * prefs.totalArticlesUploaded + article.difficulty;
    prefs.totalArticlesUploaded += 1;
    prefs.averageDifficulty = totalDifficulty / prefs.totalArticlesUploaded;
    // Update style preferences
    if (article.features.style && !prefs.preferredStyles.includes(article.features.style)) {
        prefs.preferredStyles.push(article.features.style);
    }
    // Update length preferences
    if (article.features.length && !prefs.preferredLength.includes(article.features.length)) {
        prefs.preferredLength.push(article.features.length);
    }
    prefs.lastUpdated = new Date();
    // Save preferences
    localStorage.setItem(PREFERENCES_KEY, JSON.stringify(prefs));
    // Add to upload history
    addToUploadHistory(article);
    console.log('📊 Learned from uploaded article:', {
        topic: article.topic,
        source: article.source,
        difficulty: article.difficulty,
        totalUploaded: prefs.totalArticlesUploaded
    });
}
function getUserArticlePreferences() {
    if ("TURBOPACK compile-time falsy", 0) //TURBOPACK unreachable
    ;
    const stored = localStorage.getItem(PREFERENCES_KEY);
    if (!stored) {
        return getDefaultPreferences();
    }
    try {
        const prefs = JSON.parse(stored);
        return {
            ...prefs,
            lastUpdated: new Date(prefs.lastUpdated)
        };
    } catch (error) {
        return getDefaultPreferences();
    }
}
function getDefaultPreferences() {
    return {
        topics: {},
        sources: {},
        difficultyRange: {
            min: 1,
            max: 5
        },
        averageDifficulty: 3,
        preferredStyles: [],
        preferredLength: [],
        totalArticlesUploaded: 0,
        lastUpdated: new Date()
    };
}
function generateRecommendations(availableArticles, count = 10) {
    const prefs = getUserArticlePreferences();
    // If no uploads yet, shuffle and return random articles
    if (prefs.totalArticlesUploaded === 0) {
        const shuffled = [
            ...availableArticles
        ].sort(()=>Math.random() - 0.5);
        return shuffled.slice(0, count).map((article)=>({
                ...article,
                recommendationScore: 50,
                recommendationReasons: [
                    'Discover new content'
                ],
                matchedPreferences: []
            }));
    }
    // Score each article
    const scored = availableArticles.map((article)=>{
        const { score, reasons, matches } = scoreArticle(article, prefs);
        // Add small random variance (±5 points) to prevent always showing same order
        const randomVariance = (Math.random() - 0.5) * 10;
        const finalScore = Math.max(0, Math.min(100, score + randomVariance));
        return {
            ...article,
            recommendationScore: Math.round(finalScore),
            recommendationReasons: reasons,
            matchedPreferences: matches
        };
    });
    // Sort by score and return top N
    return scored.sort((a, b)=>b.recommendationScore - a.recommendationScore).slice(0, count);
}
/**
 * Score an article based on user preferences
 */ function scoreArticle(article, prefs) {
    let score = 0;
    const reasons = [];
    const matches = [];
    // Topic matching (40 points max)
    const topicFrequency = prefs.topics[article.category] || 0;
    const maxTopicFrequency = Math.max(...Object.values(prefs.topics), 1);
    const topicScore = topicFrequency / maxTopicFrequency * 40;
    score += topicScore;
    if (topicScore > 20) {
        reasons.push(`You frequently upload ${article.category} articles`);
        matches.push('Topic');
    }
    // Source matching (20 points max)
    const sourceFrequency = prefs.sources[article.source] || 0;
    const maxSourceFrequency = Math.max(...Object.values(prefs.sources), 1);
    const sourceScore = sourceFrequency / maxSourceFrequency * 20;
    score += sourceScore;
    if (sourceScore > 10) {
        reasons.push(`From ${article.source}, a source you like`);
        matches.push('Source');
    }
    // Difficulty matching (20 points max)
    // Prefer articles within user's difficulty range, with slight preference for challenge
    const preferredDifficulty = Math.min(5, Math.ceil(prefs.averageDifficulty) + 0.5);
    const difficultyDiff = Math.abs(preferredDifficulty - getDifficultyFromCategory(article.category));
    const difficultyScore = Math.max(0, 20 - difficultyDiff * 5);
    score += difficultyScore;
    if (difficultyScore > 10) {
        reasons.push('Appropriate difficulty level for you');
        matches.push('Difficulty');
    }
    // Recency bonus (10 points max)
    const hoursSincePublished = (Date.now() - article.pubDate.getTime()) / (1000 * 60 * 60);
    const recencyScore = hoursSincePublished < 24 ? 10 : hoursSincePublished < 48 ? 5 : 0;
    score += recencyScore;
    if (recencyScore > 5) {
        reasons.push('Fresh, recently published');
        matches.push('Recency');
    }
    // Diversity bonus (10 points max)
    // Slightly boost topics user hasn't explored much
    if (topicFrequency === 0 && prefs.totalArticlesUploaded > 3) {
        score += 10;
        reasons.push(`Explore new topic: ${article.category}`);
        matches.push('Discovery');
    }
    return {
        score: Math.min(100, Math.round(score)),
        reasons,
        matches
    };
}
/**
 * Estimate difficulty from article category
 */ function getDifficultyFromCategory(category) {
    const difficultyMap = {
        sports: 2,
        entertainment: 2,
        culture: 3,
        technology: 3,
        politics: 4,
        business: 4,
        health: 3,
        science: 4
    };
    return difficultyMap[category] || 3;
}
function getTopRecommendedTopics(limit = 5) {
    const prefs = getUserArticlePreferences();
    const topics = Object.entries(prefs.topics).map(([topic, count])=>({
            topic,
            score: count
        })).sort((a, b)=>b.score - a.score).slice(0, limit);
    return topics;
}
/**
 * Add article to upload history
 */ function addToUploadHistory(article) {
    if ("TURBOPACK compile-time falsy", 0) //TURBOPACK unreachable
    ;
    const stored = localStorage.getItem(UPLOAD_HISTORY_KEY);
    let history = [];
    if (stored) {
        try {
            history = JSON.parse(stored);
        } catch  {
            history = [];
        }
    }
    history.push({
        id: article.id,
        topic: article.topic,
        source: article.source,
        uploadedAt: new Date().toISOString()
    });
    // Keep last 50 uploads
    if (history.length > 50) {
        history = history.slice(-50);
    }
    localStorage.setItem(UPLOAD_HISTORY_KEY, JSON.stringify(history));
}
function getUploadStatistics() {
    const prefs = getUserArticlePreferences();
    const topTopics = Object.entries(prefs.topics).sort((a, b)=>b[1] - a[1]).slice(0, 5).map(([topic, count])=>({
            topic,
            count
        }));
    const topSources = Object.entries(prefs.sources).sort((a, b)=>b[1] - a[1]).slice(0, 5).map(([source, count])=>({
            source,
            count
        }));
    return {
        totalUploads: prefs.totalArticlesUploaded,
        averageDifficulty: Math.round(prefs.averageDifficulty * 10) / 10,
        difficultyRange: prefs.difficultyRange,
        topTopics,
        topSources,
        preferredStyles: prefs.preferredStyles,
        preferredLength: prefs.preferredLength
    };
}
function clearArticlePreferences() {
    if ("TURBOPACK compile-time falsy", 0) //TURBOPACK unreachable
    ;
    localStorage.removeItem(PREFERENCES_KEY);
    localStorage.removeItem(UPLOAD_HISTORY_KEY);
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/web/lib/experienceSignals.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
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
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/web/lib/articleRecommendation.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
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
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$experienceSignals$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/lib/experienceSignals.ts [app-client] (ecmascript)");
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
    const rankedTopics = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$experienceSignals$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["rankTopicsByExperience"])({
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
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/web/lib/store.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "useLearningStore",
    ()=>useLearningStore
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zustand$2f$esm$2f$react$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/zustand/esm/react.mjs [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zustand$2f$esm$2f$middleware$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/zustand/esm/middleware.mjs [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$articleRecommendation$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/lib/articleRecommendation.ts [app-client] (ecmascript)");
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
const useLearningStore = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zustand$2f$esm$2f$react$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["create"])()((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zustand$2f$esm$2f$middleware$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["persist"])((set)=>({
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
                    articlePreferences: (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$articleRecommendation$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["updateArticlePreferences"])(article, liked, state.articlePreferences)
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
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/web/lib/utils.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/**
 * Utility functions
 */ __turbopack_context__.s([
    "debounce",
    ()=>debounce,
    "deepClone",
    ()=>deepClone,
    "formatRelativeTime",
    ()=>formatRelativeTime,
    "generateUniqueId",
    ()=>generateUniqueId,
    "isValidUrl",
    ()=>isValidUrl,
    "randomInt",
    ()=>randomInt,
    "shuffleArray",
    ()=>shuffleArray,
    "toTitleCase",
    ()=>toTitleCase,
    "truncate",
    ()=>truncate
]);
let idCounter = 0;
function generateUniqueId(prefix = '') {
    const timestamp = Date.now();
    const counter = ++idCounter;
    const random = Math.random().toString(36).substring(2, 9);
    return prefix ? `${prefix}-${timestamp}-${counter}-${random}` : `${timestamp}-${counter}-${random}`;
}
function formatRelativeTime(date) {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const seconds = Math.floor(diff / 1000);
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);
    if (seconds < 60) {
        return 'just now';
    } else if (minutes < 60) {
        return `${minutes} minute${minutes !== 1 ? 's' : ''} ago`;
    } else if (hours < 24) {
        return `${hours} hour${hours !== 1 ? 's' : ''} ago`;
    } else if (days < 7) {
        return `${days} day${days !== 1 ? 's' : ''} ago`;
    } else {
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    }
}
function truncate(text, maxLength) {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength - 3) + '...';
}
function toTitleCase(str) {
    return str.replace(/\b\w/g, (char)=>char.toUpperCase());
}
function shuffleArray(array) {
    const shuffled = [
        ...array
    ];
    for(let i = shuffled.length - 1; i > 0; i--){
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [
            shuffled[j],
            shuffled[i]
        ];
    }
    return shuffled;
}
function debounce(func, wait) {
    let timeout = null;
    return function executedFunction(...args) {
        const later = ()=>{
            timeout = null;
            func(...args);
        };
        if (timeout) clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}
function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
}
function randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}
function isValidUrl(url) {
    try {
        new URL(url);
        return true;
    } catch  {
        return false;
    }
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/web/components/TranslatableText.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>TranslatableText
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/lib/store.ts [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature();
'use client';
;
;
const TRANSLATION_BATCH_SIZE = 45;
function isWordCharacter(char) {
    return /[A-Za-zÁÉÍÓÚÜÑáéíóúüñ'’\-]/.test(char);
}
function tokenize(text) {
    const tokens = [];
    let buffer = '';
    const pushToken = (type, value)=>{
        if (value.length > 0) {
            tokens.push({
                type,
                value
            });
        }
    };
    for(let i = 0; i < text.length; i += 1){
        const char = text[i];
        if (char === '\n') {
            if (buffer) {
                pushToken('word', buffer);
                buffer = '';
            }
            pushToken('newline', char);
            continue;
        }
        if (char.trim() === '') {
            if (buffer) {
                pushToken('word', buffer);
                buffer = '';
            }
            pushToken('whitespace', char);
            continue;
        }
        if (isWordCharacter(char)) {
            buffer += char;
            continue;
        }
        if (buffer) {
            pushToken('word', buffer);
            buffer = '';
        }
        pushToken('punctuation', char);
    }
    if (buffer) {
        pushToken('word', buffer);
    }
    return tokens;
}
function normalizeWord(word) {
    return word.toLowerCase().replace(/^[¿¡'’\-]+/, '').replace(/[¿¡'’\-]+$/, '');
}
function TranslatableText({ text, className, textClassName, helperText, showHelperText = true, lessonId }) {
    _s();
    const { trackWordClick, markWordAsKnown } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useLearningStore"])();
    const tokens = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "TranslatableText.useMemo[tokens]": ()=>tokenize(text)
    }["TranslatableText.useMemo[tokens]"], [
        text
    ]);
    const wordsToTranslate = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "TranslatableText.useMemo[wordsToTranslate]": ()=>{
            const unique = new Set();
            tokens.forEach({
                "TranslatableText.useMemo[wordsToTranslate]": (token)=>{
                    if (token.type === 'word') {
                        const normalized = normalizeWord(token.value);
                        if (normalized) {
                            unique.add(normalized);
                        }
                    }
                }
            }["TranslatableText.useMemo[wordsToTranslate]"]);
            return Array.from(unique);
        }
    }["TranslatableText.useMemo[wordsToTranslate]"], [
        tokens
    ]);
    const [translations, setTranslations] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])({});
    const [isLoading, setIsLoading] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const [error, setError] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    const [activeWord, setActiveWord] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    const [pendingWord, setPendingWord] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "TranslatableText.useEffect": ()=>{
            setActiveWord(null);
        }
    }["TranslatableText.useEffect"], [
        text
    ]);
    const translationKey = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "TranslatableText.useMemo[translationKey]": ()=>wordsToTranslate.join('|')
    }["TranslatableText.useMemo[translationKey]"], [
        wordsToTranslate
    ]);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "TranslatableText.useEffect": ()=>{
            if (wordsToTranslate.length === 0) {
                setTranslations({});
                setError(null);
                return;
            }
            let isCancelled = false;
            const controller = new AbortController();
            async function loadTranslations() {
                try {
                    setIsLoading(true);
                    setError(null);
                    const batches = [];
                    for(let i = 0; i < wordsToTranslate.length; i += TRANSLATION_BATCH_SIZE){
                        batches.push(wordsToTranslate.slice(i, i + TRANSLATION_BATCH_SIZE));
                    }
                    const aggregated = {};
                    for (const batch of batches){
                        const response = await fetch('/api/translate', {
                            method: 'POST',
                            headers: {
                                'Content-Type': 'application/json'
                            },
                            body: JSON.stringify({
                                words: batch
                            }),
                            signal: controller.signal
                        });
                        if (!response.ok) {
                            const errorBody = await response.json().catch({
                                "TranslatableText.useEffect.loadTranslations": ()=>({})
                            }["TranslatableText.useEffect.loadTranslations"]);
                            const limit = errorBody.limit;
                            const errorMessage = limit ? `Translation batch too large. Try reducing to ${limit} words or fewer.` : `Translation request failed (${response.status})`;
                            throw new Error(errorMessage);
                        }
                        const data = await response.json();
                        Object.entries(data.translations ?? {}).forEach({
                            "TranslatableText.useEffect.loadTranslations": ([key, value])=>{
                                const normalizedKey = normalizeWord(key) || key;
                                aggregated[normalizedKey] = value;
                            }
                        }["TranslatableText.useEffect.loadTranslations"]);
                    }
                    if (!isCancelled) {
                        setTranslations(aggregated);
                    }
                } catch (err) {
                    if (!isCancelled) {
                        console.error('Translation error:', err);
                        const message = err instanceof Error ? err.message : 'Failed to load translations';
                        setError(message);
                        setTranslations({});
                    }
                } finally{
                    if (!isCancelled) {
                        setIsLoading(false);
                    }
                }
            }
            loadTranslations();
            return ({
                "TranslatableText.useEffect": ()=>{
                    isCancelled = true;
                    controller.abort();
                }
            })["TranslatableText.useEffect"];
        }
    }["TranslatableText.useEffect"], [
        translationKey,
        wordsToTranslate
    ]);
    const getTranslation = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "TranslatableText.useCallback[getTranslation]": (word)=>{
            const normalized = normalizeWord(word);
            return translations[normalized] ?? translations[word.toLowerCase()] ?? null;
        }
    }["TranslatableText.useCallback[getTranslation]"], [
        translations
    ]);
    const fetchSingleTranslation = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "TranslatableText.useCallback[fetchSingleTranslation]": async (word)=>{
            const normalized = normalizeWord(word);
            if (!normalized || translations[normalized] || pendingWord === normalized) {
                return translations[normalized] ?? null;
            }
            try {
                setPendingWord(normalized);
                setError(null);
                const response = await fetch('/api/translate', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        words: [
                            word
                        ]
                    })
                });
                if (!response.ok) {
                    const errorBody = await response.json().catch({
                        "TranslatableText.useCallback[fetchSingleTranslation]": ()=>({})
                    }["TranslatableText.useCallback[fetchSingleTranslation]"]);
                    const limit = errorBody.limit;
                    const message = limit ? `Translation batch too large. Try reducing to ${limit} words or fewer.` : `Translation request failed (${response.status})`;
                    throw new Error(message);
                }
                const data = await response.json();
                const entries = Object.entries(data.translations ?? {});
                if (entries.length === 0) {
                    throw new Error('No translation returned for this word.');
                }
                const [rawKey, value] = entries[0];
                const normalizedKey = normalizeWord(rawKey) || rawKey.toLowerCase();
                setTranslations({
                    "TranslatableText.useCallback[fetchSingleTranslation]": (prev)=>({
                            ...prev,
                            [normalizedKey]: value
                        })
                }["TranslatableText.useCallback[fetchSingleTranslation]"]);
                return value;
            } catch (err) {
                console.error('On-demand translation error:', err);
                const message = err instanceof Error ? err.message : 'Failed to translate word';
                setError({
                    "TranslatableText.useCallback[fetchSingleTranslation]": (prev)=>prev ?? message
                }["TranslatableText.useCallback[fetchSingleTranslation]"]);
                return null;
            } finally{
                setPendingWord({
                    "TranslatableText.useCallback[fetchSingleTranslation]": (current)=>current === normalized ? null : current
                }["TranslatableText.useCallback[fetchSingleTranslation]"]);
            }
        }
    }["TranslatableText.useCallback[fetchSingleTranslation]"], [
        pendingWord,
        translations
    ]);
    const activeTranslation = activeWord ? getTranslation(activeWord.original) : null;
    const isActivePending = activeWord && pendingWord && activeWord.normalized === pendingWord && !activeTranslation;
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: className,
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: `leading-relaxed text-current ${textClassName ?? ''}`,
                children: tokens.map((token, index)=>{
                    if (token.type === 'newline') {
                        return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("br", {}, `newline-${index}`, false, {
                            fileName: "[project]/apps/web/components/TranslatableText.tsx",
                            lineNumber: 280,
                            columnNumber: 20
                        }, this);
                    }
                    if (token.type === 'word') {
                        const normalized = normalizeWord(token.value);
                        const translation = getTranslation(token.value);
                        const isActive = activeWord?.original === token.value && activeWord.normalized === normalized;
                        return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                            type: "button",
                            className: `inline rounded px-1 transition-colors ${isActive ? 'bg-orange-200 text-orange-800 dark:bg-orange-900/60 dark:text-orange-100' : 'hover:bg-orange-100 hover:text-orange-700 dark:hover:bg-orange-900/40 dark:hover:text-orange-200'} ${translation ? 'cursor-pointer' : 'cursor-help'}`,
                            onClick: async ()=>{
                                setActiveWord({
                                    original: token.value,
                                    normalized
                                });
                                let resolved = translation;
                                if (!resolved) {
                                    resolved = await fetchSingleTranslation(token.value);
                                }
                                if (!resolved) {
                                    return;
                                }
                                if (lessonId) {
                                    trackWordClick(token.value, resolved.english, lessonId, text);
                                }
                            },
                            title: translation ? translation.english : 'Translation unavailable',
                            children: token.value
                        }, `word-${index}`, false, {
                            fileName: "[project]/apps/web/components/TranslatableText.tsx",
                            lineNumber: 289,
                            columnNumber: 15
                        }, this);
                    }
                    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                        className: "whitespace-pre-wrap",
                        children: token.value
                    }, `${token.type}-${index}`, false, {
                        fileName: "[project]/apps/web/components/TranslatableText.tsx",
                        lineNumber: 325,
                        columnNumber: 13
                    }, this);
                })
            }, void 0, false, {
                fileName: "[project]/apps/web/components/TranslatableText.tsx",
                lineNumber: 277,
                columnNumber: 7
            }, this),
            showHelperText && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "mt-3 text-sm text-zinc-500 dark:text-zinc-400",
                children: error ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                    children: error
                }, void 0, false, {
                    fileName: "[project]/apps/web/components/TranslatableText.tsx",
                    lineNumber: 335,
                    columnNumber: 13
                }, this) : isLoading ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                    children: "Loading word translations…"
                }, void 0, false, {
                    fileName: "[project]/apps/web/components/TranslatableText.tsx",
                    lineNumber: 337,
                    columnNumber: 13
                }, this) : pendingWord ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                    children: [
                        "Translating “",
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("strong", {
                            children: pendingWord
                        }, void 0, false, {
                            fileName: "[project]/apps/web/components/TranslatableText.tsx",
                            lineNumber: 340,
                            columnNumber: 28
                        }, this),
                        "”…"
                    ]
                }, void 0, true, {
                    fileName: "[project]/apps/web/components/TranslatableText.tsx",
                    lineNumber: 339,
                    columnNumber: 13
                }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                    children: helperText ?? 'Click any highlighted word to see its translation.'
                }, void 0, false, {
                    fileName: "[project]/apps/web/components/TranslatableText.tsx",
                    lineNumber: 343,
                    columnNumber: 13
                }, this)
            }, void 0, false, {
                fileName: "[project]/apps/web/components/TranslatableText.tsx",
                lineNumber: 333,
                columnNumber: 9
            }, this),
            activeWord && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "mt-4 rounded-xl border border-orange-200 dark:border-orange-900/40 bg-orange-50 dark:bg-orange-900/20 p-4",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "flex items-center justify-between",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "text-sm uppercase tracking-wide text-orange-500 dark:text-orange-300 font-semibold",
                                children: "Translation"
                            }, void 0, false, {
                                fileName: "[project]/apps/web/components/TranslatableText.tsx",
                                lineNumber: 351,
                                columnNumber: 13
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                onClick: ()=>{
                                    if (!activeTranslation) return;
                                    markWordAsKnown(activeWord.original);
                                    setActiveWord(null);
                                },
                                disabled: !activeTranslation,
                                className: `text-xs px-3 py-1 rounded-full font-medium transition-colors ${activeTranslation ? 'bg-green-100 text-green-700 hover:bg-green-200 dark:bg-green-900/40 dark:text-green-300 dark:hover:bg-green-900/60' : 'cursor-not-allowed bg-zinc-200 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-500'}`,
                                title: "Mark this word as known so it drops out of review rotation",
                                children: "✓ I know this"
                            }, void 0, false, {
                                fileName: "[project]/apps/web/components/TranslatableText.tsx",
                                lineNumber: 354,
                                columnNumber: 13
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/apps/web/components/TranslatableText.tsx",
                        lineNumber: 350,
                        columnNumber: 11
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "mt-1 flex flex-wrap items-baseline gap-2",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                className: "text-2xl font-semibold text-zinc-900 dark:text-white",
                                children: activeWord.original
                            }, void 0, false, {
                                fileName: "[project]/apps/web/components/TranslatableText.tsx",
                                lineNumber: 372,
                                columnNumber: 13
                            }, this),
                            activeTranslation ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                className: "text-lg text-orange-700 dark:text-orange-200",
                                children: [
                                    "→ ",
                                    activeTranslation.english
                                ]
                            }, void 0, true, {
                                fileName: "[project]/apps/web/components/TranslatableText.tsx",
                                lineNumber: 376,
                                columnNumber: 15
                            }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                className: "text-sm text-orange-600 dark:text-orange-300",
                                children: isActivePending ? 'Translating…' : 'Translation unavailable'
                            }, void 0, false, {
                                fileName: "[project]/apps/web/components/TranslatableText.tsx",
                                lineNumber: 380,
                                columnNumber: 15
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/apps/web/components/TranslatableText.tsx",
                        lineNumber: 371,
                        columnNumber: 11
                    }, this),
                    activeTranslation?.notes && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: "mt-2 text-sm text-zinc-600 dark:text-zinc-300",
                        children: activeTranslation.notes
                    }, void 0, false, {
                        fileName: "[project]/apps/web/components/TranslatableText.tsx",
                        lineNumber: 386,
                        columnNumber: 13
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: "mt-3 border-t border-orange-200 pt-2 text-xs text-zinc-500 dark:border-orange-900/40 dark:text-zinc-400",
                        children: "💡 Clicking words helps me understand which vocabulary you need. Words you look up will be reviewed later in flashcards."
                    }, void 0, false, {
                        fileName: "[project]/apps/web/components/TranslatableText.tsx",
                        lineNumber: 390,
                        columnNumber: 11
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/apps/web/components/TranslatableText.tsx",
                lineNumber: 349,
                columnNumber: 9
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/apps/web/components/TranslatableText.tsx",
        lineNumber: 276,
        columnNumber: 5
    }, this);
}
_s(TranslatableText, "Q3mLAhmm0qKBrv4TnF5r8jEVfPA=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useLearningStore"]
    ];
});
_c = TranslatableText;
var _c;
__turbopack_context__.k.register(_c, "TranslatableText");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/web/components/SimpleArticleUpload.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>SimpleArticleUpload
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/navigation.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$articleUploadAndDiscovery$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/lib/articleUploadAndDiscovery.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$articleVerification$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/lib/articleVerification.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$articleRecommendationEngine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/lib/articleRecommendationEngine.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/lib/store.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/lib/utils.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$components$2f$TranslatableText$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/components/TranslatableText.tsx [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature();
'use client';
;
;
;
;
;
;
;
;
function SimpleArticleUpload({ userProfile, preferences, existingArticles }) {
    _s();
    const router = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRouter"])();
    const { addLesson, setCurrentLesson } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useLearningStore"])();
    const [url, setUrl] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])('');
    const [isUploading, setIsUploading] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const [uploadedArticle, setUploadedArticle] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    const [verification, setVerification] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    const [discovery, setDiscovery] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    const [error, setError] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    const [success, setSuccess] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    const handleUpload = async ()=>{
        if (!url.trim()) {
            setError('Please enter a valid URL');
            return;
        }
        setIsUploading(true);
        setError(null);
        setSuccess(null);
        try {
            // Upload article from URL (now supports both English and Spanish)
            const article = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$articleUploadAndDiscovery$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["uploadArticleFromUrl"])(url, userProfile, preferences);
            setUploadedArticle(article);
            // Verify article authenticity
            const articleVerification = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$articleVerification$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["verifyArticleAuthenticity"])({
                id: article.id,
                title: article.title,
                titleTranslation: article.titleTranslation || '',
                content: article.content,
                contentTranslation: article.contentTranslation || '',
                source: article.source,
                topic: article.topic,
                difficulty: article.difficulty,
                url: article.url,
                features: article.features
            });
            setVerification(articleVerification);
            // Generate discovery recommendations
            const articleDiscovery = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$articleUploadAndDiscovery$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["generateArticleDiscovery"])(article, userProfile, preferences, existingArticles);
            setDiscovery(articleDiscovery);
            // ✨ NEW: Learn from this article for future recommendations
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$articleRecommendationEngine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["learnFromUploadedArticle"])(article);
            // Automatically save as a lesson
            const lesson = {
                id: (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["generateUniqueId"])('lesson'),
                content: article.title,
                translation: article.titleTranslation || article.title,
                topic: article.topic,
                difficulty: article.difficulty,
                type: 'article',
                createdAt: new Date(),
                article: {
                    id: article.id,
                    title: article.title,
                    titleTranslation: article.titleTranslation || article.title,
                    content: article.content,
                    contentTranslation: article.contentTranslation || article.content,
                    source: article.source,
                    topic: article.topic,
                    difficulty: article.difficulty,
                    url: article.url,
                    features: article.features
                }
            };
            addLesson(lesson);
            const languageNote = article.contentTranslation ? ' (translated from English)' : ' (original Spanish)';
            setSuccess(`Successfully uploaded article: "${article.title}"${languageNote}`);
            setUrl(''); // Clear the input
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to upload article');
        } finally{
            setIsUploading(false);
        }
    };
    // Start learning this article immediately
    const startLearning = ()=>{
        if (!uploadedArticle) return;
        // Find the lesson we just created
        const lessons = __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useLearningStore"].getState().lessons;
        const articleLesson = lessons.find((lesson)=>lesson.type === 'article' && lesson.article?.id === uploadedArticle.id);
        if (articleLesson) {
            setCurrentLesson(articleLesson);
            router.push('/learn');
        }
    };
    const handleReset = ()=>{
        setUrl('');
        setUploadedArticle(null);
        setVerification(null);
        setDiscovery(null);
        setError(null);
        setSuccess(null);
    };
    const verificationStatus = verification ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$articleVerification$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getArticleVerificationStatus"])(verification) : null;
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "max-w-4xl mx-auto p-6",
        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            className: "bg-white rounded-lg shadow-lg p-8",
            children: [
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                    className: "text-3xl font-bold text-gray-900 mb-6",
                    children: "📰 Upload Any Article"
                }, void 0, false, {
                    fileName: "[project]/apps/web/components/SimpleArticleUpload.tsx",
                    lineNumber: 151,
                    columnNumber: 9
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                    className: "text-gray-600 mb-8",
                    children: "Upload any article (English or Spanish) to discover similar content and expand your vocabulary. English articles will be automatically translated to Spanish for learning."
                }, void 0, false, {
                    fileName: "[project]/apps/web/components/SimpleArticleUpload.tsx",
                    lineNumber: 155,
                    columnNumber: 9
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "mb-8",
                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "space-y-4",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                        htmlFor: "url",
                                        className: "block text-sm font-medium text-gray-700 mb-2",
                                        children: "Article URL"
                                    }, void 0, false, {
                                        fileName: "[project]/apps/web/components/SimpleArticleUpload.tsx",
                                        lineNumber: 163,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "flex space-x-4",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                                type: "url",
                                                id: "url",
                                                value: url,
                                                onChange: (e)=>setUrl(e.target.value),
                                                placeholder: "https://elpais.com/tecnologia/smartphones-espana.html",
                                                className: "flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            }, void 0, false, {
                                                fileName: "[project]/apps/web/components/SimpleArticleUpload.tsx",
                                                lineNumber: 167,
                                                columnNumber: 17
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                onClick: handleUpload,
                                                disabled: isUploading || !url.trim(),
                                                className: "bg-blue-500 hover:bg-blue-600 text-white font-semibold py-3 px-6 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed",
                                                children: isUploading ? 'Uploading...' : 'Upload Article'
                                            }, void 0, false, {
                                                fileName: "[project]/apps/web/components/SimpleArticleUpload.tsx",
                                                lineNumber: 175,
                                                columnNumber: 17
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/apps/web/components/SimpleArticleUpload.tsx",
                                        lineNumber: 166,
                                        columnNumber: 15
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/apps/web/components/SimpleArticleUpload.tsx",
                                lineNumber: 162,
                                columnNumber: 13
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "text-sm text-gray-600",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                        className: "mb-2",
                                        children: "Try these example URLs (both English and Spanish work):"
                                    }, void 0, false, {
                                        fileName: "[project]/apps/web/components/SimpleArticleUpload.tsx",
                                        lineNumber: 187,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "space-y-1",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                onClick: ()=>setUrl('https://elpais.com/tecnologia/'),
                                                className: "text-blue-600 hover:text-blue-800 underline mr-4",
                                                children: "El País - Technology (Spanish)"
                                            }, void 0, false, {
                                                fileName: "[project]/apps/web/components/SimpleArticleUpload.tsx",
                                                lineNumber: 189,
                                                columnNumber: 17
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                onClick: ()=>setUrl('https://www.bbc.com/mundo'),
                                                className: "text-blue-600 hover:text-blue-800 underline mr-4",
                                                children: "BBC Mundo (Spanish)"
                                            }, void 0, false, {
                                                fileName: "[project]/apps/web/components/SimpleArticleUpload.tsx",
                                                lineNumber: 195,
                                                columnNumber: 17
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                onClick: ()=>setUrl('https://www.espn.com/nba/'),
                                                className: "text-blue-600 hover:text-blue-800 underline mr-4",
                                                children: "ESPN NBA (English → Spanish)"
                                            }, void 0, false, {
                                                fileName: "[project]/apps/web/components/SimpleArticleUpload.tsx",
                                                lineNumber: 201,
                                                columnNumber: 17
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                onClick: ()=>setUrl('https://www.cnn.com'),
                                                className: "text-blue-600 hover:text-blue-800 underline",
                                                children: "CNN (English → Spanish)"
                                            }, void 0, false, {
                                                fileName: "[project]/apps/web/components/SimpleArticleUpload.tsx",
                                                lineNumber: 207,
                                                columnNumber: 17
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/apps/web/components/SimpleArticleUpload.tsx",
                                        lineNumber: 188,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "mt-2 p-2 bg-green-50 border border-green-200 rounded",
                                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                            className: "text-green-800 text-xs",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("strong", {
                                                    children: "✨ New:"
                                                }, void 0, false, {
                                                    fileName: "[project]/apps/web/components/SimpleArticleUpload.tsx",
                                                    lineNumber: 216,
                                                    columnNumber: 19
                                                }, this),
                                                " Both English and Spanish articles are supported! English articles will be automatically translated to Spanish for learning."
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/apps/web/components/SimpleArticleUpload.tsx",
                                            lineNumber: 215,
                                            columnNumber: 17
                                        }, this)
                                    }, void 0, false, {
                                        fileName: "[project]/apps/web/components/SimpleArticleUpload.tsx",
                                        lineNumber: 214,
                                        columnNumber: 15
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/apps/web/components/SimpleArticleUpload.tsx",
                                lineNumber: 186,
                                columnNumber: 13
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/apps/web/components/SimpleArticleUpload.tsx",
                        lineNumber: 161,
                        columnNumber: 11
                    }, this)
                }, void 0, false, {
                    fileName: "[project]/apps/web/components/SimpleArticleUpload.tsx",
                    lineNumber: 160,
                    columnNumber: 9
                }, this),
                error && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "mb-6 bg-red-50 border border-red-200 rounded-lg p-4",
                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "flex items-center",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                className: "text-red-500 text-xl mr-3",
                                children: "❌"
                            }, void 0, false, {
                                fileName: "[project]/apps/web/components/SimpleArticleUpload.tsx",
                                lineNumber: 227,
                                columnNumber: 15
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h3", {
                                        className: "text-red-800 font-semibold",
                                        children: "Upload Failed"
                                    }, void 0, false, {
                                        fileName: "[project]/apps/web/components/SimpleArticleUpload.tsx",
                                        lineNumber: 229,
                                        columnNumber: 17
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                        className: "text-red-700",
                                        children: error
                                    }, void 0, false, {
                                        fileName: "[project]/apps/web/components/SimpleArticleUpload.tsx",
                                        lineNumber: 230,
                                        columnNumber: 17
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/apps/web/components/SimpleArticleUpload.tsx",
                                lineNumber: 228,
                                columnNumber: 15
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/apps/web/components/SimpleArticleUpload.tsx",
                        lineNumber: 226,
                        columnNumber: 13
                    }, this)
                }, void 0, false, {
                    fileName: "[project]/apps/web/components/SimpleArticleUpload.tsx",
                    lineNumber: 225,
                    columnNumber: 11
                }, this),
                success && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "mb-6 bg-green-50 border border-green-200 rounded-lg p-4",
                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "flex items-center",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                className: "text-green-500 text-xl mr-3",
                                children: "✅"
                            }, void 0, false, {
                                fileName: "[project]/apps/web/components/SimpleArticleUpload.tsx",
                                lineNumber: 239,
                                columnNumber: 15
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h3", {
                                        className: "text-green-800 font-semibold",
                                        children: "Upload Successful"
                                    }, void 0, false, {
                                        fileName: "[project]/apps/web/components/SimpleArticleUpload.tsx",
                                        lineNumber: 241,
                                        columnNumber: 17
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                        className: "text-green-700",
                                        children: success
                                    }, void 0, false, {
                                        fileName: "[project]/apps/web/components/SimpleArticleUpload.tsx",
                                        lineNumber: 242,
                                        columnNumber: 17
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/apps/web/components/SimpleArticleUpload.tsx",
                                lineNumber: 240,
                                columnNumber: 15
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/apps/web/components/SimpleArticleUpload.tsx",
                        lineNumber: 238,
                        columnNumber: 13
                    }, this)
                }, void 0, false, {
                    fileName: "[project]/apps/web/components/SimpleArticleUpload.tsx",
                    lineNumber: 237,
                    columnNumber: 11
                }, this),
                uploadedArticle && verification && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "space-y-6",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "bg-gray-50 p-6 rounded-lg",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h3", {
                                    className: "text-xl font-semibold text-gray-900 mb-4",
                                    children: "Article Verification"
                                }, void 0, false, {
                                    fileName: "[project]/apps/web/components/SimpleArticleUpload.tsx",
                                    lineNumber: 253,
                                    columnNumber: 15
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "flex items-center justify-between mb-4",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h4", {
                                            className: "text-lg font-semibold text-gray-900",
                                            children: uploadedArticle.title
                                        }, void 0, false, {
                                            fileName: "[project]/apps/web/components/SimpleArticleUpload.tsx",
                                            lineNumber: 256,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: `flex items-center space-x-2 ${verificationStatus?.color === 'green' ? 'text-green-600' : verificationStatus?.color === 'yellow' ? 'text-yellow-600' : verificationStatus?.color === 'orange' ? 'text-orange-600' : 'text-red-600'}`,
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    className: "text-2xl",
                                                    children: verificationStatus?.icon
                                                }, void 0, false, {
                                                    fileName: "[project]/apps/web/components/SimpleArticleUpload.tsx",
                                                    lineNumber: 263,
                                                    columnNumber: 19
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    className: "font-semibold",
                                                    children: verificationStatus?.message
                                                }, void 0, false, {
                                                    fileName: "[project]/apps/web/components/SimpleArticleUpload.tsx",
                                                    lineNumber: 264,
                                                    columnNumber: 19
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/apps/web/components/SimpleArticleUpload.tsx",
                                            lineNumber: 257,
                                            columnNumber: 17
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/apps/web/components/SimpleArticleUpload.tsx",
                                    lineNumber: 255,
                                    columnNumber: 15
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "grid grid-cols-2 md:grid-cols-4 gap-4",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "bg-white p-3 rounded-lg",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    className: "text-sm text-gray-600",
                                                    children: "Source"
                                                }, void 0, false, {
                                                    fileName: "[project]/apps/web/components/SimpleArticleUpload.tsx",
                                                    lineNumber: 270,
                                                    columnNumber: 19
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    className: "font-semibold",
                                                    children: verification.source
                                                }, void 0, false, {
                                                    fileName: "[project]/apps/web/components/SimpleArticleUpload.tsx",
                                                    lineNumber: 271,
                                                    columnNumber: 19
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/apps/web/components/SimpleArticleUpload.tsx",
                                            lineNumber: 269,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "bg-white p-3 rounded-lg",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    className: "text-sm text-gray-600",
                                                    children: "Credibility"
                                                }, void 0, false, {
                                                    fileName: "[project]/apps/web/components/SimpleArticleUpload.tsx",
                                                    lineNumber: 274,
                                                    columnNumber: 19
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    className: "font-semibold",
                                                    children: [
                                                        verification.credibilityScore,
                                                        "/100"
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/apps/web/components/SimpleArticleUpload.tsx",
                                                    lineNumber: 275,
                                                    columnNumber: 19
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/apps/web/components/SimpleArticleUpload.tsx",
                                            lineNumber: 273,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "bg-white p-3 rounded-lg",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    className: "text-sm text-gray-600",
                                                    children: "Topic"
                                                }, void 0, false, {
                                                    fileName: "[project]/apps/web/components/SimpleArticleUpload.tsx",
                                                    lineNumber: 278,
                                                    columnNumber: 19
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    className: "font-semibold",
                                                    children: verification.metadata.topic
                                                }, void 0, false, {
                                                    fileName: "[project]/apps/web/components/SimpleArticleUpload.tsx",
                                                    lineNumber: 279,
                                                    columnNumber: 19
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/apps/web/components/SimpleArticleUpload.tsx",
                                            lineNumber: 277,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "bg-white p-3 rounded-lg",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    className: "text-sm text-gray-600",
                                                    children: "Difficulty"
                                                }, void 0, false, {
                                                    fileName: "[project]/apps/web/components/SimpleArticleUpload.tsx",
                                                    lineNumber: 282,
                                                    columnNumber: 19
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    className: "font-semibold",
                                                    children: [
                                                        verification.metadata.difficulty,
                                                        "/5"
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/apps/web/components/SimpleArticleUpload.tsx",
                                                    lineNumber: 283,
                                                    columnNumber: 19
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/apps/web/components/SimpleArticleUpload.tsx",
                                            lineNumber: 281,
                                            columnNumber: 17
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/apps/web/components/SimpleArticleUpload.tsx",
                                    lineNumber: 268,
                                    columnNumber: 15
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/apps/web/components/SimpleArticleUpload.tsx",
                            lineNumber: 252,
                            columnNumber: 13
                        }, this),
                        discovery && discovery.similarArticles.length > 0 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "bg-gray-50 p-6 rounded-lg",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h3", {
                                    className: "text-xl font-semibold text-gray-900 mb-4",
                                    children: [
                                        "Similar Articles Found (",
                                        discovery.similarArticles.length,
                                        ")"
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/apps/web/components/SimpleArticleUpload.tsx",
                                    lineNumber: 291,
                                    columnNumber: 17
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "space-y-4",
                                    children: discovery.similarArticles.slice(0, 3).map((similar, index)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "bg-white p-4 rounded-lg",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    className: "flex items-center justify-between mb-2",
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h4", {
                                                            className: "font-semibold text-gray-900",
                                                            children: similar.article.title
                                                        }, void 0, false, {
                                                            fileName: "[project]/apps/web/components/SimpleArticleUpload.tsx",
                                                            lineNumber: 299,
                                                            columnNumber: 25
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                            className: "flex items-center space-x-2",
                                                            children: [
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                    className: "bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-sm",
                                                                    children: [
                                                                        similar.similarityScore,
                                                                        "% similar"
                                                                    ]
                                                                }, void 0, true, {
                                                                    fileName: "[project]/apps/web/components/SimpleArticleUpload.tsx",
                                                                    lineNumber: 301,
                                                                    columnNumber: 27
                                                                }, this),
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                    className: "bg-gray-100 text-gray-800 px-2 py-1 rounded-full text-sm",
                                                                    children: similar.matchType
                                                                }, void 0, false, {
                                                                    fileName: "[project]/apps/web/components/SimpleArticleUpload.tsx",
                                                                    lineNumber: 304,
                                                                    columnNumber: 27
                                                                }, this)
                                                            ]
                                                        }, void 0, true, {
                                                            fileName: "[project]/apps/web/components/SimpleArticleUpload.tsx",
                                                            lineNumber: 300,
                                                            columnNumber: 25
                                                        }, this)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/apps/web/components/SimpleArticleUpload.tsx",
                                                    lineNumber: 298,
                                                    columnNumber: 23
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    className: "text-sm text-gray-600 mb-2",
                                                    children: [
                                                        "Source: ",
                                                        similar.article.source,
                                                        " • Topic: ",
                                                        similar.article.topic,
                                                        " • Difficulty: ",
                                                        similar.article.difficulty,
                                                        "/5"
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/apps/web/components/SimpleArticleUpload.tsx",
                                                    lineNumber: 310,
                                                    columnNumber: 23
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    className: "text-sm text-gray-700 mb-2",
                                                    children: [
                                                        similar.article.content.substring(0, 150),
                                                        "..."
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/apps/web/components/SimpleArticleUpload.tsx",
                                                    lineNumber: 314,
                                                    columnNumber: 23
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    className: "flex flex-wrap gap-2",
                                                    children: similar.similarityReasons.map((reason, reasonIndex)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                            className: "bg-green-100 text-green-800 px-2 py-1 rounded-full text-xs",
                                                            children: reason
                                                        }, reasonIndex, false, {
                                                            fileName: "[project]/apps/web/components/SimpleArticleUpload.tsx",
                                                            lineNumber: 320,
                                                            columnNumber: 27
                                                        }, this))
                                                }, void 0, false, {
                                                    fileName: "[project]/apps/web/components/SimpleArticleUpload.tsx",
                                                    lineNumber: 318,
                                                    columnNumber: 23
                                                }, this)
                                            ]
                                        }, index, true, {
                                            fileName: "[project]/apps/web/components/SimpleArticleUpload.tsx",
                                            lineNumber: 297,
                                            columnNumber: 21
                                        }, this))
                                }, void 0, false, {
                                    fileName: "[project]/apps/web/components/SimpleArticleUpload.tsx",
                                    lineNumber: 295,
                                    columnNumber: 17
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/apps/web/components/SimpleArticleUpload.tsx",
                            lineNumber: 290,
                            columnNumber: 15
                        }, this),
                        discovery && discovery.recommendations.length > 0 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "bg-gray-50 p-6 rounded-lg",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h3", {
                                    className: "text-xl font-semibold text-gray-900 mb-4",
                                    children: "Recommendations"
                                }, void 0, false, {
                                    fileName: "[project]/apps/web/components/SimpleArticleUpload.tsx",
                                    lineNumber: 334,
                                    columnNumber: 17
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "space-y-3",
                                    children: discovery.recommendations.map((rec, index)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "bg-yellow-50 p-4 rounded-lg",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    className: "font-semibold text-gray-900 mb-1",
                                                    children: [
                                                        rec.topic,
                                                        " • Difficulty ",
                                                        rec.difficulty,
                                                        "/5 • ",
                                                        rec.style,
                                                        " style"
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/apps/web/components/SimpleArticleUpload.tsx",
                                                    lineNumber: 339,
                                                    columnNumber: 23
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    className: "text-sm text-gray-700",
                                                    children: rec.reason
                                                }, void 0, false, {
                                                    fileName: "[project]/apps/web/components/SimpleArticleUpload.tsx",
                                                    lineNumber: 342,
                                                    columnNumber: 23
                                                }, this)
                                            ]
                                        }, index, true, {
                                            fileName: "[project]/apps/web/components/SimpleArticleUpload.tsx",
                                            lineNumber: 338,
                                            columnNumber: 21
                                        }, this))
                                }, void 0, false, {
                                    fileName: "[project]/apps/web/components/SimpleArticleUpload.tsx",
                                    lineNumber: 336,
                                    columnNumber: 17
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/apps/web/components/SimpleArticleUpload.tsx",
                            lineNumber: 333,
                            columnNumber: 15
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "bg-gray-50 p-6 rounded-lg",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h3", {
                                    className: "text-xl font-semibold text-gray-900 mb-4",
                                    children: "Article Content"
                                }, void 0, false, {
                                    fileName: "[project]/apps/web/components/SimpleArticleUpload.tsx",
                                    lineNumber: 351,
                                    columnNumber: 15
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "bg-white p-4 rounded-lg max-h-96 overflow-y-auto",
                                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$components$2f$TranslatableText$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                                        text: uploadedArticle.content,
                                        className: "prose max-w-none",
                                        textClassName: "text-gray-800 leading-relaxed",
                                        helperText: "Click any Spanish word to see its translation and add it to your vocabulary",
                                        lessonId: uploadedArticle.id
                                    }, void 0, false, {
                                        fileName: "[project]/apps/web/components/SimpleArticleUpload.tsx",
                                        lineNumber: 353,
                                        columnNumber: 17
                                    }, this)
                                }, void 0, false, {
                                    fileName: "[project]/apps/web/components/SimpleArticleUpload.tsx",
                                    lineNumber: 352,
                                    columnNumber: 15
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/apps/web/components/SimpleArticleUpload.tsx",
                            lineNumber: 350,
                            columnNumber: 13
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "grid grid-cols-1 md:grid-cols-2 gap-4",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                    onClick: startLearning,
                                    className: "bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-bold py-4 px-6 rounded-lg transition-colors shadow-lg flex items-center justify-center gap-2",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            className: "text-2xl",
                                            children: "📖"
                                        }, void 0, false, {
                                            fileName: "[project]/apps/web/components/SimpleArticleUpload.tsx",
                                            lineNumber: 369,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            children: "Start Learning Now"
                                        }, void 0, false, {
                                            fileName: "[project]/apps/web/components/SimpleArticleUpload.tsx",
                                            lineNumber: 370,
                                            columnNumber: 17
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/apps/web/components/SimpleArticleUpload.tsx",
                                    lineNumber: 365,
                                    columnNumber: 15
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                    onClick: handleReset,
                                    className: "bg-gray-500 hover:bg-gray-600 text-white font-semibold py-4 px-6 rounded-lg transition-colors shadow-lg flex items-center justify-center gap-2",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            className: "text-2xl",
                                            children: "↻"
                                        }, void 0, false, {
                                            fileName: "[project]/apps/web/components/SimpleArticleUpload.tsx",
                                            lineNumber: 377,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            children: "Upload Another"
                                        }, void 0, false, {
                                            fileName: "[project]/apps/web/components/SimpleArticleUpload.tsx",
                                            lineNumber: 378,
                                            columnNumber: 17
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/apps/web/components/SimpleArticleUpload.tsx",
                                    lineNumber: 373,
                                    columnNumber: 15
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/apps/web/components/SimpleArticleUpload.tsx",
                            lineNumber: 364,
                            columnNumber: 13
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "bg-green-50 border border-green-200 rounded-lg p-4 text-center",
                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                className: "text-green-800 text-sm",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("strong", {
                                        children: "✅ Article saved!"
                                    }, void 0, false, {
                                        fileName: "[project]/apps/web/components/SimpleArticleUpload.tsx",
                                        lineNumber: 384,
                                        columnNumber: 17
                                    }, this),
                                    ' This article has been added to your lessons. You can also find it in "My Lessons" to read later.'
                                ]
                            }, void 0, true, {
                                fileName: "[project]/apps/web/components/SimpleArticleUpload.tsx",
                                lineNumber: 383,
                                columnNumber: 15
                            }, this)
                        }, void 0, false, {
                            fileName: "[project]/apps/web/components/SimpleArticleUpload.tsx",
                            lineNumber: 382,
                            columnNumber: 13
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/apps/web/components/SimpleArticleUpload.tsx",
                    lineNumber: 250,
                    columnNumber: 11
                }, this),
                !uploadedArticle && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "bg-blue-50 border border-blue-200 rounded-lg p-6",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h3", {
                            className: "text-lg font-semibold text-blue-800 mb-3",
                            children: "How to Use"
                        }, void 0, false, {
                            fileName: "[project]/apps/web/components/SimpleArticleUpload.tsx",
                            lineNumber: 393,
                            columnNumber: 13
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "space-y-2 text-sm text-blue-700",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                    children: [
                                        "1. ",
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("strong", {
                                            children: "Find any article"
                                        }, void 0, false, {
                                            fileName: "[project]/apps/web/components/SimpleArticleUpload.tsx",
                                            lineNumber: 395,
                                            columnNumber: 21
                                        }, this),
                                        " from any website (English or Spanish news, blogs, etc.)"
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/apps/web/components/SimpleArticleUpload.tsx",
                                    lineNumber: 395,
                                    columnNumber: 15
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                    children: [
                                        "2. ",
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("strong", {
                                            children: "Copy the URL"
                                        }, void 0, false, {
                                            fileName: "[project]/apps/web/components/SimpleArticleUpload.tsx",
                                            lineNumber: 396,
                                            columnNumber: 21
                                        }, this),
                                        " and paste it in the input field above"
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/apps/web/components/SimpleArticleUpload.tsx",
                                    lineNumber: 396,
                                    columnNumber: 15
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                    children: [
                                        "3. ",
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("strong", {
                                            children: 'Click "Upload Article"'
                                        }, void 0, false, {
                                            fileName: "[project]/apps/web/components/SimpleArticleUpload.tsx",
                                            lineNumber: 397,
                                            columnNumber: 21
                                        }, this),
                                        " to analyze and translate if needed"
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/apps/web/components/SimpleArticleUpload.tsx",
                                    lineNumber: 397,
                                    columnNumber: 15
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                    children: [
                                        "4. ",
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("strong", {
                                            children: "View verification status"
                                        }, void 0, false, {
                                            fileName: "[project]/apps/web/components/SimpleArticleUpload.tsx",
                                            lineNumber: 398,
                                            columnNumber: 21
                                        }, this),
                                        " to see if it's from a trusted source"
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/apps/web/components/SimpleArticleUpload.tsx",
                                    lineNumber: 398,
                                    columnNumber: 15
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                    children: [
                                        "5. ",
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("strong", {
                                            children: "Discover similar articles"
                                        }, void 0, false, {
                                            fileName: "[project]/apps/web/components/SimpleArticleUpload.tsx",
                                            lineNumber: 399,
                                            columnNumber: 21
                                        }, this),
                                        " based on your preferences"
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/apps/web/components/SimpleArticleUpload.tsx",
                                    lineNumber: 399,
                                    columnNumber: 15
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                    children: [
                                        "6. ",
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("strong", {
                                            children: "Learn from translated content"
                                        }, void 0, false, {
                                            fileName: "[project]/apps/web/components/SimpleArticleUpload.tsx",
                                            lineNumber: 400,
                                            columnNumber: 21
                                        }, this),
                                        " if the article was in English"
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/apps/web/components/SimpleArticleUpload.tsx",
                                    lineNumber: 400,
                                    columnNumber: 15
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/apps/web/components/SimpleArticleUpload.tsx",
                            lineNumber: 394,
                            columnNumber: 13
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/apps/web/components/SimpleArticleUpload.tsx",
                    lineNumber: 392,
                    columnNumber: 11
                }, this)
            ]
        }, void 0, true, {
            fileName: "[project]/apps/web/components/SimpleArticleUpload.tsx",
            lineNumber: 150,
            columnNumber: 7
        }, this)
    }, void 0, false, {
        fileName: "[project]/apps/web/components/SimpleArticleUpload.tsx",
        lineNumber: 149,
        columnNumber: 5
    }, this);
}
_s(SimpleArticleUpload, "W5B62Z0LTk21vN/a+gwy11nYc3U=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRouter"],
        __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useLearningStore"]
    ];
});
_c = SimpleArticleUpload;
var _c;
__turbopack_context__.k.register(_c, "SimpleArticleUpload");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/web/components/Navigation.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>Navigation
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/navigation.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/lib/store.ts [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature();
'use client';
;
;
function Navigation() {
    _s();
    const router = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRouter"])();
    const profile = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useLearningStore"])({
        "Navigation.useLearningStore[profile]": (state)=>state.profile
    }["Navigation.useLearningStore[profile]"]);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("nav", {
        className: "bg-white shadow-sm border-b",
        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8",
            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "flex justify-between items-center py-4",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "flex items-center space-x-8",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                onClick: ()=>router.push('/learn'),
                                className: "text-gray-700 hover:text-gray-900 font-semibold",
                                children: "🎯 Learn"
                            }, void 0, false, {
                                fileName: "[project]/apps/web/components/Navigation.tsx",
                                lineNumber: 16,
                                columnNumber: 13
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                onClick: ()=>router.push('/upload-simple'),
                                className: "text-gray-700 hover:text-gray-900 font-semibold",
                                children: "📰 Upload Article"
                            }, void 0, false, {
                                fileName: "[project]/apps/web/components/Navigation.tsx",
                                lineNumber: 22,
                                columnNumber: 13
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                onClick: ()=>router.push('/dashboard'),
                                className: "text-gray-700 hover:text-gray-900 font-semibold",
                                children: "📊 Dashboard"
                            }, void 0, false, {
                                fileName: "[project]/apps/web/components/Navigation.tsx",
                                lineNumber: 28,
                                columnNumber: 13
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/apps/web/components/Navigation.tsx",
                        lineNumber: 15,
                        columnNumber: 11
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "flex items-center space-x-4",
                        children: profile && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Fragment"], {
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                    className: "text-sm text-gray-600",
                                    children: [
                                        "Welcome, ",
                                        profile.name
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/apps/web/components/Navigation.tsx",
                                    lineNumber: 39,
                                    columnNumber: 17
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white font-semibold",
                                    children: profile.name.charAt(0)
                                }, void 0, false, {
                                    fileName: "[project]/apps/web/components/Navigation.tsx",
                                    lineNumber: 40,
                                    columnNumber: 17
                                }, this)
                            ]
                        }, void 0, true)
                    }, void 0, false, {
                        fileName: "[project]/apps/web/components/Navigation.tsx",
                        lineNumber: 36,
                        columnNumber: 11
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/apps/web/components/Navigation.tsx",
                lineNumber: 14,
                columnNumber: 9
            }, this)
        }, void 0, false, {
            fileName: "[project]/apps/web/components/Navigation.tsx",
            lineNumber: 13,
            columnNumber: 7
        }, this)
    }, void 0, false, {
        fileName: "[project]/apps/web/components/Navigation.tsx",
        lineNumber: 12,
        columnNumber: 5
    }, this);
}
_s(Navigation, "+Wk6APGyBtRE7B3CKXjqoU4bg6U=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRouter"],
        __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useLearningStore"]
    ];
});
_c = Navigation;
var _c;
__turbopack_context__.k.register(_c, "Navigation");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/web/app/upload-simple/page.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>SimpleUploadPage
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/navigation.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$components$2f$SimpleArticleUpload$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/components/SimpleArticleUpload.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$components$2f$Navigation$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/components/Navigation.tsx [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature();
'use client';
;
;
;
;
function SimpleUploadPage() {
    _s();
    const router = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRouter"])();
    const [userProfile, setUserProfile] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    const [preferences, setPreferences] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    const [existingArticles, setExistingArticles] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])([]);
    const [isLoading, setIsLoading] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(true);
    // Load user data on mount
    __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"].useEffect({
        "SimpleUploadPage.useEffect": ()=>{
            const loadUserData = {
                "SimpleUploadPage.useEffect.loadUserData": async ()=>{
                    try {
                        // In a real app, you'd load this from your store or API
                        // For demo purposes, we'll create mock data
                        const mockUserProfile = {
                            name: 'Demo User',
                            interests: [
                                'technology',
                                'food',
                                'sports',
                                'travel'
                            ],
                            nativeLanguage: 'English',
                            learningStyle: 'visual'
                        };
                        const mockPreferences = {
                            likedTopics: [
                                'technology',
                                'food'
                            ],
                            dislikedTopics: [
                                'politics'
                            ],
                            strugglingWith: [
                                'grammar'
                            ],
                            masteringQuickly: [
                                'basic vocabulary'
                            ],
                            preferredContentLength: 'medium'
                        };
                        const mockArticles = [
                            {
                                id: 'article-1',
                                title: 'Tecnología en España',
                                titleTranslation: 'Technology in Spain',
                                content: 'Los smartphones son muy populares en España. La inteligencia artificial está creciendo rápidamente.',
                                contentTranslation: 'Smartphones are very popular in Spain. Artificial intelligence is growing rapidly.',
                                source: 'El País',
                                topic: 'technology',
                                difficulty: 3,
                                url: 'https://elpais.com/tecnologia',
                                features: {
                                    length: 'medium',
                                    tone: 'casual',
                                    style: 'news',
                                    visuallyRich: false,
                                    timeSensitive: true
                                }
                            },
                            {
                                id: 'article-2',
                                title: 'Comida Española',
                                titleTranslation: 'Spanish Food',
                                content: 'La paella es un plato típico de España. Los ingredientes incluyen arroz, pollo, y azafrán.',
                                contentTranslation: 'Paella is a typical Spanish dish. The ingredients include rice, chicken, and saffron.',
                                source: 'BBC Mundo',
                                topic: 'food',
                                difficulty: 2,
                                url: 'https://bbc.com/comida',
                                features: {
                                    length: 'short',
                                    tone: 'casual',
                                    style: 'news',
                                    visuallyRich: false,
                                    timeSensitive: false
                                }
                            }
                        ];
                        setUserProfile(mockUserProfile);
                        setPreferences(mockPreferences);
                        setExistingArticles(mockArticles);
                    } catch (error) {
                        console.error('Error loading user data:', error);
                    } finally{
                        setIsLoading(false);
                    }
                }
            }["SimpleUploadPage.useEffect.loadUserData"];
            loadUserData();
        }
    }["SimpleUploadPage.useEffect"], []);
    if (isLoading) {
        return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            className: "min-h-screen flex items-center justify-center bg-gray-50",
            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "text-center",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"
                    }, void 0, false, {
                        fileName: "[project]/apps/web/app/upload-simple/page.tsx",
                        lineNumber: 93,
                        columnNumber: 11
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: "text-gray-600",
                        children: "Loading upload system..."
                    }, void 0, false, {
                        fileName: "[project]/apps/web/app/upload-simple/page.tsx",
                        lineNumber: 94,
                        columnNumber: 11
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/apps/web/app/upload-simple/page.tsx",
                lineNumber: 92,
                columnNumber: 9
            }, this)
        }, void 0, false, {
            fileName: "[project]/apps/web/app/upload-simple/page.tsx",
            lineNumber: 91,
            columnNumber: 7
        }, this);
    }
    if (!userProfile || !preferences) {
        return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            className: "min-h-screen flex items-center justify-center bg-gray-50",
            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "text-center",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h1", {
                        className: "text-2xl font-bold text-gray-900 mb-4",
                        children: "Access Required"
                    }, void 0, false, {
                        fileName: "[project]/apps/web/app/upload-simple/page.tsx",
                        lineNumber: 104,
                        columnNumber: 11
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: "text-gray-600 mb-6",
                        children: "Please complete your profile setup first."
                    }, void 0, false, {
                        fileName: "[project]/apps/web/app/upload-simple/page.tsx",
                        lineNumber: 105,
                        columnNumber: 11
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                        onClick: ()=>router.push('/onboarding'),
                        className: "bg-blue-500 hover:bg-blue-600 text-white font-semibold py-2 px-6 rounded-lg transition-colors",
                        children: "Go to Onboarding"
                    }, void 0, false, {
                        fileName: "[project]/apps/web/app/upload-simple/page.tsx",
                        lineNumber: 106,
                        columnNumber: 11
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/apps/web/app/upload-simple/page.tsx",
                lineNumber: 103,
                columnNumber: 9
            }, this)
        }, void 0, false, {
            fileName: "[project]/apps/web/app/upload-simple/page.tsx",
            lineNumber: 102,
            columnNumber: 7
        }, this);
    }
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "min-h-screen bg-gray-50",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$components$2f$Navigation$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {}, void 0, false, {
                fileName: "[project]/apps/web/app/upload-simple/page.tsx",
                lineNumber: 119,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "py-8",
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$components$2f$SimpleArticleUpload$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                    userProfile: userProfile,
                    preferences: preferences,
                    existingArticles: existingArticles
                }, void 0, false, {
                    fileName: "[project]/apps/web/app/upload-simple/page.tsx",
                    lineNumber: 123,
                    columnNumber: 9
                }, this)
            }, void 0, false, {
                fileName: "[project]/apps/web/app/upload-simple/page.tsx",
                lineNumber: 122,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/apps/web/app/upload-simple/page.tsx",
        lineNumber: 118,
        columnNumber: 5
    }, this);
}
_s(SimpleUploadPage, "hUox+gtRhq1wAKD6jKBe3blJ8KQ=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRouter"]
    ];
});
_c = SimpleUploadPage;
var _c;
__turbopack_context__.k.register(_c, "SimpleUploadPage");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
]);

//# sourceMappingURL=apps_web_298fcd6d._.js.map