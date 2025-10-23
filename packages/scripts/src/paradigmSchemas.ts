import { z } from "zod";

export const GeneratedFormSchema = z.object({
  slot: z.string(),
  form: z.string().min(1),
  confidence: z.number().min(0).max(1).optional(),
  rationale: z.string().optional(),
});

export const ParadigmGenerationSchema = z.object({
  lemma: z.string(),
  forms: z.array(GeneratedFormSchema).max(200),
  notes: z.string().optional(),
});

export type ParadigmGeneration = z.infer<typeof ParadigmGenerationSchema>;

export const AuditIssueSchema = z.object({
  slot: z.string(),
  severity: z.enum(["critical", "major", "minor"]),
  description: z.string(),
  recommendation: z.string().optional(),
});

export const ParadigmAuditSchema = z.object({
  lemma: z.string(),
  verdict: z.enum(["pass", "changes_requested", "reject"]),
  summary: z.string(),
  issues: z.array(AuditIssueSchema).default([]),
  modelNotes: z.string().optional(),
});

export type ParadigmAudit = z.infer<typeof ParadigmAuditSchema>;
