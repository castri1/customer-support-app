"use client"

import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { httpBatchLink } from "@trpc/client"
import * as React from "react"
import { trpc } from "@/lib/trpc"

export function TRPCProvider({ children }: { children: React.ReactNode }) {
	const [queryClient] = React.useState(() => new QueryClient())
	const [trpcClient] = React.useState(() =>
		trpc.createClient({
			links: [
				httpBatchLink({
					url: `${process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001"}/trpc`,
					headers() {
						const agentId =
							typeof window !== "undefined"
								? localStorage.getItem("agentId")
								: null
						return agentId ? { "x-agent-id": agentId } : {}
					},
				}),
			],
		}),
	)

	return (
		<trpc.Provider client={trpcClient} queryClient={queryClient}>
			<QueryClientProvider client={queryClient}>
				{children}
			</QueryClientProvider>
		</trpc.Provider>
	)
}
