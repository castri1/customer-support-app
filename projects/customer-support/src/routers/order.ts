import { z } from "zod"
import { publicProcedure, router } from "../trpc"
import { mapOrder } from "../mappers"

export const orderRouter = router({
	list: publicProcedure
		.input(z.object({}).optional())
		.query(async ({ ctx }) => {
			const orders = await ctx.db.order.findMany({
				orderBy: { createdAt: "desc" },
			})
			return orders.map(mapOrder)
		}),

	getById: publicProcedure
		.input(z.object({ id: z.string() }))
		.query(async ({ ctx, input }) => {
			const order = await ctx.db.order.findUnique({
				where: { orderId: input.id },
			})
			if (!order) return null
			return mapOrder(order)
		}),
})
