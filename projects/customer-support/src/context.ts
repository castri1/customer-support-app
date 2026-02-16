import type { CreateAWSLambdaContextOptions } from "@trpc/server/adapters/aws-lambda"
import type { APIGatewayProxyEventV2 } from "aws-lambda"
import { prisma } from "./db"

export function createContext({
	event,
	context,
}: CreateAWSLambdaContextOptions<APIGatewayProxyEventV2>) {
	const agentId = event.headers?.["x-agent-id"] ?? null
	return {
		db: prisma,
		agentId,
		requestId: context.awsRequestId,
		source: event.requestContext?.http?.sourceIp ?? "unknown",
	}
}

export type Context = Awaited<ReturnType<typeof createContext>>
