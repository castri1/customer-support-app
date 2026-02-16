import { z } from "zod"
import { publicProcedure, router } from "../trpc"
import { mapSeller } from "../mappers"

export const sellerRouter = router({
	list: publicProcedure
		.input(z.object({}).optional())
		.query(async ({ ctx }) => {
			const orgs = await ctx.db.organization.findMany({
				where: { type: "SELLER" },
				include: {
					defaultLine: true,
					_count: { select: { agents: true } },
				},
			})
			return orgs.map(mapSeller)
		}),

	getById: publicProcedure
		.input(z.object({ id: z.string() }))
		.query(async ({ ctx, input }) => {
			const org = await ctx.db.organization.findUnique({
				where: { orgId: input.id },
				include: {
					defaultLine: true,
					_count: { select: { agents: true } },
				},
			})
			if (!org) return null
			return mapSeller(org)
		}),

	create: publicProcedure
		.input(
			z.object({
				name: z.string(),
				whatsappLine: z.string().optional(),
				totalAgents: z.number().optional(),
				activeSince: z.string().optional(),
				branding: z
					.object({
						primaryColor: z.string(),
						secondaryColor: z.string(),
						sidebarColor: z.string(),
						logoUrl: z.string().optional(),
					})
					.optional(),
			}),
		)
		.mutation(async ({ ctx, input }) => {
			const org = await ctx.db.organization.create({
				data: {
					name: input.name,
					type: "SELLER",
					brandingJson: input.branding
						? {
								primaryColor: input.branding.primaryColor,
								secondaryColor: input.branding.secondaryColor,
								sidebarColor: input.branding.sidebarColor,
							}
						: undefined,
					logoUrl: input.branding?.logoUrl,
				},
				include: {
					defaultLine: true,
					_count: { select: { agents: true } },
				},
			})
			return mapSeller(org)
		}),

	update: publicProcedure
		.input(
			z.object({
				id: z.string(),
				name: z.string().optional(),
				branding: z
					.object({
						primaryColor: z.string(),
						secondaryColor: z.string(),
						sidebarColor: z.string(),
						logoUrl: z.string().optional(),
					})
					.optional(),
				contactEmail: z.string().optional(),
				contactPhone: z.string().optional(),
			}),
		)
		.mutation(async ({ ctx, input }) => {
			const { id, branding, ...rest } = input
			const data: Record<string, unknown> = { ...rest }
			if (branding) {
				data.brandingJson = {
					primaryColor: branding.primaryColor,
					secondaryColor: branding.secondaryColor,
					sidebarColor: branding.sidebarColor,
				}
				if (branding.logoUrl) data.logoUrl = branding.logoUrl
			}
			const org = await ctx.db.organization.update({
				where: { orgId: id },
				data,
				include: {
					defaultLine: true,
					_count: { select: { agents: true } },
				},
			})
			return mapSeller(org)
		}),

	deactivate: publicProcedure
		.input(z.object({ id: z.string() }))
		.mutation(async ({ ctx, input }) => {
			// Soft deactivation — just mark AI support off
			await ctx.db.organization.update({
				where: { orgId: input.id },
				data: { aiSupportEnabled: false },
			})
			return true
		}),
})
