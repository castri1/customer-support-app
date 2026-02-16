import { z } from "zod"
import { publicProcedure, router } from "../trpc"
import { mapMessage } from "../mappers"

function mapSenderToAuthorType(sender: string): string {
	switch (sender) {
		case "buyer":
			return "BUYER"
		case "bot":
			return "AI"
		case "agent":
			return "AGENT_FULFILLMENT"
		case "system":
			return "SYSTEM"
		default:
			return "SYSTEM"
	}
}

export const messageRouter = router({
	send: publicProcedure
		.input(
			z.object({
				ticketId: z.string(),
				sender: z.string(),
				senderName: z.string(),
				type: z.string().default("text"),
				content: z.string(),
			}),
		)
		.mutation(async ({ ctx, input }) => {
			const msg = await ctx.db.message.create({
				data: {
					ticketId: input.ticketId,
					authorType: mapSenderToAuthorType(input.sender) as "BUYER" | "AI" | "AGENT_FULFILLMENT" | "AGENT_SELLER" | "SYSTEM",
					authorId: ctx.agentId,
					contentText: input.content,
					contentType: input.type,
					isRead: true,
				},
			})

			await ctx.db.ticket.update({
				where: { ticketId: input.ticketId },
				data: { updatedAt: new Date() },
			})

			return mapMessage(msg)
		}),

	markAsRead: publicProcedure
		.input(z.object({ ticketId: z.string() }))
		.mutation(async ({ ctx, input }) => {
			await ctx.db.message.updateMany({
				where: { ticketId: input.ticketId, isRead: false },
				data: { isRead: true },
			})
			return true
		}),
})
