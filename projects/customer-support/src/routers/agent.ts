import { z } from "zod"
import { publicProcedure, router } from "../trpc"
import { mapAgent } from "../mappers"

export const agentRouter = router({
	list: publicProcedure
		.input(z.object({}).optional())
		.query(async ({ ctx }) => {
			const agents = await ctx.db.agent.findMany({
				where: { isActive: true },
				include: { organization: true },
			})
			return agents.map(mapAgent)
		}),

	getById: publicProcedure
		.input(z.object({ id: z.string() }))
		.query(async ({ ctx, input }) => {
			const agent = await ctx.db.agent.findUnique({
				where: { agentId: input.id },
				include: { organization: true },
			})
			if (!agent) return null
			return mapAgent(agent)
		}),

	create: publicProcedure
		.input(
			z.object({
				name: z.string(),
				email: z.string(),
				role: z.string(),
				orgId: z.string(),
				avatarUrl: z.string().optional(),
				isOnline: z.boolean().optional(),
			}),
		)
		.mutation(async ({ ctx, input }) => {
			const agentRole = input.role.includes("admin") ? "ADMIN" : "AGENT"
			const agent = await ctx.db.agent.create({
				data: {
					name: input.name,
					email: input.email,
					role: agentRole,
					orgId: input.orgId,
					avatarUrl: input.avatarUrl,
					isOnline: input.isOnline ?? false,
				},
				include: { organization: true },
			})
			return mapAgent(agent)
		}),

	update: publicProcedure
		.input(
			z.object({
				id: z.string(),
				name: z.string().optional(),
				email: z.string().optional(),
				role: z.string().optional(),
				avatarUrl: z.string().optional(),
				isOnline: z.boolean().optional(),
			}),
		)
		.mutation(async ({ ctx, input }) => {
			const { id, role, ...rest } = input
			const data: Record<string, unknown> = { ...rest }
			if (role !== undefined) {
				data.role = role.includes("admin") ? "ADMIN" : "AGENT"
			}
			const agent = await ctx.db.agent.update({
				where: { agentId: id },
				data,
				include: { organization: true },
			})
			return mapAgent(agent)
		}),

	deactivate: publicProcedure
		.input(z.object({ id: z.string() }))
		.mutation(async ({ ctx, input }) => {
			await ctx.db.agent.update({
				where: { agentId: input.id },
				data: { isOnline: false },
			})
			return true
		}),

	delete: publicProcedure
		.input(z.object({ id: z.string() }))
		.mutation(async ({ ctx, input }) => {
			await ctx.db.agent.update({
				where: { agentId: input.id },
				data: { isActive: false },
			})
			return true
		}),
})
