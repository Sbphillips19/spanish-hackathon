module.exports = [
"[project]/apps/web/app/favicon.ico.mjs { IMAGE => \"[project]/apps/web/app/favicon.ico (static in ecmascript, tag client)\" } [app-rsc] (structured image object, ecmascript, Next.js Server Component)", ((__turbopack_context__) => {

__turbopack_context__.n(__turbopack_context__.i("[project]/apps/web/app/favicon.ico.mjs { IMAGE => \"[project]/apps/web/app/favicon.ico (static in ecmascript, tag client)\" } [app-rsc] (structured image object, ecmascript)"));
}),
"[externals]/next/dist/shared/lib/no-fallback-error.external.js [external] (next/dist/shared/lib/no-fallback-error.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/shared/lib/no-fallback-error.external.js", () => require("next/dist/shared/lib/no-fallback-error.external.js"));

module.exports = mod;
}),
"[project]/apps/web/app/layout.tsx [app-rsc] (ecmascript, Next.js Server Component)", ((__turbopack_context__) => {

__turbopack_context__.n(__turbopack_context__.i("[project]/apps/web/app/layout.tsx [app-rsc] (ecmascript)"));
}),
"[externals]/@prisma/client [external] (@prisma/client, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("@prisma/client", () => require("@prisma/client"));

module.exports = mod;
}),
"[project]/packages/database/src/client.ts [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "prisma",
    ()=>prisma
]);
var __TURBOPACK__imported__module__$5b$externals$5d2f40$prisma$2f$client__$5b$external$5d$__$2840$prisma$2f$client$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/@prisma/client [external] (@prisma/client, cjs)");
;
const globalWithPrisma = globalThis;
const prisma = globalWithPrisma.__spanishPrisma ?? new __TURBOPACK__imported__module__$5b$externals$5d2f40$prisma$2f$client__$5b$external$5d$__$2840$prisma$2f$client$2c$__cjs$29$__["PrismaClient"]({
    log: ("TURBOPACK compile-time truthy", 1) ? [
        "query",
        "error",
        "warn"
    ] : "TURBOPACK unreachable"
});
if ("TURBOPACK compile-time truthy", 1) {
    globalWithPrisma.__spanishPrisma = prisma;
}
}),
"[project]/packages/database/src/types.ts [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "DEFAULT_PARADIGM_EXPECTED_SLOTS",
    ()=>DEFAULT_PARADIGM_EXPECTED_SLOTS,
    "IMPERATIVE_SLOTS",
    ()=>IMPERATIVE_SLOTS,
    "INDICATIVE_SLOTS",
    ()=>INDICATIVE_SLOTS,
    "NON_FINITE_SLOTS",
    ()=>NON_FINITE_SLOTS,
    "PERSON_NUMBER_CODES",
    ()=>PERSON_NUMBER_CODES,
    "STANDARD_VERB_SLOTS",
    ()=>STANDARD_VERB_SLOTS,
    "SUBJUNCTIVE_SLOTS",
    ()=>SUBJUNCTIVE_SLOTS
]);
const PERSON_NUMBER_CODES = [
    "1s",
    "2s",
    "3s",
    "1p",
    "2p",
    "3p"
];
const INDICATIVE_TENSES = [
    "present",
    "preterite",
    "imperfect",
    "future",
    "conditional"
];
const SUBJUNCTIVE_TENSES = [
    "present",
    "imperfect_ra",
    "imperfect_se",
    "future"
];
const buildFiniteSlots = (mood, tenses)=>tenses.flatMap((tense)=>PERSON_NUMBER_CODES.map((personNumber)=>`${mood}_${tense}_${personNumber}`));
const INDICATIVE_SLOTS = buildFiniteSlots("indicative", INDICATIVE_TENSES);
const SUBJUNCTIVE_SLOTS = buildFiniteSlots("subjunctive", SUBJUNCTIVE_TENSES);
const IMPERATIVE_SLOTS = [
    "imperative_affirmative_2s",
    "imperative_affirmative_3s",
    "imperative_affirmative_1p",
    "imperative_affirmative_2p",
    "imperative_affirmative_3p",
    "imperative_negative_2s",
    "imperative_negative_3s",
    "imperative_negative_1p",
    "imperative_negative_2p",
    "imperative_negative_3p"
];
const NON_FINITE_SLOTS = [
    "nonfinite_infinitive",
    "nonfinite_gerund",
    "nonfinite_past_participle"
];
const STANDARD_VERB_SLOTS = [
    ...INDICATIVE_SLOTS,
    ...SUBJUNCTIVE_SLOTS,
    ...IMPERATIVE_SLOTS,
    ...NON_FINITE_SLOTS
];
const DEFAULT_PARADIGM_EXPECTED_SLOTS = STANDARD_VERB_SLOTS;
}),
"[project]/packages/database/src/verbs.ts [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "buildStandardSlot",
    ()=>buildStandardSlot,
    "ensureVerbParadigm",
    ()=>ensureVerbParadigm,
    "formFromRecord",
    ()=>formFromRecord,
    "isStandardSlot",
    ()=>isStandardSlot,
    "listVerbsNeedingParadigmFill",
    ()=>listVerbsNeedingParadigmFill,
    "refreshParadigmFromForms",
    ()=>refreshParadigmFromForms,
    "seedLemmaWithForms",
    ()=>seedLemmaWithForms,
    "sourceFromDataset",
    ()=>sourceFromDataset,
    "upsertVerbForms",
    ()=>upsertVerbForms,
    "upsertVerbLemma",
    ()=>upsertVerbLemma
]);
var __TURBOPACK__imported__module__$5b$externals$5d2f40$prisma$2f$client__$5b$external$5d$__$2840$prisma$2f$client$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/@prisma/client [external] (@prisma/client, cjs)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$database$2f$src$2f$client$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/database/src/client.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$database$2f$src$2f$types$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/database/src/types.ts [app-rsc] (ecmascript)");
;
;
;
const STANDARD_SLOT_SET = new Set(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$database$2f$src$2f$types$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["STANDARD_VERB_SLOTS"]);
const normalize = (value)=>value.normalize("NFC").trim();
const getClient = (tx)=>tx ?? __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$database$2f$src$2f$client$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["prisma"];
const lemmaWhere = (lemma)=>({
        lemma: normalize(lemma)
    });
const isStandardSlot = (slot)=>STANDARD_SLOT_SET.has(slot);
async function upsertVerbLemma(input, tx) {
    const client = getClient(tx);
    const lemmaValue = normalize(input.lemma);
    const lemmaRecord = await client.verbLemma.upsert({
        where: lemmaWhere(lemmaValue),
        update: {
            englishGloss: input.englishGloss ?? undefined,
            frequencyRank: input.frequencyRank ?? undefined,
            pilotSample: input.pilotSample ?? undefined
        },
        create: {
            lemma: lemmaValue,
            englishGloss: input.englishGloss ?? null,
            frequencyRank: input.frequencyRank ?? null,
            pilotSample: Boolean(input.pilotSample)
        }
    });
    if (input.sources?.length) {
        await syncLemmaSources(lemmaRecord.id, input.sources, client);
    }
    return lemmaRecord;
}
async function syncLemmaSources(lemmaId, sources, tx) {
    for (const source of sources){
        await tx.lemmaSource.upsert({
            where: {
                lemmaId_dataset_sourceLemmaId: {
                    lemmaId,
                    dataset: source.dataset,
                    sourceLemmaId: source.sourceLemmaId ?? null
                }
            },
            update: {
                metadata: source.metadata ?? undefined
            },
            create: {
                lemmaId,
                dataset: source.dataset,
                sourceLemmaId: source.sourceLemmaId ?? null,
                metadata: source.metadata ?? null
            }
        });
    }
}
async function upsertVerbForms(lemmaId, forms, tx) {
    const client = getClient(tx);
    let created = 0;
    let updated = 0;
    for (const form of forms){
        const slot = form.slot;
        const normalizedForm = normalize(form.form);
        if (!normalizedForm.length) {
            continue;
        }
        const result = await client.verbForm.upsert({
            where: {
                lemmaId_slot_source: {
                    lemmaId,
                    slot,
                    source: form.source
                }
            },
            update: {
                form: normalizedForm,
                normalizedForm,
                confidence: form.confidence ?? undefined,
                features: form.features ?? undefined,
                isComplete: form.isComplete ?? (isStandardSlot(slot) ? true : undefined)
            },
            create: {
                lemmaId,
                slot,
                form: normalizedForm,
                normalizedForm,
                source: form.source,
                confidence: form.confidence ?? null,
                features: form.features ?? null,
                isComplete: form.isComplete ?? isStandardSlot(slot)
            }
        });
        if (result.createdAt.getTime() === result.updatedAt.getTime()) {
            created += 1;
        } else {
            updated += 1;
        }
    }
    return {
        created,
        updated
    };
}
async function ensureVerbParadigm(lemmaId, expectedSlots = __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$database$2f$src$2f$types$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["DEFAULT_PARADIGM_EXPECTED_SLOTS"], tx) {
    const client = getClient(tx);
    return client.verbParadigm.upsert({
        where: {
            lemmaId
        },
        update: {
            slotCount: expectedSlots.length
        },
        create: {
            lemmaId,
            status: __TURBOPACK__imported__module__$5b$externals$5d2f40$prisma$2f$client__$5b$external$5d$__$2840$prisma$2f$client$2c$__cjs$29$__["ParadigmStatus"].pending,
            formMap: Object.fromEntries(expectedSlots.map((slot)=>[
                    slot,
                    null
                ])),
            slotCount: expectedSlots.length
        }
    });
}
async function refreshParadigmFromForms(lemmaId, tx) {
    const client = getClient(tx);
    const forms = await client.verbForm.findMany({
        where: {
            lemmaId
        }
    });
    const formMap = Object.fromEntries(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$database$2f$src$2f$types$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["DEFAULT_PARADIGM_EXPECTED_SLOTS"].map((slot)=>[
            slot,
            null
        ]));
    for (const form of forms){
        formMap[form.slot] = form.normalizedForm;
    }
    const completedSlots = Object.values(formMap).filter(Boolean).length;
    const status = completedSlots === __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$database$2f$src$2f$types$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["DEFAULT_PARADIGM_EXPECTED_SLOTS"].length ? __TURBOPACK__imported__module__$5b$externals$5d2f40$prisma$2f$client__$5b$external$5d$__$2840$prisma$2f$client$2c$__cjs$29$__["ParadigmStatus"].filled : completedSlots > 0 ? __TURBOPACK__imported__module__$5b$externals$5d2f40$prisma$2f$client__$5b$external$5d$__$2840$prisma$2f$client$2c$__cjs$29$__["ParadigmStatus"].needs_review : __TURBOPACK__imported__module__$5b$externals$5d2f40$prisma$2f$client__$5b$external$5d$__$2840$prisma$2f$client$2c$__cjs$29$__["ParadigmStatus"].pending;
    const record = await client.verbParadigm.upsert({
        where: {
            lemmaId
        },
        update: {
            status,
            formMap,
            slotCount: __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$database$2f$src$2f$types$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["DEFAULT_PARADIGM_EXPECTED_SLOTS"].length
        },
        create: {
            lemmaId,
            status,
            formMap,
            slotCount: __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$database$2f$src$2f$types$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["DEFAULT_PARADIGM_EXPECTED_SLOTS"].length
        }
    });
    return {
        formMap,
        slotCount: record.slotCount,
        status: record.status
    };
}
async function listVerbsNeedingParadigmFill(limit, tx) {
    const client = getClient(tx);
    return client.verbLemma.findMany({
        where: {
            paradigm: {
                OR: [
                    {
                        status: __TURBOPACK__imported__module__$5b$externals$5d2f40$prisma$2f$client__$5b$external$5d$__$2840$prisma$2f$client$2c$__cjs$29$__["ParadigmStatus"].pending
                    },
                    {
                        status: __TURBOPACK__imported__module__$5b$externals$5d2f40$prisma$2f$client__$5b$external$5d$__$2840$prisma$2f$client$2c$__cjs$29$__["ParadigmStatus"].needs_review
                    }
                ]
            }
        },
        take: limit,
        orderBy: {
            frequencyRank: "asc"
        },
        include: {
            paradigm: true
        }
    });
}
async function seedLemmaWithForms(payload) {
    return __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$database$2f$src$2f$client$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["prisma"].$transaction(async (tx)=>{
        const lemma = await upsertVerbLemma({
            ...payload.lemma,
            sources: payload.sources ?? payload.lemma.sources
        }, tx);
        const result = await upsertVerbForms(lemma.id, payload.forms, tx);
        await ensureVerbParadigm(lemma.id, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$database$2f$src$2f$types$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["DEFAULT_PARADIGM_EXPECTED_SLOTS"], tx);
        await refreshParadigmFromForms(lemma.id, tx);
        return {
            lemma,
            forms: result
        };
    });
}
function buildStandardSlot(mood, tense, personNumber) {
    return `${mood}_${tense}_${personNumber}`;
}
function formFromRecord(record) {
    return {
        slot: record.slot,
        form: record.form,
        source: record.source,
        confidence: record.confidence,
        features: record.features
    };
}
function sourceFromDataset(dataset) {
    const normalized = dataset.toUpperCase();
    if (normalized.includes("WIK")) {
        return __TURBOPACK__imported__module__$5b$externals$5d2f40$prisma$2f$client__$5b$external$5d$__$2840$prisma$2f$client$2c$__cjs$29$__["DataSource"].WIKTEXTRACT;
    }
    if (normalized.includes("UNI")) {
        return __TURBOPACK__imported__module__$5b$externals$5d2f40$prisma$2f$client__$5b$external$5d$__$2840$prisma$2f$client$2c$__cjs$29$__["DataSource"].UNIMORPH;
    }
    return __TURBOPACK__imported__module__$5b$externals$5d2f40$prisma$2f$client__$5b$external$5d$__$2840$prisma$2f$client$2c$__cjs$29$__["DataSource"].MANUAL;
}
}),
"[project]/packages/database/src/index.ts [app-rsc] (ecmascript) <locals>", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([]);
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$database$2f$src$2f$client$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/database/src/client.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$database$2f$src$2f$types$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/database/src/types.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$database$2f$src$2f$verbs$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/database/src/verbs.ts [app-rsc] (ecmascript)");
;
;
;
}),
"[project]/apps/web/app/paradigms/page.tsx [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>ParadigmsPage
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/rsc/react-jsx-dev-runtime.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/client/app-dir/link.react-server.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$database$2f$src$2f$index$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/packages/database/src/index.ts [app-rsc] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$database$2f$src$2f$client$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/database/src/client.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$externals$5d2f40$prisma$2f$client__$5b$external$5d$__$2840$prisma$2f$client$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/@prisma/client [external] (@prisma/client, cjs)");
;
;
;
;
const STATUS_LABELS = {
    [__TURBOPACK__imported__module__$5b$externals$5d2f40$prisma$2f$client__$5b$external$5d$__$2840$prisma$2f$client$2c$__cjs$29$__["ParadigmStatus"].pending]: "Pending",
    [__TURBOPACK__imported__module__$5b$externals$5d2f40$prisma$2f$client__$5b$external$5d$__$2840$prisma$2f$client$2c$__cjs$29$__["ParadigmStatus"].needs_review]: "Needs review",
    [__TURBOPACK__imported__module__$5b$externals$5d2f40$prisma$2f$client__$5b$external$5d$__$2840$prisma$2f$client$2c$__cjs$29$__["ParadigmStatus"].filled]: "Filled"
};
const STATUS_BADGE = {
    [__TURBOPACK__imported__module__$5b$externals$5d2f40$prisma$2f$client__$5b$external$5d$__$2840$prisma$2f$client$2c$__cjs$29$__["ParadigmStatus"].pending]: "bg-amber-100 text-amber-800",
    [__TURBOPACK__imported__module__$5b$externals$5d2f40$prisma$2f$client__$5b$external$5d$__$2840$prisma$2f$client$2c$__cjs$29$__["ParadigmStatus"].needs_review]: "bg-sky-100 text-sky-800",
    [__TURBOPACK__imported__module__$5b$externals$5d2f40$prisma$2f$client__$5b$external$5d$__$2840$prisma$2f$client$2c$__cjs$29$__["ParadigmStatus"].filled]: "bg-emerald-100 text-emerald-800"
};
async function ParadigmsPage() {
    const lemmas = await __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$database$2f$src$2f$client$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["prisma"].verbLemma.findMany({
        orderBy: [
            {
                pilotSample: "desc"
            },
            {
                frequencyRank: "asc"
            }
        ],
        include: {
            paradigm: true
        },
        take: 200
    });
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "mx-auto flex w-full max-w-5xl flex-col gap-8 px-6 py-10",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("header", {
                className: "space-y-3",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("h1", {
                        className: "text-3xl font-semibold text-zinc-900",
                        children: "Spanish Verb Paradigms"
                    }, void 0, false, {
                        fileName: "[project]/apps/web/app/paradigms/page.tsx",
                        lineNumber: 29,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: "text-zinc-600",
                        children: "Browse the lemmas seeded from Wiktextract and UniMorph. Use this view to spot gaps before exporting the full 10k verb dataset."
                    }, void 0, false, {
                        fileName: "[project]/apps/web/app/paradigms/page.tsx",
                        lineNumber: 32,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: "text-xs text-zinc-500",
                        children: "Data sources: Wiktextract (CC BY-SA 3.0) and UniMorph (CC BY-SA 3.0). Additional completions generated with OpenAI GPT-5 Chat at temperature 0 using schema-enforced responses."
                    }, void 0, false, {
                        fileName: "[project]/apps/web/app/paradigms/page.tsx",
                        lineNumber: 36,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/apps/web/app/paradigms/page.tsx",
                lineNumber: 28,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "overflow-hidden rounded-xl border border-zinc-200 shadow-sm",
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("table", {
                    className: "min-w-full divide-y divide-zinc-200 bg-white",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("thead", {
                            className: "bg-zinc-50",
                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("tr", {
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                        className: "px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-zinc-500",
                                        children: "Lemma"
                                    }, void 0, false, {
                                        fileName: "[project]/apps/web/app/paradigms/page.tsx",
                                        lineNumber: 47,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                        className: "px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-zinc-500",
                                        children: "English Gloss"
                                    }, void 0, false, {
                                        fileName: "[project]/apps/web/app/paradigms/page.tsx",
                                        lineNumber: 50,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                        className: "px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-zinc-500",
                                        children: "Status"
                                    }, void 0, false, {
                                        fileName: "[project]/apps/web/app/paradigms/page.tsx",
                                        lineNumber: 53,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                        className: "px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-zinc-500",
                                        children: "Filled Slots"
                                    }, void 0, false, {
                                        fileName: "[project]/apps/web/app/paradigms/page.tsx",
                                        lineNumber: 56,
                                        columnNumber: 15
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/apps/web/app/paradigms/page.tsx",
                                lineNumber: 46,
                                columnNumber: 13
                            }, this)
                        }, void 0, false, {
                            fileName: "[project]/apps/web/app/paradigms/page.tsx",
                            lineNumber: 45,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("tbody", {
                            className: "divide-y divide-zinc-200",
                            children: lemmas.map((lemma)=>{
                                const status = lemma.paradigm?.status ?? __TURBOPACK__imported__module__$5b$externals$5d2f40$prisma$2f$client__$5b$external$5d$__$2840$prisma$2f$client$2c$__cjs$29$__["ParadigmStatus"].pending;
                                const formMap = lemma.paradigm?.formMap ?? {};
                                const filledCount = Object.values(formMap).filter(Boolean).length;
                                const slotCount = lemma.paradigm?.slotCount ?? 0;
                                return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("tr", {
                                    className: "hover:bg-zinc-50",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                            className: "px-4 py-3",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["default"], {
                                                    href: `/paradigms/${encodeURIComponent(lemma.lemma)}`,
                                                    className: "font-medium text-orange-600 hover:underline",
                                                    children: lemma.lemma
                                                }, void 0, false, {
                                                    fileName: "[project]/apps/web/app/paradigms/page.tsx",
                                                    lineNumber: 71,
                                                    columnNumber: 21
                                                }, this),
                                                lemma.pilotSample ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    className: "ml-2 inline-block rounded-full bg-orange-100 px-2 py-0.5 text-xs font-medium text-orange-700",
                                                    children: "Pilot"
                                                }, void 0, false, {
                                                    fileName: "[project]/apps/web/app/paradigms/page.tsx",
                                                    lineNumber: 78,
                                                    columnNumber: 23
                                                }, this) : null
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/apps/web/app/paradigms/page.tsx",
                                            lineNumber: 70,
                                            columnNumber: 19
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                            className: "px-4 py-3 text-sm text-zinc-600",
                                            children: lemma.englishGloss ?? "—"
                                        }, void 0, false, {
                                            fileName: "[project]/apps/web/app/paradigms/page.tsx",
                                            lineNumber: 83,
                                            columnNumber: 19
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                            className: "px-4 py-3 text-sm",
                                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                className: `inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold ${STATUS_BADGE[status]}`,
                                                children: STATUS_LABELS[status]
                                            }, void 0, false, {
                                                fileName: "[project]/apps/web/app/paradigms/page.tsx",
                                                lineNumber: 87,
                                                columnNumber: 21
                                            }, this)
                                        }, void 0, false, {
                                            fileName: "[project]/apps/web/app/paradigms/page.tsx",
                                            lineNumber: 86,
                                            columnNumber: 19
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                            className: "px-4 py-3 text-sm text-zinc-600",
                                            children: [
                                                filledCount,
                                                "/",
                                                slotCount || "—"
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/apps/web/app/paradigms/page.tsx",
                                            lineNumber: 91,
                                            columnNumber: 19
                                        }, this)
                                    ]
                                }, lemma.id, true, {
                                    fileName: "[project]/apps/web/app/paradigms/page.tsx",
                                    lineNumber: 69,
                                    columnNumber: 17
                                }, this);
                            })
                        }, void 0, false, {
                            fileName: "[project]/apps/web/app/paradigms/page.tsx",
                            lineNumber: 61,
                            columnNumber: 11
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/apps/web/app/paradigms/page.tsx",
                    lineNumber: 44,
                    columnNumber: 9
                }, this)
            }, void 0, false, {
                fileName: "[project]/apps/web/app/paradigms/page.tsx",
                lineNumber: 43,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/apps/web/app/paradigms/page.tsx",
        lineNumber: 27,
        columnNumber: 5
    }, this);
}
}),
"[project]/apps/web/app/paradigms/page.tsx [app-rsc] (ecmascript, Next.js Server Component)", ((__turbopack_context__) => {

__turbopack_context__.n(__turbopack_context__.i("[project]/apps/web/app/paradigms/page.tsx [app-rsc] (ecmascript)"));
}),
];

//# sourceMappingURL=%5Broot-of-the-server%5D__0f470bd1._.js.map