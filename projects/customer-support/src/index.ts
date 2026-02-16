import { awsLambdaRequestHandler } from "@trpc/server/adapters/aws-lambda"
import { z } from "zod"
import { createContext } from "./context"
import { publicProcedure, router } from "./trpc"
import { agentRouter } from "./routers/agent"
import { analyticsRouter } from "./routers/analytics"
import { authRouter } from "./routers/auth"
import { buyerRouter } from "./routers/buyer"
import { conversationRouter } from "./routers/conversation"
import { messageRouter } from "./routers/message"
import { orderRouter } from "./routers/order"
import { sellerRouter } from "./routers/seller"
import { templateRouter } from "./routers/template"
import { ticketRouter } from "./routers/ticket"

const appRouter = router({
	healthCheck: publicProcedure
		.input(z.void())
		.output(
			z.object({
				status: z.string(),
				timestamp: z.string(),
				requestId: z.string(),
			}),
		)
		.query(({ ctx }) => {
			return {
				status: "ok",
				timestamp: new Date().toISOString(),
				requestId: ctx.requestId,
			}
		}),
	auth: authRouter,
	agent: agentRouter,
	ticket: ticketRouter,
	message: messageRouter,
	buyer: buyerRouter,
	seller: sellerRouter,
	order: orderRouter,
	template: templateRouter,
	analytics: analyticsRouter,
	conversation: conversationRouter,
})

/** Router type — import this in the frontend for end-to-end type safety. */
export type AppRouter = typeof appRouter

export const handler = awsLambdaRequestHandler({
	router: appRouter,
	createContext,
})
