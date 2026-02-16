import { z } from "zod"
import { publicProcedure, router } from "../trpc"
import { mapTemplate } from "../mappers"

export const templateRouter = router({
	list: publicProcedure
		.input(z.object({ sellerId: z.string().optional() }).optional())
		.query(async ({ ctx, input }) => {
			const where: Record<string, unknown> = {}
			if (input?.sellerId) {
				where.sellerId = input.sellerId
			}
			const templates = await ctx.db.sellerTemplate.findMany({ where })
			return templates.map(mapTemplate)
		}),

	create: publicProcedure
		.input(
			z.object({
				sellerId: z.string(),
				name: z.string(),
				category: z.string(),
				body: z.string(),
				variables: z.array(
					z.object({
						key: z.string(),
						label: z.string(),
						placeholder: z.string().optional(),
					}),
				),
			}),
		)
		.mutation(async ({ ctx, input }) => {
			// Find a line for this seller to satisfy the required lineId
			const org = await ctx.db.organization.findUnique({
				where: { orgId: input.sellerId },
				include: { whatsappLines: { take: 1 } },
			})

			const lineId = org?.defaultLineId ?? org?.whatsappLines[0]?.lineId
			if (!lineId) {
				throw new Error("Seller has no WhatsApp line configured")
			}

			const template = await ctx.db.sellerTemplate.create({
				data: {
					sellerId: input.sellerId,
					lineId,
					whatsappExternalId: `tmpl_${Date.now()}`,
					name: input.name,
					category: input.category,
					bodyContent: input.body,
					variables: input.variables,
				},
			})
			return mapTemplate(template)
		}),

	update: publicProcedure
		.input(
			z.object({
				id: z.string(),
				name: z.string().optional(),
				category: z.string().optional(),
				body: z.string().optional(),
				variables: z
					.array(
						z.object({
							key: z.string(),
							label: z.string(),
							placeholder: z.string().optional(),
						}),
					)
					.optional(),
			}),
		)
		.mutation(async ({ ctx, input }) => {
			const { id, body, ...rest } = input
			const data: Record<string, unknown> = { ...rest }
			if (body !== undefined) data.bodyContent = body
			const template = await ctx.db.sellerTemplate.update({
				where: { templateId: id },
				data,
			})
			return mapTemplate(template)
		}),

	delete: publicProcedure
		.input(z.object({ id: z.string() }))
		.mutation(async ({ ctx, input }) => {
			await ctx.db.sellerTemplate.delete({
				where: { templateId: input.id },
			})
			return true
		}),
})
