import { z } from "zod"
import { publicProcedure, router } from "../trpc"
import { mapBuyer } from "../mappers"

export const buyerRouter = router({
	list: publicProcedure
		.input(z.object({}).optional())
		.query(async ({ ctx }) => {
			const buyers = await ctx.db.buyer.findMany({
				include: { _count: { select: { orders: true } } },
			})
			return buyers.map(mapBuyer)
		}),

	getById: publicProcedure
		.input(z.object({ id: z.string() }))
		.query(async ({ ctx, input }) => {
			const buyer = await ctx.db.buyer.findUnique({
				where: { buyerId: input.id },
				include: { _count: { select: { orders: true } } },
			})
			if (!buyer) return null
			return mapBuyer(buyer)
		}),
})
