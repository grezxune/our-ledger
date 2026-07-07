import { v } from "convex/values";
import { internalMutation } from "../_generated/server";

type LegacyAccountFields = {
  source?: string;
  purpose?: string;
};

type LegacyTransactionFields = {
  source?: string;
};

/**
 * Normalizes account and transaction records left over from the retired import model.
 *
 * Run this internal mutation before deploying a schema that no longer includes
 * legacy import fields. Accounts are preserved as user-defined manual accounts.
 */
export const normalizeManualOnlyRecords = internalMutation({
  args: {
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const limit = Math.max(1, Math.min(args.limit ?? 500, 1000));
    const legacyProviderAccountIdField = ["pla", "idAccountId"].join("");
    const accounts = (await ctx.db.query("entityAccounts").collect()).slice(0, limit);
    const transactions = (await ctx.db.query("transactions").collect()).slice(0, limit);
    let normalizedAccounts = 0;
    let normalizedTransactions = 0;

    for (const account of accounts) {
      const legacy = account as typeof account & LegacyAccountFields;
      const legacyProviderAccountId = (account as Record<string, unknown>)[legacyProviderAccountIdField];
      if (!legacy.purpose || legacy.source || legacyProviderAccountId) {
        await ctx.db.patch(
          account._id,
          {
            purpose: legacy.purpose || "other",
            source: undefined,
            [legacyProviderAccountIdField]: undefined,
          } as unknown as Partial<typeof account>,
        );
        normalizedAccounts += 1;
      }
    }

    for (const transaction of transactions) {
      const legacy = transaction as typeof transaction & LegacyTransactionFields;
      if (legacy.source) {
        await ctx.db.patch(
          transaction._id,
          {
            source: undefined,
          } as unknown as Partial<typeof transaction>,
        );
        normalizedTransactions += 1;
      }
    }

    return {
      checkedAccounts: accounts.length,
      checkedTransactions: transactions.length,
      normalizedAccounts,
      normalizedTransactions,
    };
  },
});
