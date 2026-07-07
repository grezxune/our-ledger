import { NextResponse } from "next/server";
import { getAuthSession } from "@/lib/auth/session";
import { isAiConfigured } from "@/lib/ai/openrouter";
import { analyzeAndCreateImport } from "@/lib/data/statements";

export const maxDuration = 300;

interface RouteContext {
  params: Promise<{ id: string }>;
}

/**
 * Classifies an uploaded credit card / bank statement and stores the resulting import.
 */
export async function POST(request: Request, context: RouteContext) {
  const session = await getAuthSession();
  const email = session?.user?.email?.trim().toLowerCase();
  if (!email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!isAiConfigured()) {
    return NextResponse.json(
      { error: "AI analysis is not configured. Ask an administrator to set OPENROUTER_API_KEY." },
      { status: 503 },
    );
  }

  const { id: entityId } = await context.params;
  const formData = await request.formData();
  const file = formData.get("file");
  const month = String(formData.get("month") || "").trim() || undefined;
  const budgetId = String(formData.get("budgetId") || "").trim() || undefined;

  if (!(file instanceof File) || file.size <= 0) {
    return NextResponse.json({ error: "A statement file is required." }, { status: 400 });
  }

  try {
    const result = await analyzeAndCreateImport(email, entityId, { file, month, budgetId });
    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to analyze statement.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
