import { v } from "convex/values";
import type { Id } from "../_generated/dataModel";
import type { MutationCtx } from "../_generated/server";
import { authenticatedMutation } from "../lib/authFunctions";
import { recordAuditEvent } from "../lib/audit";
import { requireMembership } from "../lib/permissions";
import { nowIso } from "../lib/time";
import { accountPurposeValidator } from "../lib/validators";

const createAccountInputValidator = v.object({
  name: v.string(),
  currency: v.string(),
  purpose: accountPurposeValidator,
  institutionId: v.id("entityInstitutions"),
});

async function requireEntityInstitution(
  ctx: MutationCtx,
  entityId: Id<"entities">,
  institutionId?: Id<"entityInstitutions">,
) {
  if (!institutionId) {
    return null;
  }

  const institution = await ctx.db.get(institutionId);
  if (!institution || institution.entityId !== entityId) {
    throw new Error("Selected institution is not available for this entity.");
  }

  return institution;
}

async function countAccountReferences(
  ctx: MutationCtx,
  entityId: Id<"entities">,
  accountId: Id<"entityAccounts">,
) {
  const [recurringExpenses, unplannedIncome, oneOffExpenses, accountBalances, reconciliations] = await Promise.all([
    ctx.db
      .query("budgetRecurringExpenses")
      .withIndex("by_entityId", (q) => q.eq("entityId", entityId))
      .collect(),
    ctx.db
      .query("budgetUnplannedIncomeSources")
      .withIndex("by_entityId_month", (q) => q.eq("entityId", entityId))
      .collect(),
    ctx.db
      .query("budgetOneOffExpenseEntries")
      .withIndex("by_entityId_month", (q) => q.eq("entityId", entityId))
      .collect(),
    ctx.db
      .query("budgetMonthlyAccountBalances")
      .withIndex("by_entityId_month", (q) => q.eq("entityId", entityId))
      .collect(),
    ctx.db
      .query("budgetCreditCardReconciliations")
      .withIndex("by_entityId_month", (q) => q.eq("entityId", entityId))
      .collect(),
  ]);

  return {
    recurringExpenses: recurringExpenses.filter((item) => item.accountId === accountId).length,
    unplannedIncome: unplannedIncome.filter((item) => item.accountId === accountId).length,
    oneOffExpenses: oneOffExpenses.filter((item) => item.accountId === accountId).length,
    accountBalances: accountBalances.filter((item) => item.accountId === accountId).length,
    reconciliations: reconciliations.filter((item) => item.accountId === accountId).length,
  };
}

/**
 * Creates a user-defined account reference for budget attribution and monthly reports.
 */
export const create = authenticatedMutation({
  args: {
    userId: v.id("users"),
    entityId: v.id("entities"),
    input: createAccountInputValidator,
  },
  handler: async (ctx, args) => {
    await requireMembership(ctx, args.userId, args.entityId);
    const institution = await requireEntityInstitution(ctx, args.entityId, args.input.institutionId);
    if (!institution) throw new Error("Institution is required.");
    const now = nowIso();
    const trimmedName = args.input.name.trim();
    const trimmedCurrency = args.input.currency.trim().toUpperCase();
    if (!trimmedName) throw new Error("Account name is required.");
    if (!trimmedCurrency) throw new Error("Currency is required.");

    const accountId = await ctx.db.insert("entityAccounts", {
      entityId: args.entityId,
      name: trimmedName,
      currency: trimmedCurrency,
      purpose: args.input.purpose,
      institutionId: args.input.institutionId,
      institutionName: institution.name,
      createdByUserId: args.userId,
      createdAt: now,
      updatedAt: now,
    });

    await recordAuditEvent(ctx, {
      actorUserId: args.userId,
      entityId: args.entityId,
      action: "account.created",
      target: accountId,
      metadata: {
        entityId: String(args.entityId),
        accountId: String(accountId),
        name: trimmedName,
        currency: trimmedCurrency,
        purpose: args.input.purpose,
        institutionId: String(args.input.institutionId),
        institutionName: institution.name,
      },
    });

    return accountId;
  },
});

/**
 * Updates an entity account's metadata for budget attribution and display.
 */
export const update = authenticatedMutation({
  args: {
    userId: v.id("users"),
    accountId: v.id("entityAccounts"),
    input: createAccountInputValidator,
  },
  handler: async (ctx, args) => {
    const account = await ctx.db.get(args.accountId);
    if (!account) {
      throw new Error("Account not found.");
    }

    await requireMembership(ctx, args.userId, account.entityId);
    const institution = await requireEntityInstitution(ctx, account.entityId, args.input.institutionId);
    if (!institution) throw new Error("Institution is required.");
    const now = nowIso();
    const trimmedName = args.input.name.trim();
    const trimmedCurrency = args.input.currency.trim().toUpperCase();
    if (!trimmedName) throw new Error("Account name is required.");
    if (!trimmedCurrency) throw new Error("Currency is required.");

    await ctx.db.patch(args.accountId, {
      name: trimmedName,
      currency: trimmedCurrency,
      purpose: args.input.purpose,
      institutionId: args.input.institutionId,
      institutionName: institution.name,
      updatedAt: now,
    });

    await recordAuditEvent(ctx, {
      actorUserId: args.userId,
      entityId: account.entityId,
      action: "account.updated",
      target: args.accountId,
      metadata: {
        entityId: String(account.entityId),
        accountId: String(args.accountId),
        name: trimmedName,
        currency: trimmedCurrency,
        purpose: args.input.purpose,
        institutionId: String(args.input.institutionId),
        institutionName: institution.name,
      },
    });
  },
});

/**
 * Removes an unused entity account after verifying that no budget items still reference it.
 */
export const remove = authenticatedMutation({
  args: {
    userId: v.id("users"),
    accountId: v.id("entityAccounts"),
  },
  handler: async (ctx, args) => {
    const account = await ctx.db.get(args.accountId);
    if (!account) {
      throw new Error("Account not found.");
    }

    await requireMembership(ctx, args.userId, account.entityId);
    const references = await countAccountReferences(ctx, account.entityId, args.accountId);
    const totalReferences = Object.values(references).reduce((sum, count) => sum + count, 0);
    if (totalReferences > 0) {
      throw new Error(
        `This account is still used by ${totalReferences} budget item${totalReferences === 1 ? "" : "s"}. Reassign or remove those entries before deleting the account.`,
      );
    }

    await ctx.db.delete(args.accountId);
    await recordAuditEvent(ctx, {
      actorUserId: args.userId,
      entityId: account.entityId,
      action: "account.removed",
      target: args.accountId,
      metadata: {
        entityId: String(account.entityId),
        accountId: String(args.accountId),
        name: account.name,
        currency: account.currency,
        purpose: account.purpose || "other",
        institutionId: account.institutionId ? String(account.institutionId) : "",
        institutionName: account.institutionName || "",
      },
    });
  },
});
