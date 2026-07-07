import "server-only";
import { api } from "@convex/_generated/api";
import { asId, createAuthenticatedConvexClient } from "@/lib/data/convex";
import { ensureUser } from "@/lib/data/users";
import { classifyStatement } from "@/lib/ai/statement-classifier";

const MAX_FILE_BYTES = 15 * 1024 * 1024;
const SUPPORTED_MIME_PREFIXES = ["application/pdf", "text/", "image/"];

interface AnalyzeInput {
  file: File;
  month?: string;
  budgetId?: string;
}

function resolveMonth(month: string | undefined): string {
  if (month && /^\d{4}-\d{2}$/.test(month)) {
    return month;
  }
  return new Date().toISOString().slice(0, 7);
}

function assertSupported(file: File) {
  if (file.size <= 0) {
    throw new Error("The uploaded statement is empty.");
  }
  if (file.size > MAX_FILE_BYTES) {
    throw new Error("Statement files must be 15MB or smaller.");
  }
  const mimeType = file.type || "text/plain";
  if (!SUPPORTED_MIME_PREFIXES.some((prefix) => mimeType.startsWith(prefix))) {
    throw new Error("Unsupported file type. Upload a PDF, CSV, image, or text statement.");
  }
}

/**
 * Classifies an uploaded statement with Claude and persists the import for an entity member.
 */
export async function analyzeAndCreateImport(userEmail: string, entityId: string, input: AnalyzeInput) {
  assertSupported(input.file);
  const user = await ensureUser(userEmail);
  const userId = asId<"users">(user.id);
  const resolvedEntityId = asId<"entities">(entityId);
  const month = resolveMonth(input.month);

  const client = await createAuthenticatedConvexClient(userEmail);
  const categories: Array<{ name: string }> = await client.query(api.expenseCategories.queries.listByEntity, {
    userId,
    entityId: resolvedEntityId,
  });

  const classification = await classifyStatement({
    fileName: input.file.name,
    mimeType: input.file.type || "text/plain",
    bytes: await input.file.arrayBuffer(),
    categories: categories.map((category) => category.name),
  });

  if (classification.transactions.length === 0) {
    throw new Error("No transactions could be read from this statement. Try a clearer file.");
  }

  const result = await client.mutation(api.statements.mutations.createImport, {
    userId,
    entityId: resolvedEntityId,
    budgetId: input.budgetId ? asId<"entityBudgets">(input.budgetId) : undefined,
    month,
    fileName: input.file.name,
    source: classification.source,
    model: classification.model,
    accountName: classification.accountName,
    summary: classification.summary,
    transactions: classification.transactions,
  });

  return {
    importId: result.importId,
    month,
    transactionCount: classification.transactions.length,
  };
}
