"use client"

import SellerDetailPanel from "@/components/seller-detail-panel"
import SellerFormDialog from "@/components/seller-form-dialog"
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { Progress } from "@/components/ui/progress"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table"
import {
	createSeller,
	getAgents,
	getSellerAnalytics,
	getSellers,
	getTickets,
	updateSeller,
} from "@/lib/api"
import type { Agent, Seller, SellerAnalytics, Ticket } from "@/lib/types"
import { cn } from "@/lib/utils"
import { format } from "date-fns"
import {
	AlertTriangle,
	CheckCircle2,
	Eye,
	MessageSquare,
	MoreHorizontal,
	Pencil,
	Phone,
	Plus,
	Search,
	Store,
	UserX,
	Users,
} from "lucide-react"
import { useEffect, useState } from "react"

export default function SellersManagement() {
	const [sellers, setSellers] = useState<Seller[]>([])
	const [agents, setAgents] = useState<Agent[]>([])
	const [tickets, setTickets] = useState<Ticket[]>([])
	const [analytics, setAnalytics] = useState<SellerAnalytics[]>([])
	const [search, setSearch] = useState("")
	const [formOpen, setFormOpen] = useState(false)
	const [editingSeller, setEditingSeller] = useState<Seller | null>(null)
	const [selectedSeller, setSelectedSeller] = useState<Seller | null>(null)
	const [deactivateTarget, setDeactivateTarget] = useState<Seller | null>(null)

	useEffect(() => {
		loadData()
	}, [])

	async function loadData() {
		const [s, a, t, an] = await Promise.all([
			getSellers(),
			getAgents(),
			getTickets(),
			getSellerAnalytics(),
		])
		setSellers(s)
		setAgents(a)
		setTickets(t)
		setAnalytics(an)
	}

	const filtered = sellers.filter((s) => s.name.toLowerCase().includes(search.toLowerCase()))

	function getAnalyticsFor(sellerId: string): SellerAnalytics | null {
		return analytics.find((a) => a.sellerId === sellerId) || null
	}

	async function handleSave(data: Omit<Seller, "id">) {
		if (editingSeller) {
			await updateSeller(editingSeller.id, data)
		} else {
			await createSeller(data)
		}
		setEditingSeller(null)
		await loadData()
	}

	function handleEdit(seller: Seller) {
		setEditingSeller(seller)
		setFormOpen(true)
	}

	function handleAdd() {
		setEditingSeller(null)
		setFormOpen(true)
	}

	// Summary stats
	const totalSellers = sellers.length
	const totalSellerAgents = agents.filter((a) => a.role === "seller_agent").length
	const activeWhatsappLines = sellers.filter((s) => s.whatsappLine).length
	const avgSla = analytics.length
		? Math.round(analytics.reduce((sum, a) => sum + a.slaCompliance, 0) / analytics.length)
		: 0

	return (
		<div className="flex h-full">
			{/* Main Content */}
			<div className="flex min-w-0 flex-1 flex-col">
				<ScrollArea className="flex-1">
					<div className="flex flex-col gap-6 p-6">
						{/* Header */}
						<div className="flex items-end justify-between">
							<div>
								<h1 className="text-xl font-semibold text-foreground">Seller Management</h1>
								<p className="text-sm text-muted-foreground">
									Manage sellers, their support agents, and WhatsApp communication lines
								</p>
							</div>
							<Button onClick={handleAdd} size="sm" className="gap-1.5">
								<Plus className="h-4 w-4" />
								Add Seller
							</Button>
						</div>

						{/* Stat Cards */}
						<div className="grid grid-cols-4 gap-4">
							<Card className="border-border bg-card">
								<CardContent className="flex items-center gap-3 p-4">
									<div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
										<Store className="h-5 w-5 text-primary" />
									</div>
									<div>
										<p className="text-2xl font-bold text-card-foreground">{totalSellers}</p>
										<p className="text-xs text-muted-foreground">Total Sellers</p>
									</div>
								</CardContent>
							</Card>
							<Card className="border-border bg-card">
								<CardContent className="flex items-center gap-3 p-4">
									<div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[hsl(var(--success))]/10">
										<Users className="h-5 w-5 text-[hsl(var(--success))]" />
									</div>
									<div>
										<p className="text-2xl font-bold text-card-foreground">{totalSellerAgents}</p>
										<p className="text-xs text-muted-foreground">Seller Agents</p>
									</div>
								</CardContent>
							</Card>
							<Card className="border-border bg-card">
								<CardContent className="flex items-center gap-3 p-4">
									<div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[hsl(var(--success))]/10">
										<MessageSquare className="h-5 w-5 text-[hsl(var(--success))]" />
									</div>
									<div>
										<p className="text-2xl font-bold text-card-foreground">{activeWhatsappLines}</p>
										<p className="text-xs text-muted-foreground">WhatsApp Lines</p>
									</div>
								</CardContent>
							</Card>
							<Card className="border-border bg-card">
								<CardContent className="flex items-center gap-3 p-4">
									<div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
										<CheckCircle2 className="h-5 w-5 text-primary" />
									</div>
									<div>
										<p className="text-2xl font-bold text-card-foreground">{avgSla}%</p>
										<p className="text-xs text-muted-foreground">Avg SLA</p>
									</div>
								</CardContent>
							</Card>
						</div>

						{/* Search */}
						<div className="flex items-center gap-3">
							<div className="relative flex-1">
								<Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
								<Input
									placeholder="Search sellers..."
									value={search}
									onChange={(e) => setSearch(e.target.value)}
									className="pl-9"
								/>
							</div>
						</div>

						{/* Table */}
						<Card className="border-border bg-card">
							<Table>
								<TableHeader>
									<TableRow className="border-border hover:bg-transparent">
										<TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
											Seller
										</TableHead>
										<TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
											WhatsApp
										</TableHead>
										<TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
											Agents
										</TableHead>
										<TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
											Tickets
										</TableHead>
										<TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
											SLA
										</TableHead>
										<TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
											Active Since
										</TableHead>
										<TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
											Status
										</TableHead>
										<TableHead className="w-10" />
									</TableRow>
								</TableHeader>
								<TableBody>
									{filtered.length === 0 ? (
										<TableRow>
											<TableCell
												colSpan={8}
												className="py-12 text-center text-sm text-muted-foreground"
											>
												{search ? "No sellers match your search" : "No sellers found"}
											</TableCell>
										</TableRow>
									) : (
										filtered.map((seller) => {
											const sellerAnalytics = getAnalyticsFor(seller.id)
											const sellerAgents = agents.filter((a) => a.sellerId === seller.id)
											const sellerTicketCount = tickets.filter(
												(t) => t.sellerId === seller.id && t.status !== "closed",
											).length
											const isSelected = selectedSeller?.id === seller.id

											return (
												<TableRow
													key={seller.id}
													className={cn(
														"cursor-pointer border-border transition-colors",
														isSelected ? "bg-muted/50" : "hover:bg-muted/30",
													)}
													onClick={() => setSelectedSeller(seller)}
												>
													<TableCell>
														<div className="flex items-center gap-3">
															<div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-sm font-bold text-primary">
																{seller.name.charAt(0)}
															</div>
															<div>
																<p className="text-sm font-medium text-card-foreground">
																	{seller.name}
																</p>
																{sellerAnalytics?.contactEmail && (
																	<p className="text-[11px] text-muted-foreground">
																		{sellerAnalytics.contactEmail}
																	</p>
																)}
															</div>
														</div>
													</TableCell>
													<TableCell>
														{seller.whatsappLine ? (
															<div className="flex items-center gap-1.5">
																<Phone className="h-3 w-3 text-[hsl(var(--success))]" />
																<span className="text-sm text-card-foreground">
																	{seller.whatsappLine}
																</span>
															</div>
														) : (
															<span className="text-xs text-muted-foreground">Not configured</span>
														)}
													</TableCell>
													<TableCell>
														<div className="flex items-center gap-1.5">
															<span className="text-sm font-medium tabular-nums text-card-foreground">
																{sellerAgents.length}
															</span>
															<span className="text-[10px] text-muted-foreground">
																({sellerAgents.filter((a) => a.isOnline).length} online)
															</span>
														</div>
													</TableCell>
													<TableCell>
														<div className="flex items-center gap-1.5">
															<span className="text-sm font-medium tabular-nums text-card-foreground">
																{sellerTicketCount}
															</span>
															<span className="text-[10px] text-muted-foreground">open</span>
														</div>
													</TableCell>
													<TableCell>
														{sellerAnalytics ? (
															<div className="flex items-center gap-2">
																<Progress
																	value={sellerAnalytics.slaCompliance}
																	className="h-1.5 w-14"
																/>
																<span
																	className={cn(
																		"text-xs font-semibold tabular-nums",
																		sellerAnalytics.slaCompliance >= 90
																			? "text-[hsl(var(--success))]"
																			: sellerAnalytics.slaCompliance >= 80
																				? "text-[hsl(var(--warning))]"
																				: "text-destructive",
																	)}
																>
																	{sellerAnalytics.slaCompliance}%
																</span>
															</div>
														) : (
															<span className="text-xs text-muted-foreground">N/A</span>
														)}
													</TableCell>
													<TableCell className="text-sm text-muted-foreground">
														{format(new Date(seller.activeSince), "MMM d, yyyy")}
													</TableCell>
													<TableCell>
														<Badge
															variant="secondary"
															className={cn(
																"text-[10px]",
																(sellerAnalytics?.status || "active") === "active"
																	? "bg-[hsl(var(--success))]/10 text-[hsl(var(--success))]"
																	: "bg-muted text-muted-foreground",
															)}
														>
															{(sellerAnalytics?.status || "active") === "active"
																? "Active"
																: "Inactive"}
														</Badge>
													</TableCell>
													<TableCell>
														<DropdownMenu>
															<DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
																<Button
																	variant="ghost"
																	size="icon"
																	className="h-8 w-8 text-muted-foreground hover:text-foreground"
																>
																	<MoreHorizontal className="h-4 w-4" />
																	<span className="sr-only">Actions</span>
																</Button>
															</DropdownMenuTrigger>
															<DropdownMenuContent align="end" className="w-48">
																<DropdownMenuItem
																	onClick={(e) => {
																		e.stopPropagation()
																		setSelectedSeller(seller)
																	}}
																>
																	<Eye className="mr-2 h-4 w-4" />
																	View Details
																</DropdownMenuItem>
																<DropdownMenuItem
																	onClick={(e) => {
																		e.stopPropagation()
																		handleEdit(seller)
																	}}
																>
																	<Pencil className="mr-2 h-4 w-4" />
																	Edit Seller
																</DropdownMenuItem>
																<DropdownMenuSeparator />
																<DropdownMenuItem
																	className="text-destructive focus:text-destructive"
																	onClick={(e) => {
																		e.stopPropagation()
																		setDeactivateTarget(seller)
																	}}
																>
																	<UserX className="mr-2 h-4 w-4" />
																	Deactivate
																</DropdownMenuItem>
															</DropdownMenuContent>
														</DropdownMenu>
													</TableCell>
												</TableRow>
											)
										})
									)}
								</TableBody>
							</Table>
						</Card>
					</div>
				</ScrollArea>
			</div>

			{/* Detail Panel (slides in from right) */}
			{selectedSeller && (
				<SellerDetailPanel
					seller={selectedSeller}
					analytics={getAnalyticsFor(selectedSeller.id)}
					agents={agents}
					tickets={tickets}
					onClose={() => setSelectedSeller(null)}
					onEdit={() => handleEdit(selectedSeller)}
				/>
			)}

			{/* Dialogs */}
			<SellerFormDialog
				open={formOpen}
				onOpenChange={setFormOpen}
				seller={editingSeller}
				onSave={handleSave}
			/>

			<AlertDialog
				open={!!deactivateTarget}
				onOpenChange={(open) => !open && setDeactivateTarget(null)}
			>
				<AlertDialogContent className="border-border bg-card">
					<AlertDialogHeader>
						<AlertDialogTitle className="text-card-foreground">Deactivate Seller</AlertDialogTitle>
						<AlertDialogDescription>
							Are you sure you want to deactivate <strong>{deactivateTarget?.name}</strong>? This
							will pause all ticket routing and agent assignments for this seller.
						</AlertDialogDescription>
					</AlertDialogHeader>
					<AlertDialogFooter>
						<AlertDialogCancel>Cancel</AlertDialogCancel>
						<AlertDialogAction
							className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
							onClick={() => setDeactivateTarget(null)}
						>
							Deactivate
						</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>
		</div>
	)
}
