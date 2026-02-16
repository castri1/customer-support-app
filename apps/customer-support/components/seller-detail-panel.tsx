"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import type { Agent, Seller, SellerAnalytics, Ticket } from "@/lib/types"
import { cn } from "@/lib/utils"
import { format, formatDistanceToNow } from "date-fns"
import {
	AlertTriangle,
	ArrowRightLeft,
	BarChart3,
	Calendar,
	CheckCircle2,
	CircleDot,
	Clock,
	Mail,
	MessageSquare,
	Pencil,
	Phone,
	Users,
	X,
} from "lucide-react"

interface SellerDetailPanelProps {
	seller: Seller
	analytics: SellerAnalytics | null
	agents: Agent[]
	tickets: Ticket[]
	onClose: () => void
	onEdit: () => void
}

export default function SellerDetailPanel({
	seller,
	analytics,
	agents,
	tickets,
	onClose,
	onEdit,
}: SellerDetailPanelProps) {
	const sellerAgents = agents.filter((a) => a.sellerId === seller.id)
	const sellerTickets = tickets.filter((t) => t.sellerId === seller.id)
	const openTickets = sellerTickets.filter((t) => t.status !== "closed")
	const recentTickets = [...sellerTickets]
		.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
		.slice(0, 5)

	const priorityColors: Record<string, string> = {
		low: "bg-muted-foreground",
		medium: "bg-primary",
		high: "bg-[hsl(var(--warning))]",
		urgent: "bg-destructive",
	}

	const statusLabels: Record<string, string> = {
		open: "Open",
		in_progress: "In Progress",
		transferred: "Transferred",
		closed: "Closed",
	}

	return (
		<div className="flex h-full w-[420px] shrink-0 flex-col border-l border-border bg-card">
			{/* Header */}
			<div className="flex items-center gap-3 border-b border-border px-5 py-4">
				<div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-lg font-bold text-primary">
					{seller.name.charAt(0)}
				</div>
				<div className="min-w-0 flex-1">
					<h2 className="truncate text-base font-semibold text-card-foreground">{seller.name}</h2>
					<p className="text-xs text-muted-foreground">
						Active since {format(new Date(seller.activeSince), "MMM yyyy")}
					</p>
				</div>
				<Button
					variant="ghost"
					size="icon"
					className="h-8 w-8 shrink-0 text-muted-foreground hover:text-foreground"
					onClick={onEdit}
				>
					<Pencil className="h-4 w-4" />
					<span className="sr-only">Edit seller</span>
				</Button>
				<Button
					variant="ghost"
					size="icon"
					className="h-8 w-8 shrink-0 text-muted-foreground hover:text-foreground"
					onClick={onClose}
				>
					<X className="h-4 w-4" />
					<span className="sr-only">Close panel</span>
				</Button>
			</div>

			<ScrollArea className="flex-1">
				<div className="flex flex-col gap-5 p-5">
					{/* Contact Info */}
					<Card className="border-border bg-muted/30">
						<CardContent className="flex flex-col gap-3 p-4">
							<h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
								Contact Information
							</h3>
							{seller.whatsappLine && (
								<div className="flex items-center gap-2.5">
									<MessageSquare className="h-3.5 w-3.5 shrink-0 text-[hsl(var(--success))]" />
									<span className="text-sm text-card-foreground">{seller.whatsappLine}</span>
									<Badge variant="secondary" className="ml-auto text-[9px]">
										WhatsApp
									</Badge>
								</div>
							)}
							{analytics?.contactEmail && (
								<div className="flex items-center gap-2.5">
									<Mail className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
									<span className="text-sm text-card-foreground">{analytics.contactEmail}</span>
								</div>
							)}
							{analytics?.contactPhone && (
								<div className="flex items-center gap-2.5">
									<Phone className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
									<span className="text-sm text-card-foreground">{analytics.contactPhone}</span>
								</div>
							)}
						</CardContent>
					</Card>

					{/* Performance Metrics */}
					{analytics && (
						<Card className="border-border bg-muted/30">
							<CardContent className="flex flex-col gap-4 p-4">
								<h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
									Performance
								</h3>
								<div className="flex flex-col gap-2">
									<div className="flex items-center justify-between">
										<span className="text-xs text-muted-foreground">SLA Compliance</span>
										<span
											className={cn(
												"text-sm font-bold",
												analytics.slaCompliance >= 90
													? "text-[hsl(var(--success))]"
													: analytics.slaCompliance >= 80
														? "text-[hsl(var(--warning))]"
														: "text-destructive",
											)}
										>
											{analytics.slaCompliance}%
										</span>
									</div>
									<Progress value={analytics.slaCompliance} className="h-2" />
								</div>
								<div className="grid grid-cols-2 gap-3">
									<div className="rounded-lg bg-card p-3 text-center">
										<p className="text-lg font-bold tabular-nums text-card-foreground">
											{analytics.totalTickets}
										</p>
										<p className="text-[10px] text-muted-foreground">Total Tickets</p>
									</div>
									<div className="rounded-lg bg-card p-3 text-center">
										<p className="text-lg font-bold tabular-nums text-card-foreground">
											{analytics.openTickets}
										</p>
										<p className="text-[10px] text-muted-foreground">Open</p>
									</div>
									<div className="rounded-lg bg-card p-3 text-center">
										<p className="text-lg font-bold tabular-nums text-card-foreground">
											{analytics.avgResolutionTime}
										</p>
										<p className="text-[10px] text-muted-foreground">Avg Resolution</p>
									</div>
									<div className="rounded-lg bg-card p-3 text-center">
										<p className="text-lg font-bold tabular-nums text-card-foreground">
											{analytics.activeAgents}/{analytics.totalAgents}
										</p>
										<p className="text-[10px] text-muted-foreground">Agents Online</p>
									</div>
								</div>
							</CardContent>
						</Card>
					)}

					{/* Support Agents */}
					<Card className="border-border bg-muted/30">
						<CardContent className="flex flex-col gap-3 p-4">
							<div className="flex items-center justify-between">
								<h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
									Support Team ({sellerAgents.length})
								</h3>
								<Badge variant="secondary" className="text-[9px]">
									{sellerAgents.filter((a) => a.isOnline).length} online
								</Badge>
							</div>
							{sellerAgents.length === 0 ? (
								<p className="py-2 text-center text-xs text-muted-foreground">
									No dedicated agents assigned
								</p>
							) : (
								<div className="flex flex-col gap-2">
									{sellerAgents.map((agent) => {
										const agentTicketCount = sellerTickets.filter(
											(t) => t.assignedAgentId === agent.id && t.status !== "closed",
										).length
										return (
											<div
												key={agent.id}
												className="flex items-center gap-2.5 rounded-lg bg-card px-3 py-2.5"
											>
												<div className="relative">
													<div className="flex h-8 w-8 items-center justify-center rounded-full bg-secondary text-xs font-semibold text-secondary-foreground">
														{agent.name
															.split(" ")
															.map((n) => n[0])
															.join("")}
													</div>
													<div
														className={cn(
															"absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-card",
															agent.isOnline ? "bg-[hsl(var(--success))]" : "bg-muted-foreground",
														)}
													/>
												</div>
												<div className="min-w-0 flex-1">
													<p className="truncate text-sm font-medium text-card-foreground">
														{agent.name}
													</p>
													<p className="text-[10px] text-muted-foreground">{agent.email}</p>
												</div>
												<Badge variant="secondary" className="shrink-0 text-[10px]">
													{agentTicketCount} active
												</Badge>
											</div>
										)
									})}
								</div>
							)}
						</CardContent>
					</Card>

					{/* Recent Tickets */}
					<Card className="border-border bg-muted/30">
						<CardContent className="flex flex-col gap-3 p-4">
							<h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
								Recent Tickets ({sellerTickets.length} total)
							</h3>
							{recentTickets.length === 0 ? (
								<p className="py-2 text-center text-xs text-muted-foreground">No tickets yet</p>
							) : (
								<div className="flex flex-col gap-2">
									{recentTickets.map((ticket) => (
										<div
											key={ticket.id}
											className="flex items-start gap-2.5 rounded-lg bg-card px-3 py-2.5"
										>
											<div
												className={cn(
													"mt-1 h-2 w-2 shrink-0 rounded-full",
													priorityColors[ticket.priority],
												)}
											/>
											<div className="min-w-0 flex-1">
												<p className="truncate text-xs font-medium text-card-foreground">
													{ticket.subject}
												</p>
												<div className="mt-0.5 flex items-center gap-2">
													<span className="text-[10px] text-muted-foreground">
														{statusLabels[ticket.status]}
													</span>
													<span className="text-[10px] text-muted-foreground">
														{formatDistanceToNow(new Date(ticket.updatedAt), { addSuffix: true })}
													</span>
												</div>
											</div>
										</div>
									))}
								</div>
							)}
						</CardContent>
					</Card>
				</div>
			</ScrollArea>
		</div>
	)
}
