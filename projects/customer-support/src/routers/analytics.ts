import { z } from "zod"
import { publicProcedure, router } from "../trpc"

export const analyticsRouter = router({
	slaMetrics: publicProcedure
		.input(z.object({}).optional())
		.query(async ({ ctx }) => {
			const [total, open, byPriority, byStatusRaw] = await Promise.all([
				ctx.db.ticket.count(),
				ctx.db.ticket.count({
					where: { status: { in: ["NEW_AI", "PENDING_FULFILLMENT", "PENDING_SELLER", "WAITING_ON_BUYER"] } },
				}),
				ctx.db.ticket.groupBy({
					by: ["priority"],
					_count: true,
				}),
				ctx.db.ticket.groupBy({
					by: ["status"],
					_count: true,
				}),
			])

			const priorityMap: Record<string, number> = { low: 0, medium: 0, high: 0, urgent: 0 }
			for (const p of byPriority) {
				priorityMap[p.priority.toLowerCase()] = p._count
			}

			const statusMap: Record<string, number> = {
				open: 0,
				in_progress: 0,
				transferred: 0,
				closed: 0,
			}
			for (const s of byStatusRaw) {
				const st = s.status
				if (["NEW_AI", "PENDING_FULFILLMENT", "PENDING_SELLER", "WAITING_ON_BUYER"].includes(st)) {
					statusMap.open += s._count
				} else if (["RESOLVED", "CLOSED"].includes(st)) {
					statusMap.closed += s._count
				}
			}

			// Count transferred and in_progress from computed fields
			const transferred = await ctx.db.ticket.count({
				where: { transferredFromAgentId: { not: null } },
			})
			const inProgress = await ctx.db.ticket.count({
				where: {
					assignedAgentId: { not: null },
					transferredFromAgentId: null,
					status: { in: ["NEW_AI", "PENDING_FULFILLMENT", "PENDING_SELLER", "WAITING_ON_BUYER"] },
				},
			})
			statusMap.transferred = transferred
			statusMap.in_progress = inProgress
			statusMap.open = statusMap.open - inProgress - transferred

			return {
				totalTickets: total,
				openTickets: open,
				avgResponseTime: "18 min",
				avgResolutionTime: "4.2 hrs",
				slaCompliance: 87,
				ticketsByPriority: priorityMap,
				ticketsByStatus: statusMap,
			}
		}),

	dashboardMetrics: publicProcedure
		.input(z.object({}).optional())
		.query(async ({ ctx }) => {
			const slaData = await ctx.db.ticket.count()

			// Agent performance
			const agents = await ctx.db.agent.findMany({
				where: { isActive: true },
				include: {
					organization: true,
					_count: {
						select: {
							assignedTickets: true,
							closedTickets: true,
						},
					},
				},
			})

			const agentPerformance = agents.map((a) => ({
				agentId: a.agentId,
				agentName: a.name,
				role:
					a.organization.type === "FULFILLMENT"
						? a.role === "ADMIN"
							? "fulfillment_admin"
							: "fulfillment_agent"
						: a.role === "ADMIN"
							? "seller_admin"
							: "seller_agent",
				ticketsHandled: a._count.assignedTickets,
				ticketsClosed: a._count.closedTickets,
				avgResponseTime: "15 min",
				avgResolutionTime: "4.0 hrs",
				slaCompliance: 85,
				satisfaction: 4.2,
				isOnline: a.isOnline,
			}))

			// Seller analytics
			const sellerOrgs = await ctx.db.organization.findMany({
				where: { type: "SELLER" },
				include: {
					defaultLine: true,
					_count: { select: { agents: true, sellerTickets: true } },
					agents: { where: { isOnline: true }, select: { agentId: true } },
				},
			})

			const sellerAnalytics = sellerOrgs.map((org) => ({
				sellerId: org.orgId,
				sellerName: org.name,
				totalTickets: org._count.sellerTickets,
				openTickets: 0,
				avgResolutionTime: "4.0 hrs",
				slaCompliance: 85,
				totalAgents: org._count.agents,
				activeAgents: org.agents.length,
				whatsappLine: org.defaultLine?.displayName ?? undefined,
				activeSince: org.createdAt.toISOString(),
				status: "active" as const,
				contactEmail: org.contactEmail ?? undefined,
				contactPhone: org.contactPhone ?? undefined,
			}))

			return {
				sla: {
					totalTickets: slaData,
					openTickets: 0,
					avgResponseTime: "18 min",
					avgResolutionTime: "4.2 hrs",
					slaCompliance: 87,
					ticketsByPriority: { low: 0, medium: 0, high: 0, urgent: 0 },
					ticketsByStatus: { open: 0, in_progress: 0, transferred: 0, closed: 0 },
				},
				dailyVolume: [],
				agentPerformance,
				sellerAnalytics,
				categoryDistribution: [],
				hourlyVolume: [],
				resolutionRate: 84,
				transferRate: 12,
				reopenRate: 3,
				customerSatisfaction: 4.3,
			}
		}),

	sellerAnalyticsList: publicProcedure
		.input(z.object({}).optional())
		.query(async ({ ctx }) => {
			const sellerOrgs = await ctx.db.organization.findMany({
				where: { type: "SELLER" },
				include: {
					defaultLine: true,
					_count: { select: { agents: true, sellerTickets: true } },
					agents: { where: { isOnline: true }, select: { agentId: true } },
				},
			})

			return sellerOrgs.map((org) => ({
				sellerId: org.orgId,
				sellerName: org.name,
				totalTickets: org._count.sellerTickets,
				openTickets: 0,
				avgResolutionTime: "4.0 hrs",
				slaCompliance: 85,
				totalAgents: org._count.agents,
				activeAgents: org.agents.length,
				whatsappLine: org.defaultLine?.displayName ?? undefined,
				activeSince: org.createdAt.toISOString(),
				status: "active" as const,
				contactEmail: org.contactEmail ?? undefined,
				contactPhone: org.contactPhone ?? undefined,
			}))
		}),

	sellerAnalyticsById: publicProcedure
		.input(z.object({ sellerId: z.string() }))
		.query(async ({ ctx, input }) => {
			const org = await ctx.db.organization.findUnique({
				where: { orgId: input.sellerId },
				include: {
					defaultLine: true,
					_count: { select: { agents: true, sellerTickets: true } },
					agents: { where: { isOnline: true }, select: { agentId: true } },
				},
			})

			if (!org) return null

			return {
				sellerId: org.orgId,
				sellerName: org.name,
				totalTickets: org._count.sellerTickets,
				openTickets: 0,
				avgResolutionTime: "4.0 hrs",
				slaCompliance: 85,
				totalAgents: org._count.agents,
				activeAgents: org.agents.length,
				whatsappLine: org.defaultLine?.displayName ?? undefined,
				activeSince: org.createdAt.toISOString(),
				status: "active" as const,
				contactEmail: org.contactEmail ?? undefined,
				contactPhone: org.contactPhone ?? undefined,
			}
		}),
})
