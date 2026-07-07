import "server-only";
import {
  STATEMENT_MODEL,
  createStructuredCompletion,
  type OpenRouterContentPart,
} from "@/lib/ai/openrouter";

export type StatementSource = "pdf" | "csv" | "text" | "image";

export interface ClassifiedTransaction {
  date: string;
  description: string;
  merchant?: string;
  category: string;
  direction: "debit" | "credit";
  amountCents: number;
}

export interface StatementClassification {
  source: StatementSource;
  model: string;
  accountName?: string;
  summary: string;
  transactions: ClassifiedTransaction[];
}

export interface StatementInput {
  fileName: string;
  mimeType: string;
  bytes?: ArrayBuffer;
  text?: string;
  categories: string[];
}

const RESULT_SCHEMA = {
  type: "object",
  additionalProperties: false,
  properties: {
    accountName: { type: "string", description: "Card or account name if shown on the statement." },
    summary: {
      type: "string",
      description: "Two or three sentences on spending patterns and any categories that look high.",
    },
    transactions: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        properties: {
          date: { type: "string", description: "Transaction date as YYYY-MM-DD." },
          description: { type: "string", description: "Raw line-item description from the statement." },
          merchant: { type: "string", description: "Normalized merchant name." },
          category: { type: "string", description: "Spending category for this transaction." },
          direction: {
            type: "string",
            enum: ["debit", "credit"],
            description: "debit for purchases/charges, credit for payments/refunds.",
          },
          amountCents: { type: "integer", description: "Absolute amount in cents (always positive)." },
        },
        required: ["date", "description", "category", "direction", "amountCents"],
      },
    },
  },
  required: ["summary", "transactions"],
} as const;

function resolveSource(mimeType: string): StatementSource {
  if (mimeType === "application/pdf") return "pdf";
  if (mimeType.startsWith("image/")) return "image";
  if (mimeType === "text/csv") return "csv";
  return "text";
}

function buildSystemPrompt(categories: string[]): string {
  const known = categories.length
    ? `Prefer these existing categories when a transaction clearly fits one: ${categories.join(", ")}. Create a concise new category only when none fit.`
    : "Use concise, consistent category names (e.g. Groceries, Dining, Transportation, Utilities, Subscriptions).";
  return [
    "You are a meticulous personal-finance assistant. Extract every transaction line item from the credit card or bank statement provided.",
    "For each line item, return the date, the original description, a normalized merchant name, a spending category, the direction, and the amount in positive integer cents.",
    "Treat purchases, fees, and interest as `debit`. Treat payments, statement credits, and refunds as `credit`.",
    known,
    "Then write a short plain-language summary highlighting the largest categories and anything that looks like overspending. Do not invent transactions that are not present.",
    "Respond with only a JSON object matching the requested schema.",
  ].join(" ");
}

function buildContent(input: StatementInput): { content: OpenRouterContentPart[]; usesPdf: boolean } {
  const source = resolveSource(input.mimeType);
  const instruction: OpenRouterContentPart = {
    type: "text",
    text: `Statement file: ${input.fileName}. Extract and categorize all transactions.`,
  };

  if (source === "pdf" && input.bytes) {
    const base64 = Buffer.from(input.bytes).toString("base64");
    return {
      usesPdf: true,
      content: [
        instruction,
        { type: "file", file: { filename: input.fileName, file_data: `data:application/pdf;base64,${base64}` } },
      ],
    };
  }
  if (source === "image" && input.bytes) {
    const base64 = Buffer.from(input.bytes).toString("base64");
    return {
      usesPdf: false,
      content: [instruction, { type: "image_url", image_url: { url: `data:${input.mimeType};base64,${base64}` } }],
    };
  }
  const body = input.text ?? (input.bytes ? Buffer.from(input.bytes).toString("utf-8") : "");
  return {
    usesPdf: false,
    content: [{ type: "text", text: `${instruction.text}\n\nStatement contents:\n${body}` }],
  };
}

function normalizeResult(parsed: unknown): Omit<StatementClassification, "source" | "model"> {
  const value = (parsed ?? {}) as Record<string, unknown>;
  const rawTransactions = Array.isArray(value.transactions) ? value.transactions : [];
  const transactions: ClassifiedTransaction[] = rawTransactions.map((entry) => {
    const item = entry as Record<string, unknown>;
    const amount = Math.round(Number(item.amountCents) || 0);
    return {
      date: String(item.date || "").slice(0, 10),
      description: String(item.description || "").trim() || "Unknown",
      merchant: item.merchant ? String(item.merchant).trim() : undefined,
      category: String(item.category || "").trim() || "Uncategorized",
      direction: item.direction === "credit" ? "credit" : "debit",
      amountCents: Math.max(amount, 0),
    };
  });
  return {
    accountName: value.accountName ? String(value.accountName).trim() : undefined,
    summary: String(value.summary || "").trim(),
    transactions: transactions.filter((item) => item.amountCents > 0 && item.date.length === 10),
  };
}

/**
 * Sends a statement to OpenRouter and returns structured, categorized transactions.
 */
export async function classifyStatement(input: StatementInput): Promise<StatementClassification> {
  const source = resolveSource(input.mimeType);
  const { content, usesPdf } = buildContent(input);

  const raw = await createStructuredCompletion({
    model: STATEMENT_MODEL,
    system: buildSystemPrompt(input.categories),
    content,
    schema: RESULT_SCHEMA,
    schemaName: "statement_extraction",
    plugins: usesPdf ? [{ id: "file-parser", pdf: { engine: "pdf-text" } }] : undefined,
  });

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error("The AI response could not be parsed as JSON.");
  }

  return { source, model: STATEMENT_MODEL, ...normalizeResult(parsed) };
}
