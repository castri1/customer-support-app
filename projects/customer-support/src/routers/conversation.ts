import { z } from "zod"
import { publicProcedure, router } from "../trpc"
import { mapConversationSummary } from "../mappers"

export const conversationRouter = router({
	getSummary: publicProcedure
		.input(z.object({ ticketId: z.string() }))
		.query(async ({ ctx, input }) => {
			const ticket = await ctx.db.ticket.findUnique({
				where: { ticketId: input.ticketId },
				select: { aiSummary: true },
			})
			if (!ticket) return null
			return mapConversationSummary(input.ticketId, ticket.aiSummary)
		}),
})
