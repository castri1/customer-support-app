"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ScrollArea } from "@/components/ui/scroll-area"
import { useAuth } from "@/lib/auth-context"
import { getAgents, getSellerAnalyticsById, getTickets } from "@/lib/api"
import type { Agent, SellerAnalytics, Ticket } from "@/lib/types"
import { cn } from "@/lib/utils"
import { formatDistanceToNow } from "date-fns"
import {
	AlertTriangle,
	ArrowRight,
	Clock,
	RefreshCcw,
	Ticket as TicketIcon,
	Users,
} from "lucide-react"
import Link from "next/link"
import { useCallback, useEffect, useMemo, useState } from "react"

export default function SellerAdminDashboard() {
	const { agent } = useAuth()
	const sellerId = agent?.sellerId
	const [analytics, setAnalytics] = useState<SellerAnalytics | null>(null)
	const [tickets, setTickets] = useState<Ticket[]>([])
	const [agents, setAgents] = useState<Agent[]>([])
	const [isLoading, setIsLoading] = useState(true)

	const loadData = useCallback(async () => {
		if (!sellerId) return
		setIsLoading(true)
		try {
			const [analyticsData, ticketData, agentData] = await Promise.all([
				getSellerAnalyticsById(sellerId),
				getTickets({ sellerId }),
				getAgents(),
			])
			setAnalytics(analyticsData)
			setTickets(ticketData)
			setAgents(agentData)
		} finally {
			setIsLoading(false)
		}
	}, [sellerId])

	useEffect(() => {
		loadData()
	}, [loadData])

	const sellerTeam = useMemo(
		() => agents.filter((a) => a.sellerId === sellerId),
		[agents, sellerId],
	)

	const sellerAgents = useMemo(
		() => sellerTeam.filter((a) => a.role === "seller_agent"),
		[sellerTeam],
	)

	const agentMap = useMemo(() => {
		return new Map(sellerTeam.map((a) => [a.id, a]))
	}, [sellerTeam])

	const openTickets = tickets.filter((t) => t.status !== "closed")
	const urgentTickets = openTickets.filter((t) => t.priority === "urgent" || t.priority === "high")
	const unassignedTickets = openTickets.filter((t) => !t.assignedAgentId)

	if (!sellerId) {
		return (
			<div className="flex h-full items-center justify-center p-6">
				<Card className="border-border bg-card">
					<CardContent className="p-6 text-center">
						<p className="text-sm text-muted-foreground">
							No seller account is associated with this user.
						</p>
					</CardContent>
				</Card>
			</div>
		)
	}

	return (
		<ScrollArea className="h-full">
			<div className="flex flex-col gap-6 p-6">
				<div className="flex items-end justify-between">
					<div>
						<h1 className="text-xl font-semibold text-foreground">Seller Dashboard</h1>
						<p className="text-sm text-muted-foreground">
							Overview of your support team and active tickets
						</p>
					</div>
					<Button
						variant="outline"
						size="sm"
						className="gap-2"
						onClick={loadData}
						disabled={isLoading}
					>
						<RefreshCcw className={cn("h-3.5 w-3.5", isLoading && "animate-spin")} />
						Refresh
					</Button>
				</div>

				<div className="grid grid-cols-4 gap-4">
					<Card className="border-border bg-card">
						<CardContent className="flex items-center gap-3 p-4">
							<div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
								<TicketIcon className="h-5 w-5 text-primary" />
							</div>
							<div>
								<p className="text-2xl font-bold text-card-foreground">
									{analytics?.totalTickets ?? tickets.length}
								</p>
								<p className="text-xs text-muted-foreground">Total Tickets</p>
							</div>
						</CardContent>
					</Card>
					<Card className="border-border bg-card">
						<CardContent className="flex items-center gap-3 p-4">
							<div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[hsl(var(--warning))]/10">
								<Clock className="h-5 w-5 text-[hsl(var(--warning))]" />
							</div>
							<div>
								<p className="text-2xl font-bold text-card-foreground">
									{analytics?.openTickets ?? openTickets.length}
								</p>
								<p className="text-xs text-muted-foreground">Open Tickets</p>
							</div>
						</CardContent>
					</Card>
					<Card className="border-border bg-card">
						<CardContent className="flex items-center gap-3 p-4">
							<div className="flex h-10 w-10 items-center justify-center rounded-xl bg-destructive/10">
								<AlertTriangle className="h-5 w-5 text-destructive" />
							</div>
							<div>
								<p className="text-2xl font-bold text-card-foreground">{urgentTickets.length}</p>
								<p className="text-xs text-muted-foreground">Urgent Tickets</p>
							</div>
						</CardContent>
					</Card>
					<Card className="border-border bg-card">
						<CardContent className="flex items-center gap-3 p-4">
							<div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
								<Users className="h-5 w-5 text-primary" />
							</div>
							<div>
								<p className="text-2xl font-bold text-card-foreground">
									{sellerTeam.filter((a) => a.isOnline).length}/{sellerTeam.length}
								</p>
								<p className="text-xs text-muted-foreground">Agents Online</p>
							</div>
						</CardContent>
					</Card>
				</div>

				<div className="grid grid-cols-12 gap-4">
					<Card className="col-span-7 border-border bg-card">
						<CardHeader className="px-5 pb-2 pt-4">
							<CardTitle className="text-sm font-semibold">Active Tickets</CardTitle>
							<CardDescription className="text-xs">
								{unassignedTickets.length} unassigned
							</CardDescription>
						</CardHeader>
						<CardContent className="px-5 pb-4">
							{openTickets.length === 0 ? (
								<div className="py-8 text-center text-sm text-muted-foreground">
									No open tickets right now.
								</div>
							) : (
								<div className="flex flex-col gap-2">
									{[...openTickets]
										.sort(
											(a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
										)
										.slice(0, 8)
										.map((ticket) => {
											const assignedAgent = ticket.assignedAgentId
												? agentMap.get(ticket.assignedAgentId)
												: null
											return (
												<div
													key={ticket.id}
													className="flex items-center gap-3 rounded-lg border border-border px-3 py-2.5"
												>
													<div
														className={cn(
															"h-2 w-2 shrink-0 rounded-full",
															ticket.priority === "urgent"
																? "bg-destructive"
																: ticket.priority === "high"
																	? "bg-[hsl(var(--warning))]"
																	: "bg-muted-foreground",
														)}
													/>
													<div className="min-w-0 flex-1">
														<p className="truncate text-sm font-medium text-card-foreground">
															{ticket.subject}
														</p>
														<p className="text-[10px] text-muted-foreground">
															{formatDistanceToNow(new Date(ticket.updatedAt), {
																addSuffix: true,
															})}
															{assignedAgent ? ` · ${assignedAgent.name}` : " · Unassigned"}
														</p>
													</div>
													<Badge variant="secondary" className="text-[9px] uppercase">
														{ticket.priority}
													</Badge>
												</div>
											)
										})}
								</div>
							)}
						</CardContent>
					</Card>

					<Card className="col-span-5 border-border bg-card">
						<CardHeader className="px-5 pb-2 pt-4">
							<CardTitle className="text-sm font-semibold">Support Team</CardTitle>
							<CardDescription className="text-xs">
								Manage agents for your seller account
							</CardDescription>
						</CardHeader>
						<CardContent className="px-5 pb-4">
							{sellerAgents.length === 0 ? (
								<div className="py-8 text-center text-sm text-muted-foreground">
									No agents assigned to this seller.
								</div>
							) : (
								<div className="flex flex-col gap-2">
									{sellerAgents.slice(0, 5).map((sellerAgent) => {
										const agentTicketCount = openTickets.filter(
											(t) => t.assignedAgentId === sellerAgent.id,
										).length
										return (
											<div
												key={sellerAgent.id}
												className="flex items-center gap-3 rounded-lg border border-border px-3 py-2.5"
											>
												<div className="relative">
													<div className="flex h-8 w-8 items-center justify-center rounded-full bg-secondary text-xs font-semibold text-secondary-foreground">
														{sellerAgent.name
															.split(" ")
															.map((n) => n[0])
															.join("")}
													</div>
													<div
														className={cn(
															"absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-card",
															sellerAgent.isOnline
																? "bg-[hsl(var(--success))]"
																: "bg-muted-foreground",
														)}
													/>
												</div>
												<div className="min-w-0 flex-1">
													<p className="truncate text-sm font-medium text-card-foreground">
														{sellerAgent.name}
													</p>
													<p className="text-[10px] text-muted-foreground">{sellerAgent.email}</p>
												</div>
												<Badge variant="secondary" className="text-[10px]">
													{agentTicketCount} active
												</Badge>
											</div>
										)
									})}
									<Link href="/seller-admin/agents">
										<Button variant="ghost" size="sm" className="mt-2 w-full gap-1 text-xs">
											Manage all agents
											<ArrowRight className="h-3 w-3" />
										</Button>
									</Link>
								</div>
							)}
						</CardContent>
					</Card>
				</div>
			</div>
		</ScrollArea>
	)
}
