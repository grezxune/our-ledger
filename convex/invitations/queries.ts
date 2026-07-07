import { authenticatedQuery } from "../lib/authFunctions";
import { v } from "convex/values";
import { requireOwner } from "../lib/permissions";
import { requireUserById } from "../lib/users";

function mapInvitation(invitation: {
  _id: string;
  entityId: string;
  email: string;
  role: "owner" | "user";
  status: "pending" | "accepted" | "revoked" | "declined" | "expired";
  invitedByUserId: string;
  createdAt: string;
}) {
  return {
    id: invitation._id,
    entityId: invitation.entityId,
    email: invitation.email,
    role: invitation.role,
    status: invitation.status,
    invitedBy: invitation.invitedByUserId,
    createdAt: invitation.createdAt,
  };
}

/**
 * Lists invitations by entity for owners.
 */
export const listEntityInvitations = authenticatedQuery({
  args: {
    userId: v.id("users"),
    entityId: v.id("entities"),
  },
  handler: async (ctx, args) => {
    await requireOwner(ctx, args.userId, args.entityId);

    const invitations = await ctx.db
      .query("invitations")
      .withIndex("by_entityId", (q) => q.eq("entityId", args.entityId))
      .collect();

    return invitations.sort((a, b) => b.createdAt.localeCompare(a.createdAt)).map(mapInvitation);
  },
});

/**
 * Lists invitations addressed to the current user, enriched with the
 * inviting entity's name and inviter email so invite UI can present
 * meaningful context instead of raw ids.
 */
export const listUserInvitations = authenticatedQuery({
  args: {
    userId: v.id("users"),
  },
  handler: async (ctx, args) => {
    const user = await requireUserById(ctx, args.userId);
    const invitations = await ctx.db
      .query("invitations")
      .withIndex("by_email_status", (q) => q.eq("email", user.email).eq("status", "pending"))
      .collect();

    const sorted = invitations.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    return Promise.all(
      sorted.map(async (invitation) => {
        const [entity, inviter] = await Promise.all([
          ctx.db.get(invitation.entityId),
          ctx.db.get(invitation.invitedByUserId),
        ]);
        return {
          ...mapInvitation(invitation),
          entityName: entity?.name,
          entityType: entity?.type,
          invitedByEmail: inviter?.email,
        };
      }),
    );
  },
});
