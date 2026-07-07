import { v } from "convex/values";
import { authenticatedMutation } from "../lib/authFunctions";
import { recordAuditEvent } from "../lib/audit";
import { requireMembership } from "../lib/permissions";
import { nowIso } from "../lib/time";
import { requireUserById } from "../lib/users";
import {
  statementDirectionValidator,
  statementSourceValidator,
} from "../lib/validators";
import type { Id } from "../_generated/dataModel";

const classifiedTransactionValidator = v.object({
  date: v.string(),
  description: v.string(),
  merchant: v.optional(v.string()),
  category: v.string(),
  direction: statementDirectionValidator,
  amountCents: v.number(),
});

/**
 * Persists an AI-classified statement import plus its line items for an entity member.
 */
export const createImport = authenticatedMutation({
  args: {
    userId: v.id("users"),
    entityId: v.id("entities"),
    budgetId: v.optional(v.id("entityBudgets")),
    month: v.string(),
    fileName: v.string(),
    source: statementSourceValidator,
    model: v.string(),
    accountName: v.optional(v.string()),
    summary: v.optional(v.string()),
    transactions: v.array(classifiedTransactionValidator),
  },
  handler: async (ctx, args) => {
    await requireMembership(ctx, args.userId, args.entityId);
    const actor = await requireUserById(ctx, args.userId);
    const now = nowIso();

    const totalSpendCents = args.transactions
      .filter((item) => item.direction === "debit")
      .reduce((sum, item) => sum + Math.max(item.amountCents, 0), 0);
    const totalIncomeCents = args.transactions
      .filter((item) => item.direction === "credit")
      .reduce((sum, item) => sum + Math.max(item.amountCents, 0), 0);

    const importId = await ctx.db.insert("statementImports", {
      entityId: args.entityId,
      budgetId: args.budgetId,
      month: args.month,
      fileName: args.fileName,
      source: args.source,
      status: "complete",
      model: args.model,
      accountName: args.accountName,
      summary: args.summary,
      totalSpendCents,
      totalIncomeCents,
      transactionCount: args.transactions.length,
      createdByUserId: args.userId,
      createdByEmail: actor.email,
      createdAt: now,
      updatedAt: now,
    });

    await Promise.all(
      args.transactions.map((item) =>
        ctx.db.insert("statementTransactions", {
          importId,
          entityId: args.entityId,
          month: args.month,
          date: item.date,
          description: item.description,
          merchant: item.merchant,
          category: item.category,
          direction: item.direction,
          amountCents: Math.max(Math.round(item.amountCents), 0),
          createdAt: now,
        }),
      ),
    );

    await recordAuditEvent(ctx, {
      actorUserId: args.userId,
      entityId: args.entityId,
      action: "statement.imported",
      target: importId,
      metadata: {
        entityId: String(args.entityId),
        importId: String(importId),
        month: args.month,
        source: args.source,
        transactionCount: String(args.transactions.length),
        totalSpendCents: String(totalSpendCents),
      },
    });

    return { importId };
  },
});

/**
 * Removes a statement import and all of its classified line items.
 */
export const removeImport = authenticatedMutation({
  args: {
    userId: v.id("users"),
    importId: v.id("statementImports"),
  },
  handler: async (ctx, args) => {
    const statement = await ctx.db.get(args.importId);
    if (!statement) {
      throw new Error("Statement import not found.");
    }
    await requireMembership(ctx, args.userId, statement.entityId);

    const lineItems = await ctx.db
      .query("statementTransactions")
      .withIndex("by_importId", (q) => q.eq("importId", args.importId))
      .collect();
    await Promise.all(lineItems.map((item) => ctx.db.delete(item._id)));
    await ctx.db.delete(args.importId);

    await recordAuditEvent(ctx, {
      actorUserId: args.userId,
      entityId: statement.entityId,
      action: "statement.removed",
      target: args.importId,
      metadata: {
        entityId: String(statement.entityId),
        importId: String(args.importId),
      },
    });

    return { success: true };
  },
});

/**
 * Posts classified statement debits into the ledger as posted expense transactions.
 */
export const importToLedger = authenticatedMutation({
  args: {
    userId: v.id("users"),
    importId: v.id("statementImports"),
  },
  handler: async (ctx, args) => {
    const statement = await ctx.db.get(args.importId);
    if (!statement) {
      throw new Error("Statement import not found.");
    }
    await requireMembership(ctx, args.userId, statement.entityId);
    if (statement.ledgerImportedAt) {
      throw new Error("This statement has already been imported to the ledger.");
    }
    const actor = await requireUserById(ctx, args.userId);
    const now = nowIso();

    const lineItems = await ctx.db
      .query("statementTransactions")
      .withIndex("by_importId", (q) => q.eq("importId", args.importId))
      .collect();

    let postedCount = 0;
    for (const item of lineItems) {
      const transactionId: Id<"transactions"> = await ctx.db.insert("transactions", {
        entityId: statement.entityId,
        kind: "one_off",
        type: item.direction === "credit" ? "income" : "expense",
        status: "posted",
        amountCents: item.amountCents,
        date: item.date,
        category: item.category,
        notes: `Imported from ${statement.fileName}`,
        payee: item.merchant || item.description,
        createdByUserId: args.userId,
        createdByEmail: actor.email,
        createdAt: now,
        updatedAt: now,
      });
      postedCount += transactionId ? 1 : 0;
    }

    await ctx.db.patch(args.importId, { ledgerImportedAt: now, updatedAt: now });

    await recordAuditEvent(ctx, {
      actorUserId: args.userId,
      entityId: statement.entityId,
      action: "statement.importedToLedger",
      target: args.importId,
      metadata: {
        entityId: String(statement.entityId),
        importId: String(args.importId),
        postedCount: String(postedCount),
      },
    });

    return { postedCount };
  },
});
