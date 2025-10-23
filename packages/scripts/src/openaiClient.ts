import OpenAI from "openai";
import { z, type ZodSchema } from "zod";
import { zodToJsonSchema } from "zod-to-json-schema";

import {
  OPENAI_AUDIT_MODEL,
  OPENAI_COMPLETION_MODEL,
  OPENAI_TEMPERATURE,
} from "./config";
import { logger } from "./logger";

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const RequestSchema = z.object({
  prompt: z.string(),
  model: z.string().optional(),
});

export interface ChatSchemaCallInput<T> {
  prompt: string;
  schema: ZodSchema<T>;
  model?: string;
}

export async function callStructuredChat<T>({
  prompt,
  schema,
  model = OPENAI_COMPLETION_MODEL,
}: ChatSchemaCallInput<T>): Promise<T> {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error("OPENAI_API_KEY is required to call OpenAI APIs");
  }

  const parsedRequest = RequestSchema.safeParse({ prompt, model });
  if (!parsedRequest.success) {
    throw parsedRequest.error;
  }

  const jsonSchema = zodToJsonSchema(schema, {
    name: "structured_response",
  });

  const response = await client.responses.create({
    model,
    temperature: OPENAI_TEMPERATURE,
    response_format: {
      type: "json_schema",
      json_schema: {
        name: "structured_response",
        schema: jsonSchema,
      },
    },
    input: [
      {
        role: "system",
        content: [
          {
            type: "text",
            text: "You are a linguist specializing in Spanish verb morphology. Respond strictly in JSON that satisfies the provided JSON Schema.",
          },
        ],
      },
      {
        role: "user",
        content: [{ type: "text", text: prompt }],
      },
    ],
  });

  const textOutput = response.output?.[0]?.content?.find(
    (item) => item.type === "output_text"
  );

  const jsonText =
    response.output_text?.trim() ??
    (textOutput?.type === "output_text" ? textOutput.text : undefined);

  if (!jsonText) {
    logger.error(
      `No JSON payload in OpenAI response: ${JSON.stringify(response)}`
    );
    throw new Error("OpenAI response missing JSON output");
  }

  const parsed = schema.safeParse(JSON.parse(jsonText));
  if (!parsed.success) {
    logger.error(`Failed to parse OpenAI response: ${parsed.error.message}`);
    throw parsed.error;
  }

  return parsed.data;
}

export function getCompletionModel() {
  return OPENAI_COMPLETION_MODEL;
}

export function getAuditModel() {
  return OPENAI_AUDIT_MODEL;
}
