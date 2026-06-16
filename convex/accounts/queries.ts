import { v } from "convex/values";
import { authenticatedQuery } from "../lib/authFunctions";
import { requireMembership } from "../lib/permissions";

function mapAccount(account: {
  _id: string;
  entityId: string;
  name: string;
  currency: string;
  purpose?: "income" | "expense_funding" | "credit_card" | "payoff_reserve" | "other";
  institutionId?: string;
  institutionName?: string;
  createdAt: string;
  updatedAt: string;
}) {
  return {
    id: account._id,
    entityId: account.entityId,
    name: account.name,
    currency: account.currency,
    purpose: account.purpose || "other",
    institutionId: account.institutionId,
    institutionName: account.institutionName,
    createdAt: account.createdAt,
    updatedAt: account.updatedAt,
  };
}

/**
 * Lists user-defined accounts for an authorized entity member.
 */
export const listByEntity = authenticatedQuery({
  args: {
    userId: v.id("users"),
    entityId: v.id("entities"),
  },
  handler: async (ctx, args) => {
    await requireMembership(ctx, args.userId, args.entityId);

    const accounts = await ctx.db
      .query("entityAccounts")
      .withIndex("by_entityId", (q) => q.eq("entityId", args.entityId))
      .collect();

    return accounts
      .sort((left, right) => left.name.localeCompare(right.name) || left.createdAt.localeCompare(right.createdAt))
      .map(mapAccount);
  },
});
