"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { useAuth } from "@/lib/auth-context"
import { getAgents } from "@/lib/api"
import type { Agent, UserRole } from "@/lib/types"
import { ChevronRight, CircleDot, Headset, Shield, Store, Users } from "lucide-react"
import { useState } from "react"
import { useEffect } from "react"

const roleConfig: Record<
	UserRole,
	{ label: string; description: string; icon: typeof Headset; color: string }
> = {
	fulfillment_agent: {
		label: "Fulfillment Agent",
		description: "Handle logistics, shipping, and initial ticket triage",
		icon: Headset,
		color: "bg-primary text-primary-foreground",
	},
	seller_agent: {
		label: "Seller Agent",
		description: "Handle product defects, technical queries, and returns",
		icon: Store,
		color: "bg-success text-success-foreground",
	},
	fulfillment_admin: {
		label: "Fulfillment Admin",
		description: "Manage sellers, WhatsApp lines, and monitor global SLAs",
		icon: Shield,
		color: "bg-warning text-warning-foreground",
	},
	seller_admin: {
		label: "Seller Admin",
		description: "Monitor your seller account, agents, and ticket outcomes",
		icon: Users,
		color: "bg-secondary text-secondary-foreground",
	},
}

export default function LoginScreen() {
	const { loginAsAgent } = useAuth()
	const [agents, setAgents] = useState<Agent[]>([])
	const [selectedRole, setSelectedRole] = useState<UserRole | null>(null)

	useEffect(() => {
		getAgents().then(setAgents)
	}, [])

	const filteredAgents = selectedRole ? agents.filter((a) => a.role === selectedRole) : []

	return (
		<div className="flex min-h-screen items-center justify-center bg-sidebar p-4">
			<div className="w-full max-w-lg">
				<div className="mb-8 text-center">
					<div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary">
						<Headset className="h-6 w-6 text-primary-foreground" />
					</div>
					<h1 className="text-2xl font-semibold text-sidebar-accent-foreground">SupportDesk</h1>
					<p className="mt-1 text-sm text-sidebar-foreground">Select your role to get started</p>
				</div>

				{!selectedRole ? (
					<div className="flex flex-col gap-3">
						{(Object.entries(roleConfig) as [UserRole, (typeof roleConfig)[UserRole]][]).map(
							([role, config]) => {
								const Icon = config.icon
								return (
									<Card
										key={role}
										className="cursor-pointer border-sidebar-border bg-sidebar-accent transition-colors hover:bg-sidebar-accent/80"
										onClick={() => setSelectedRole(role)}
									>
										<CardContent className="flex items-center gap-4 p-4">
											<div
												className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${config.color}`}
											>
												<Icon className="h-5 w-5" />
											</div>
											<div className="min-w-0 flex-1">
												<p className="font-medium text-sidebar-accent-foreground">{config.label}</p>
												<p className="text-xs text-sidebar-foreground">{config.description}</p>
											</div>
											<ChevronRight className="h-4 w-4 shrink-0 text-sidebar-foreground" />
										</CardContent>
									</Card>
								)
							},
						)}
					</div>
				) : (
					<div className="flex flex-col gap-3">
						<button
							type="button"
							onClick={() => setSelectedRole(null)}
							className="mb-2 flex items-center gap-1 text-sm text-sidebar-foreground hover:text-sidebar-accent-foreground"
						>
							<ChevronRight className="h-3 w-3 rotate-180" />
							Back to roles
						</button>

						<Card className="border-sidebar-border bg-sidebar-accent">
							<CardHeader className="pb-3">
								<p className="text-sm font-medium text-sidebar-accent-foreground">
									Select an agent to log in as:
								</p>
							</CardHeader>
							<CardContent className="flex flex-col gap-2 pt-0">
								{filteredAgents.map((agent) => (
									<Button
										key={agent.id}
										variant="ghost"
										className="h-auto justify-start gap-3 px-3 py-3 text-sidebar-foreground hover:bg-sidebar-border hover:text-sidebar-accent-foreground"
										onClick={() => loginAsAgent(agent)}
									>
										<div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-sidebar-border text-xs font-medium text-sidebar-accent-foreground">
											{agent.name
												.split(" ")
												.map((n) => n[0])
												.join("")}
										</div>
										<div className="flex flex-col items-start">
											<span className="text-sm font-medium">{agent.name}</span>
											<span className="text-xs text-sidebar-foreground">{agent.email}</span>
										</div>
										<CircleDot
											className={`ml-auto h-3 w-3 ${
												agent.isOnline ? "text-[hsl(var(--success))]" : "text-muted-foreground"
											}`}
										/>
									</Button>
								))}
							</CardContent>
						</Card>
					</div>
				)}
			</div>
		</div>
	)
}
