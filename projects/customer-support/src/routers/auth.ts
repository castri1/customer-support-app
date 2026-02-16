import { z } from "zod"
import { publicProcedure, router } from "../trpc"
import { mapAgent } from "../mappers"

export const authRouter = router({
	login: publicProcedure
		.input(z.object({ email: z.string(), password: z.string() }))
		.mutation(async ({ ctx, input }) => {
			const agent = await ctx.db.agent.findUnique({
				where: { email: input.email },
				include: { organization: true },
			})
			if (!agent || !agent.isActive) return null
			return mapAgent(agent)
		}),
})
