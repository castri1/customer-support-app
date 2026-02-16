"use client"

import type React from "react"

import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { Progress } from "@/components/ui/progress"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { getAgents, getDashboardMetrics, getTickets } from "@/lib/api"
import type { Agent, DashboardMetrics, Ticket } from "@/lib/types"
import { cn } from "@/lib/utils"
import { formatDistanceToNow } from "date-fns"
import {
	AlertTriangle,
	ArrowDownRight,
	ArrowRightLeft,
	ArrowUpRight,
	CheckCircle2,
	CircleDot,
	Clock,
	MessageSquare,
	RefreshCcw,
	Star,
	Ticket as TicketIcon,
	TrendingUp,
	Users,
} from "lucide-react"
import { useEffect, useState } from "react"
import {
	Area,
	AreaChart,
	Bar,
	BarChart,
	CartesianGrid,
	Cell,
	Line,
	LineChart,
	Pie,
	PieChart,
	ResponsiveContainer,
	XAxis,
	YAxis,
} from "recharts"

// Compute CSS variable colors for Recharts at the JS level
function getCssColor(variable: string): string {
	if (typeof window === "undefined") return "#3b82f6"
	const value = getComputedStyle(document.documentElement).getPropertyValue(variable).trim()
	if (!value) return "#3b82f6"
	return `hsl(${value})`
}

function StatCard({
	icon: Icon,
	label,
	value,
	subValue,
	trend,
	trendUp,
	iconBg,
	iconColor,
}: {
	icon: React.ComponentType<{ className?: string }>
	label: string
	value: string | number
	subValue?: string
	trend?: string
	trendUp?: boolean
	iconBg: string
	iconColor: string
}) {
	return (
		<Card className="border-border bg-card">
			<CardContent className="flex items-center gap-4 p-5">
				<div
					className={cn("flex h-11 w-11 shrink-0 items-center justify-center rounded-xl", iconBg)}
				>
					<Icon className={cn("h-5 w-5", iconColor)} />
				</div>
				<div className="min-w-0 flex-1">
					<p className="text-2xl font-bold tracking-tight text-card-foreground">{value}</p>
					<p className="text-xs text-muted-foreground">{label}</p>
				</div>
				{trend && (
					<div
						className={cn(
							"flex items-center gap-0.5 rounded-full px-2 py-0.5 text-xs font-medium",
							trendUp
								? "bg-[hsl(var(--success))]/10 text-[hsl(var(--success))]"
								: "bg-destructive/10 text-destructive",
						)}
					>
						{trendUp ? (
							<ArrowUpRight className="h-3 w-3" />
						) : (
							<ArrowDownRight className="h-3 w-3" />
						)}
						{trend}
					</div>
				)}
			</CardContent>
		</Card>
	)
}

function AgentRow({
	agent,
	rank,
}: {
	agent: DashboardMetrics["agentPerformance"][number]
	rank: number
}) {
	const roleLabels: Record<string, string> = {
		fulfillment_agent: "Fulfillment",
		seller_agent: "Seller",
		seller_admin: "Seller Admin",
		fulfillment_admin: "Admin",
	}

	return (
		<div className="flex items-center gap-3 rounded-lg px-3 py-2.5 transition-colors hover:bg-muted/50">
			<span className="w-5 text-center text-xs font-semibold text-muted-foreground">{rank}</span>
			<div className="relative">
				<div className="flex h-8 w-8 items-center justify-center rounded-full bg-secondary text-xs font-semibold text-secondary-foreground">
					{agent.agentName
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
				<p className="truncate text-sm font-medium text-card-foreground">{agent.agentName}</p>
				<p className="text-[11px] text-muted-foreground">{roleLabels[agent.role]}</p>
			</div>
			<div className="flex items-center gap-4 text-right">
				<div>
					<p className="text-sm font-semibold tabular-nums text-card-foreground">
						{agent.ticketsClosed}
					</p>
					<p className="text-[10px] text-muted-foreground">closed</p>
				</div>
				<div>
					<p className="text-sm font-semibold tabular-nums text-card-foreground">
						{agent.avgResponseTime}
					</p>
					<p className="text-[10px] text-muted-foreground">avg resp.</p>
				</div>
				<div className="w-14">
					<div className="flex items-center gap-1">
						<Progress value={agent.slaCompliance} className="h-1.5" />
					</div>
					<p className="mt-0.5 text-[10px] text-muted-foreground">{agent.slaCompliance}% SLA</p>
				</div>
				<div className="flex items-center gap-0.5">
					<Star className="h-3 w-3 text-[hsl(var(--warning))]" />
					<span className="text-xs font-medium text-card-foreground">{agent.satisfaction}</span>
				</div>
			</div>
		</div>
	)
}

export default function AdminDashboard() {
	const [metrics, setMetrics] = useState<DashboardMetrics | null>(null)
	const [tickets, setTickets] = useState<Ticket[]>([])
	const [agents, setAgents] = useState<Agent[]>([])
	const [volumeView, setVolumeView] = useState<"area" | "bar">("area")
	const [colors, setColors] = useState({
		primary: "#3b82f6",
		success: "#22c55e",
		warning: "#f59e0b",
		destructive: "#ef4444",
		chart2: "#22c55e",
		chart3: "#f59e0b",
		chart4: "#a855f7",
		muted: "#94a3b8",
	})

	useEffect(() => {
		Promise.all([getDashboardMetrics(), getTickets(), getAgents()]).then(([m, t, a]) => {
			setMetrics(m)
			setTickets(t)
			setAgents(a)
		})
		// Resolve CSS variable colors once mounted
		setColors({
			primary: getCssColor("--primary"),
			success: getCssColor("--success"),
			warning: getCssColor("--warning"),
			destructive: getCssColor("--destructive"),
			chart2: getCssColor("--chart-2"),
			chart3: getCssColor("--chart-3"),
			chart4: getCssColor("--chart-4"),
			muted: getCssColor("--muted-foreground"),
		})
	}, [])

	if (!metrics) return null

	const {
		sla,
		dailyVolume,
		agentPerformance,
		sellerAnalytics,
		categoryDistribution,
		hourlyVolume,
	} = metrics

	const urgentTickets = tickets.filter(
		(t) => (t.priority === "urgent" || t.priority === "high") && t.status !== "closed",
	)

	const breachedTickets = tickets.filter(
		(t) => new Date(t.slaDeadline) < new Date() && t.status !== "closed",
	)

	const pieColors = [
		colors.primary,
		colors.chart2,
		colors.chart3,
		colors.chart4,
		colors.destructive,
		colors.muted,
	]

	return (
		<ScrollArea className="h-full">
			<div className="flex flex-col gap-6 p-6">
				{/* Header */}
				<div className="flex items-end justify-between">
					<div>
						<h1 className="text-xl font-semibold text-foreground">Dashboard</h1>
						<p className="text-sm text-muted-foreground">
							Real-time overview of support operations and SLA compliance
						</p>
					</div>
					<p className="text-xs text-muted-foreground">
						Last updated:{" "}
						{new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
					</p>
				</div>

				{/* KPI Stat Cards */}
				<div className="grid grid-cols-5 gap-4">
					<StatCard
						icon={TicketIcon}
						label="Total Tickets"
						value={sla.totalTickets}
						trend="+12%"
						trendUp
						iconBg="bg-primary/10"
						iconColor="text-primary"
					/>
					<StatCard
						icon={Clock}
						label="Open Tickets"
						value={sla.openTickets}
						trend="-5%"
						trendUp={false}
						iconBg="bg-[hsl(var(--warning))]/10"
						iconColor="text-[hsl(var(--warning))]"
					/>
					<StatCard
						icon={TrendingUp}
						label="Avg Response"
						value={sla.avgResponseTime}
						trend="-2min"
						trendUp
						iconBg="bg-[hsl(var(--success))]/10"
						iconColor="text-[hsl(var(--success))]"
					/>
					<StatCard
						icon={CheckCircle2}
						label="SLA Compliance"
						value={`${sla.slaCompliance}%`}
						trend="+3%"
						trendUp
						iconBg="bg-primary/10"
						iconColor="text-primary"
					/>
					<StatCard
						icon={Star}
						label="CSAT Score"
						value={metrics.customerSatisfaction.toFixed(1)}
						subValue="out of 5.0"
						trend="+0.2"
						trendUp
						iconBg="bg-[hsl(var(--warning))]/10"
						iconColor="text-[hsl(var(--warning))]"
					/>
				</div>

				{/* Row 2: Ticket Volume Chart + Category Breakdown + Rate Cards */}
				<div className="grid grid-cols-12 gap-4">
					{/* Ticket Volume - spans 7 cols */}
					<Card className="col-span-7 border-border bg-card">
						<CardHeader className="flex flex-row items-center justify-between px-5 pb-2 pt-4">
							<div>
								<CardTitle className="text-sm font-semibold">Ticket Volume</CardTitle>
								<CardDescription className="text-xs">Last 14 days</CardDescription>
							</div>
							<Tabs value={volumeView} onValueChange={(v) => setVolumeView(v as "area" | "bar")}>
								<TabsList className="h-7">
									<TabsTrigger value="area" className="px-2.5 text-xs">
										Area
									</TabsTrigger>
									<TabsTrigger value="bar" className="px-2.5 text-xs">
										Bar
									</TabsTrigger>
								</TabsList>
							</Tabs>
						</CardHeader>
						<CardContent className="px-5 pb-4">
							<ChartContainer
								config={{
									opened: { label: "Opened", color: colors.primary },
									closed: { label: "Closed", color: colors.success },
									transferred: { label: "Transferred", color: colors.warning },
								}}
								className="h-[240px] w-full"
							>
								<ResponsiveContainer width="100%" height="100%">
									{volumeView === "area" ? (
										<AreaChart
											data={dailyVolume}
											margin={{ top: 5, right: 10, left: -20, bottom: 0 }}
										>
											<defs>
												<linearGradient id="fillOpened" x1="0" y1="0" x2="0" y2="1">
													<stop offset="5%" stopColor={colors.primary} stopOpacity={0.2} />
													<stop offset="95%" stopColor={colors.primary} stopOpacity={0} />
												</linearGradient>
												<linearGradient id="fillClosed" x1="0" y1="0" x2="0" y2="1">
													<stop offset="5%" stopColor={colors.success} stopOpacity={0.2} />
													<stop offset="95%" stopColor={colors.success} stopOpacity={0} />
												</linearGradient>
											</defs>
											<CartesianGrid strokeDasharray="3 3" vertical={false} />
											<XAxis dataKey="date" tickLine={false} axisLine={false} fontSize={11} />
											<YAxis tickLine={false} axisLine={false} fontSize={11} />
											<ChartTooltip content={<ChartTooltipContent />} />
											<Area
												type="monotone"
												dataKey="opened"
												stroke={colors.primary}
												fill="url(#fillOpened)"
												strokeWidth={2}
											/>
											<Area
												type="monotone"
												dataKey="closed"
												stroke={colors.success}
												fill="url(#fillClosed)"
												strokeWidth={2}
											/>
											<Area
												type="monotone"
												dataKey="transferred"
												stroke={colors.warning}
												fill="transparent"
												strokeWidth={1.5}
												strokeDasharray="4 4"
											/>
										</AreaChart>
									) : (
										<BarChart
											data={dailyVolume}
											margin={{ top: 5, right: 10, left: -20, bottom: 0 }}
										>
											<CartesianGrid strokeDasharray="3 3" vertical={false} />
											<XAxis dataKey="date" tickLine={false} axisLine={false} fontSize={11} />
											<YAxis tickLine={false} axisLine={false} fontSize={11} />
											<ChartTooltip content={<ChartTooltipContent />} />
											<Bar dataKey="opened" fill={colors.primary} radius={[3, 3, 0, 0]} />
											<Bar dataKey="closed" fill={colors.success} radius={[3, 3, 0, 0]} />
											<Bar dataKey="transferred" fill={colors.warning} radius={[3, 3, 0, 0]} />
										</BarChart>
									)}
								</ResponsiveContainer>
							</ChartContainer>
						</CardContent>
					</Card>

					{/* Category Breakdown - spans 5 cols */}
					<div className="col-span-5 flex flex-col gap-4">
						<Card className="flex-1 border-border bg-card">
							<CardHeader className="px-5 pb-2 pt-4">
								<CardTitle className="text-sm font-semibold">Ticket Categories</CardTitle>
							</CardHeader>
							<CardContent className="flex gap-4 px-5 pb-4">
								<div className="flex h-[140px] w-[140px] shrink-0 items-center justify-center">
									<ResponsiveContainer width="100%" height="100%">
										<PieChart>
											<Pie
												data={categoryDistribution}
												cx="50%"
												cy="50%"
												innerRadius={38}
												outerRadius={62}
												dataKey="count"
												nameKey="category"
												strokeWidth={2}
												stroke="hsl(var(--card))"
											>
												{categoryDistribution.map((cat, index) => (
													<Cell key={cat.category} fill={pieColors[index % pieColors.length]} />
												))}
											</Pie>
										</PieChart>
									</ResponsiveContainer>
								</div>
								<div className="flex flex-1 flex-col gap-1.5 py-1">
									{categoryDistribution.map((cat, i) => (
										<div key={cat.category} className="flex items-center gap-2">
											<div
												className="h-2 w-2 shrink-0 rounded-full"
												style={{ backgroundColor: pieColors[i % pieColors.length] }}
											/>
											<span className="flex-1 truncate text-xs text-muted-foreground">
												{cat.category}
											</span>
											<span className="text-xs font-semibold tabular-nums text-card-foreground">
												{cat.count}
											</span>
											<span className="w-8 text-right text-[10px] text-muted-foreground">
												{cat.percentage}%
											</span>
										</div>
									))}
								</div>
							</CardContent>
						</Card>

						{/* Rate Cards */}
						<div className="grid grid-cols-3 gap-4">
							<Card className="border-border bg-card">
								<CardContent className="flex flex-col items-center gap-1 p-4">
									<RefreshCcw className="h-4 w-4 text-[hsl(var(--success))]" />
									<p className="text-lg font-bold text-card-foreground">
										{metrics.resolutionRate}%
									</p>
									<p className="text-[10px] text-muted-foreground">Resolution</p>
								</CardContent>
							</Card>
							<Card className="border-border bg-card">
								<CardContent className="flex flex-col items-center gap-1 p-4">
									<ArrowRightLeft className="h-4 w-4 text-[hsl(var(--warning))]" />
									<p className="text-lg font-bold text-card-foreground">{metrics.transferRate}%</p>
									<p className="text-[10px] text-muted-foreground">Transfer</p>
								</CardContent>
							</Card>
							<Card className="border-border bg-card">
								<CardContent className="flex flex-col items-center gap-1 p-4">
									<MessageSquare className="h-4 w-4 text-primary" />
									<p className="text-lg font-bold text-card-foreground">{metrics.reopenRate}%</p>
									<p className="text-[10px] text-muted-foreground">Reopen</p>
								</CardContent>
							</Card>
						</div>
					</div>
				</div>

				{/* Row 3: Hourly Heatmap + Needs Attention + SLA */}
				<div className="grid grid-cols-12 gap-4">
					{/* Hourly Volume */}
					<Card className="col-span-4 border-border bg-card">
						<CardHeader className="px-5 pb-2 pt-4">
							<CardTitle className="text-sm font-semibold">Peak Hours</CardTitle>
							<CardDescription className="text-xs">Avg. ticket volume by hour</CardDescription>
						</CardHeader>
						<CardContent className="px-5 pb-4">
							<ChartContainer
								config={{
									volume: { label: "Tickets", color: colors.primary },
								}}
								className="h-[180px] w-full"
							>
								<ResponsiveContainer width="100%" height="100%">
									<BarChart data={hourlyVolume} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
										<XAxis
											dataKey="hour"
											tickLine={false}
											axisLine={false}
											fontSize={10}
											interval={1}
										/>
										<YAxis tickLine={false} axisLine={false} fontSize={10} />
										<ChartTooltip content={<ChartTooltipContent />} />
										<Bar
											dataKey="volume"
											fill={colors.primary}
											radius={[3, 3, 0, 0]}
											opacity={0.8}
										/>
									</BarChart>
								</ResponsiveContainer>
							</ChartContainer>
						</CardContent>
					</Card>

					{/* SLA Breakdown */}
					<Card className="col-span-4 border-border bg-card">
						<CardHeader className="px-5 pb-2 pt-4">
							<CardTitle className="text-sm font-semibold">SLA Compliance</CardTitle>
							<CardDescription className="text-xs">Current performance breakdown</CardDescription>
						</CardHeader>
						<CardContent className="flex flex-col gap-4 px-5 pb-4">
							<div className="flex flex-col gap-2">
								<div className="flex items-center justify-between">
									<span className="text-xs text-muted-foreground">Overall Compliance</span>
									<span className="text-sm font-bold text-card-foreground">
										{sla.slaCompliance}%
									</span>
								</div>
								<Progress value={sla.slaCompliance} className="h-2.5" />
							</div>

							<div className="grid grid-cols-2 gap-3">
								<div className="rounded-lg bg-muted/50 p-3">
									<p className="text-lg font-bold text-card-foreground">{sla.avgResponseTime}</p>
									<p className="text-[10px] text-muted-foreground">Avg Response Time</p>
								</div>
								<div className="rounded-lg bg-muted/50 p-3">
									<p className="text-lg font-bold text-card-foreground">{sla.avgResolutionTime}</p>
									<p className="text-[10px] text-muted-foreground">Avg Resolution Time</p>
								</div>
							</div>

							{breachedTickets.length > 0 && (
								<div className="flex items-center gap-2 rounded-lg bg-destructive/10 px-3 py-2.5">
									<AlertTriangle className="h-4 w-4 shrink-0 text-destructive" />
									<span className="text-xs font-medium text-destructive">
										{breachedTickets.length} ticket{breachedTickets.length !== 1 ? "s" : ""}{" "}
										breached SLA
									</span>
								</div>
							)}

							{/* Priority mini-bars */}
							<div className="flex flex-col gap-2">
								<span className="text-xs font-semibold text-card-foreground">By Priority</span>
								{(Object.entries(sla.ticketsByPriority) as [string, number][]).map(
									([priority, count]) => {
										const barColors: Record<string, string> = {
											low: "bg-muted-foreground",
											medium: "bg-primary",
											high: "bg-[hsl(var(--warning))]",
											urgent: "bg-destructive",
										}
										return (
											<div key={priority} className="flex items-center gap-2">
												<span className="w-14 text-xs capitalize text-muted-foreground">
													{priority}
												</span>
												<div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
													<div
														className={cn("h-full rounded-full", barColors[priority])}
														style={{ width: `${(count / sla.totalTickets) * 100}%` }}
													/>
												</div>
												<span className="w-5 text-right text-xs font-semibold tabular-nums text-card-foreground">
													{count}
												</span>
											</div>
										)
									},
								)}
							</div>
						</CardContent>
					</Card>

					{/* Needs Attention */}
					<Card className="col-span-4 border-border bg-card">
						<CardHeader className="flex flex-row items-center gap-2 px-5 pb-2 pt-4">
							<AlertTriangle className="h-4 w-4 text-destructive" />
							<CardTitle className="text-sm font-semibold">
								Needs Attention ({urgentTickets.length})
							</CardTitle>
						</CardHeader>
						<CardContent className="px-5 pb-4">
							<ScrollArea className="h-[220px]">
								<div className="flex flex-col gap-2">
									{urgentTickets.length === 0 ? (
										<div className="flex flex-col items-center gap-2 py-8">
											<CheckCircle2 className="h-8 w-8 text-[hsl(var(--success))]" />
											<p className="text-sm text-muted-foreground">
												All clear -- no urgent tickets
											</p>
										</div>
									) : (
										urgentTickets.map((t) => (
											<div
												key={t.id}
												className="flex items-start gap-2.5 rounded-lg bg-muted/50 p-3"
											>
												<div
													className={cn(
														"mt-0.5 h-2 w-2 shrink-0 rounded-full",
														t.priority === "urgent" ? "bg-destructive" : "bg-[hsl(var(--warning))]",
													)}
												/>
												<div className="min-w-0 flex-1">
													<p className="truncate text-xs font-medium text-card-foreground">
														{t.subject}
													</p>
													<p className="mt-0.5 text-[10px] text-muted-foreground">
														{formatDistanceToNow(new Date(t.updatedAt), { addSuffix: true })}
														{t.assignedAgentId
															? ` -- ${agents.find((a) => a.id === t.assignedAgentId)?.name || "Unassigned"}`
															: " -- Unassigned"}
													</p>
												</div>
												<Badge
													variant="secondary"
													className={cn(
														"shrink-0 text-[9px]",
														t.priority === "urgent"
															? "bg-destructive/10 text-destructive"
															: "bg-[hsl(var(--warning))]/10 text-[hsl(var(--warning))]",
													)}
												>
													{t.priority.toUpperCase()}
												</Badge>
											</div>
										))
									)}
								</div>
							</ScrollArea>
						</CardContent>
					</Card>
				</div>

				{/* Row 4: Agent Leaderboard + Seller Overview */}
				<div className="grid grid-cols-12 gap-4">
					{/* Agent Leaderboard */}
					<Card className="col-span-7 border-border bg-card">
						<CardHeader className="flex flex-row items-center gap-2 px-5 pb-2 pt-4">
							<Users className="h-4 w-4 text-primary" />
							<div className="flex-1">
								<CardTitle className="text-sm font-semibold">Agent Performance</CardTitle>
								<CardDescription className="text-xs">Ranked by tickets closed</CardDescription>
							</div>
							<TooltipProvider>
								<Tooltip>
									<TooltipTrigger>
										<Badge variant="secondary" className="text-[10px]">
											{agents.filter((a) => a.isOnline).length} online
										</Badge>
									</TooltipTrigger>
									<TooltipContent>
										<p className="text-xs">
											{agents.filter((a) => a.isOnline).length} of {agents.length} agents online
										</p>
									</TooltipContent>
								</Tooltip>
							</TooltipProvider>
						</CardHeader>
						<CardContent className="px-5 pb-4">
							{/* Table header */}
							<div className="flex items-center gap-3 border-b border-border px-3 py-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
								<span className="w-5">#</span>
								<span className="w-8" />
								<span className="flex-1">Agent</span>
								<span className="w-12 text-right">Closed</span>
								<span className="w-16 text-right">Resp.</span>
								<span className="w-14 text-right">SLA</span>
								<span className="w-10 text-right">CSAT</span>
							</div>
							<div className="flex flex-col">
								{[...agentPerformance]
									.sort((a, b) => b.ticketsClosed - a.ticketsClosed)
									.map((agent, i) => (
										<AgentRow key={agent.agentId} agent={agent} rank={i + 1} />
									))}
							</div>
						</CardContent>
					</Card>

					{/* Seller Overview */}
					<Card className="col-span-5 border-border bg-card">
						<CardHeader className="px-5 pb-2 pt-4">
							<CardTitle className="text-sm font-semibold">Seller Overview</CardTitle>
							<CardDescription className="text-xs">Active seller support metrics</CardDescription>
						</CardHeader>
						<CardContent className="flex flex-col gap-3 px-5 pb-4">
							{sellerAnalytics.map((seller) => (
								<div key={seller.sellerId} className="rounded-lg border border-border p-4">
									<div className="flex items-center gap-3">
										<div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-sm font-bold text-primary">
											{seller.sellerName.charAt(0)}
										</div>
										<div className="min-w-0 flex-1">
											<p className="text-sm font-semibold text-card-foreground">
												{seller.sellerName}
											</p>
											<p className="text-[11px] text-muted-foreground">
												{seller.activeAgents}/{seller.totalAgents} agents online
												{seller.whatsappLine ? ` -- ${seller.whatsappLine}` : ""}
											</p>
										</div>
										<Badge
											variant="secondary"
											className={cn(
												"text-[10px]",
												seller.slaCompliance >= 90
													? "bg-[hsl(var(--success))]/10 text-[hsl(var(--success))]"
													: seller.slaCompliance >= 80
														? "bg-[hsl(var(--warning))]/10 text-[hsl(var(--warning))]"
														: "bg-destructive/10 text-destructive",
											)}
										>
											{seller.slaCompliance}% SLA
										</Badge>
									</div>
									<div className="mt-3 grid grid-cols-3 gap-2">
										<div className="rounded-md bg-muted/50 px-2.5 py-2 text-center">
											<p className="text-sm font-bold tabular-nums text-card-foreground">
												{seller.totalTickets}
											</p>
											<p className="text-[10px] text-muted-foreground">Total</p>
										</div>
										<div className="rounded-md bg-muted/50 px-2.5 py-2 text-center">
											<p className="text-sm font-bold tabular-nums text-card-foreground">
												{seller.openTickets}
											</p>
											<p className="text-[10px] text-muted-foreground">Open</p>
										</div>
										<div className="rounded-md bg-muted/50 px-2.5 py-2 text-center">
											<p className="text-sm font-bold tabular-nums text-card-foreground">
												{seller.avgResolutionTime}
											</p>
											<p className="text-[10px] text-muted-foreground">Avg Res.</p>
										</div>
									</div>
								</div>
							))}
						</CardContent>
					</Card>
				</div>

				{/* Row 5: Ticket Status Distribution */}
				<div className="grid grid-cols-4 gap-4">
					{(Object.entries(sla.ticketsByStatus) as [string, number][]).map(([status, count]) => {
						const config: Record<
							string,
							{ label: string; icon: React.ComponentType<{ className?: string }>; color: string }
						> = {
							open: { label: "Open", icon: Clock, color: "text-primary" },
							in_progress: {
								label: "In Progress",
								icon: TrendingUp,
								color: "text-[hsl(var(--warning))]",
							},
							transferred: {
								label: "Transferred",
								icon: ArrowRightLeft,
								color: "text-[hsl(var(--chart-4))]",
							},
							closed: { label: "Closed", icon: CheckCircle2, color: "text-[hsl(var(--success))]" },
						}
						const { label, icon: StatusIcon, color } = config[status] || config.open
						return (
							<Card key={status} className="border-border bg-card">
								<CardContent className="flex items-center gap-4 p-4">
									<StatusIcon className={cn("h-5 w-5 shrink-0", color)} />
									<div>
										<p className="text-xl font-bold tabular-nums text-card-foreground">{count}</p>
										<p className="text-xs text-muted-foreground">{label}</p>
									</div>
									<div className="ml-auto h-1.5 w-16 overflow-hidden rounded-full bg-muted">
										<div
											className="h-full rounded-full bg-foreground/30"
											style={{ width: `${(count / sla.totalTickets) * 100}%` }}
										/>
									</div>
								</CardContent>
							</Card>
						)
					})}
				</div>
			</div>
		</ScrollArea>
	)
}
