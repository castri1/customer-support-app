import { z } from "zod"
import { publicProcedure, router } from "../trpc"
import { mapTicket } from "../mappers"

const ticketInclude = {
	messages: {
		orderBy: { createdAt: "asc" as const },
	},
	buyer: true,
	assignedAgent: { include: { organization: true } },
	categoryHistory: {
		include: { category: true },
		orderBy: { timestamp: "desc" as const },
		take: 1,
	},
}

function mapBackendStatus(frontendStatus: string): string[] {
	switch (frontendStatus) {
		case "open":
			return ["NEW_AI", "PENDING_FULFILLMENT", "PENDING_SELLER", "WAITING_ON_BUYER"]
		case "in_progress":
			return ["NEW_AI", "PENDING_FULFILLMENT", "PENDING_SELLER", "WAITING_ON_BUYER"]
		case "closed":
			return ["RESOLVED", "CLOSED"]
		case "transferred":
			return ["NEW_AI", "PENDING_FULFILLMENT", "PENDING_SELLER", "WAITING_ON_BUYER"]
		default:
			return []
	}
}

function mapBackendPriority(frontendPriority: string): string {
	return frontendPriority.toUpperCase()
}

export const ticketRouter = router({
	list: publicProcedure
		.input(
			z
				.object({
					status: z.string().optional(),
					priority: z.string().optional(),
					assignedAgentId: z.string().optional(),
					sellerId: z.string().optional(),
				})
				.optional(),
		)
		.query(async ({ ctx, input }) => {
			const where: Record<string, unknown> = {}

			if (input?.status) {
				const statuses = mapBackendStatus(input.status)
				if (statuses.length > 0) {
					where.status = { in: statuses }
				}
			}
			if (input?.priority) {
				where.priority = mapBackendPriority(input.priority)
			}
			if (input?.assignedAgentId) {
				where.assignedAgentId = input.assignedAgentId
			}
			if (input?.sellerId) {
				where.sellerId = input.sellerId
			}

			const tickets = await ctx.db.ticket.findMany({
				where,
				include: ticketInclude,
				orderBy: { updatedAt: "desc" },
			})

			let mapped = tickets.map(mapTicket)

			// Post-filter for frontend statuses that depend on computed fields
			if (input?.status === "in_progress") {
				mapped = mapped.filter((t) => t.status === "in_progress")
			} else if (input?.status === "transferred") {
				mapped = mapped.filter((t) => t.status === "transferred")
			}

			return mapped
		}),

	getById: publicProcedure
		.input(z.object({ id: z.string() }))
		.query(async ({ ctx, input }) => {
			const ticket = await ctx.db.ticket.findUnique({
				where: { ticketId: input.id },
				include: ticketInclude,
			})
			if (!ticket) return null
			return mapTicket(ticket)
		}),

	assign: publicProcedure
		.input(z.object({ ticketId: z.string(), agentId: z.string() }))
		.mutation(async ({ ctx, input }) => {
			const agent = await ctx.db.agent.findUnique({
				where: { agentId: input.agentId },
			})

			const ticket = await ctx.db.ticket.update({
				where: { ticketId: input.ticketId },
				data: {
					assignedAgentId: input.agentId,
					assignedAt: new Date(),
					transferredFromAgentId: null,
				},
				include: ticketInclude,
			})

			// Add system message
			await ctx.db.message.create({
				data: {
					ticketId: input.ticketId,
					authorType: "SYSTEM",
					contentText: `Ticket assigned to ${agent?.name ?? "Unknown Agent"}`,
					contentType: "text",
					isRead: true,
				},
			})

			// Re-fetch with new message
			const updated = await ctx.db.ticket.findUnique({
				where: { ticketId: input.ticketId },
				include: ticketInclude,
			})

			return updated ? mapTicket(updated) : mapTicket(ticket)
		}),

	transfer: publicProcedure
		.input(
			z.object({
				ticketId: z.string(),
				fromAgentId: z.string(),
				toAgentId: z.string(),
			}),
		)
		.mutation(async ({ ctx, input }) => {
			const [fromAgent, toAgent] = await Promise.all([
				ctx.db.agent.findUnique({ where: { agentId: input.fromAgentId } }),
				ctx.db.agent.findUnique({ where: { agentId: input.toAgentId } }),
			])

			await ctx.db.ticket.update({
				where: { ticketId: input.ticketId },
				data: {
					assignedAgentId: input.toAgentId,
					transferredFromAgentId: input.fromAgentId,
				},
			})

			await ctx.db.message.create({
				data: {
					ticketId: input.ticketId,
					authorType: "SYSTEM",
					contentText: `Ticket transferred from ${fromAgent?.name ?? "Unknown Agent"} to ${toAgent?.name ?? "Unknown Agent"}`,
					contentType: "text",
					isRead: true,
				},
			})

			const updated = await ctx.db.ticket.findUnique({
				where: { ticketId: input.ticketId },
				include: ticketInclude,
			})

			return updated ? mapTicket(updated) : null
		}),

	close: publicProcedure
		.input(z.object({ ticketId: z.string(), agentId: z.string().optional() }))
		.mutation(async ({ ctx, input }) => {
			await ctx.db.ticket.update({
				where: { ticketId: input.ticketId },
				data: {
					status: "CLOSED",
					closedAt: new Date(),
					closedByAgentId: input.agentId,
				},
			})

			let content = "Ticket closed"
			if (input.agentId) {
				const agent = await ctx.db.agent.findUnique({
					where: { agentId: input.agentId },
				})
				content = `Ticket closed by ${agent?.name ?? "Unknown Agent"}`
			}

			await ctx.db.message.create({
				data: {
					ticketId: input.ticketId,
					authorType: "SYSTEM",
					contentText: content,
					contentType: "text",
					isRead: true,
				},
			})

			const updated = await ctx.db.ticket.findUnique({
				where: { ticketId: input.ticketId },
				include: ticketInclude,
			})

			return updated ? mapTicket(updated) : null
		}),

	updatePriority: publicProcedure
		.input(z.object({ ticketId: z.string(), priority: z.string() }))
		.mutation(async ({ ctx, input }) => {
			const ticket = await ctx.db.ticket.update({
				where: { ticketId: input.ticketId },
				data: {
					priority: input.priority.toUpperCase() as "LOW" | "MEDIUM" | "HIGH" | "URGENT",
				},
				include: ticketInclude,
			})
			return mapTicket(ticket)
		}),
})
