import "server-only";

/**
 * Default OpenRouter model slug used for statement classification.
 *
 * Override per-deployment with the `OPENROUTER_MODEL` environment variable. Any
 * multimodal model slug from https://openrouter.ai/models works (it must accept
 * PDF/image input and JSON structured outputs for full statement support).
 */
export const STATEMENT_MODEL = process.env.OPENROUTER_MODEL || "anthropic/claude-sonnet-4.5";

const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";

export type OpenRouterContentPart =
  | { type: "text"; text: string }
  | { type: "image_url"; image_url: { url: string } }
  | { type: "file"; file: { filename: string; file_data: string } };

export type OpenRouterMessageContent = string | OpenRouterContentPart[];

interface StructuredCompletionParams {
  model: string;
  system: string;
  content: OpenRouterMessageContent;
  schema: object;
  schemaName: string;
  plugins?: unknown[];
  maxTokens?: number;
}

/**
 * Returns true when an OpenRouter API key is configured for server-side AI calls.
 */
export function isAiConfigured(): boolean {
  return Boolean(process.env.OPENROUTER_API_KEY);
}

function stripJsonFences(text: string): string {
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
  return (fenced ? fenced[1] : text).trim();
}

/**
 * Calls OpenRouter's chat completions endpoint with a JSON schema and returns the
 * raw JSON string from the model. Throws a clear error when unconfigured or on failure.
 */
export async function createStructuredCompletion(params: StructuredCompletionParams): Promise<string> {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    throw new Error(
      "AI features are not configured. Set the OPENROUTER_API_KEY environment variable to enable statement analysis.",
    );
  }

  const response = await fetch(OPENROUTER_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "X-Title": "Our Ledger",
    },
    body: JSON.stringify({
      model: params.model,
      max_tokens: params.maxTokens ?? 32000,
      messages: [
        { role: "system", content: params.system },
        { role: "user", content: params.content },
      ],
      response_format: {
        type: "json_schema",
        json_schema: { name: params.schemaName, strict: false, schema: params.schema },
      },
      ...(params.plugins ? { plugins: params.plugins } : {}),
    }),
  });

  if (!response.ok) {
    let detail = "";
    try {
      const body = (await response.json()) as { error?: { message?: string } };
      detail = body.error?.message || "";
    } catch {
      detail = await response.text().catch(() => "");
    }
    throw new Error(`OpenRouter request failed (${response.status}). ${detail}`.trim());
  }

  const data = (await response.json()) as {
    choices?: Array<{ message?: { content?: string | null } }>;
  };
  const content = data.choices?.[0]?.message?.content;
  if (typeof content !== "string" || content.trim().length === 0) {
    throw new Error("The AI response did not contain a structured result.");
  }

  return stripJsonFences(content);
}
