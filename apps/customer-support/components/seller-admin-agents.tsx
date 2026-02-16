"use client"

import AgentFormDialog from "@/components/agent-form-dialog"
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
import { ScrollArea } from "@/components/ui/scroll-area"
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table"
import { useAuth } from "@/lib/auth-context"
import { createAgent, deleteAgent, getAgents, getTickets, updateAgent } from "@/lib/api"
import type { Agent, Ticket } from "@/lib/types"
import { cn } from "@/lib/utils"
import {
	CircleDot,
	MoreHorizontal,
	Pencil,
	Plus,
	RefreshCcw,
	Search,
	Ticket as TicketIcon,
	Trash2,
	UserX,
	Users,
} from "lucide-react"
import { useCallback, useEffect, useState } from "react"
import { toast } from "sonner"

export default function SellerAdminAgents() {
	const { agent: currentAgent } = useAuth()
	const sellerId = currentAgent?.sellerId

	const [agents, setAgents] = useState<Agent[]>([])
	const [tickets, setTickets] = useState<Ticket[]>([])
	const [search, setSearch] = useState("")
	const [isLoading, setIsLoading] = useState(true)
	const [formOpen, setFormOpen] = useState(false)
	const [editingAgent, setEditingAgent] = useState<Agent | null>(null)
	const [deleteTarget, setDeleteTarget] = useState<Agent | null>(null)

	const loadData = useCallback(async () => {
		if (!sellerId) return
		setIsLoading(true)
		try {
			const [agentData, ticketData] = await Promise.all([getAgents(), getTickets({ sellerId })])
			setAgents(agentData)
			setTickets(ticketData)
		} finally {
			setIsLoading(false)
		}
	}, [sellerId])

	useEffect(() => {
		loadData()
	}, [loadData])

	const sellerTeam = agents.filter((a) => a.sellerId === sellerId && a.role !== "fulfillment_admin")

	const filteredAgents = sellerTeam.filter(
		(a) =>
			a.name.toLowerCase().includes(search.toLowerCase()) ||
			a.email.toLowerCase().includes(search.toLowerCase()),
	)

	const handleSave = async (data: Omit<Agent, "id">) => {
		try {
			if (editingAgent) {
				await updateAgent(editingAgent.id, data)
				toast.success("Agent updated successfully")
			} else {
				await createAgent(data)
				toast.success("Agent created successfully")
			}
			await loadData()
			setEditingAgent(null)
		} catch {
			toast.error("Failed to save agent")
		}
	}

	const handleEdit = (agent: Agent) => {
		setEditingAgent(agent)
		setFormOpen(true)
	}

	const handleAdd = () => {
		setEditingAgent(null)
		setFormOpen(true)
	}

	const handleDelete = async () => {
		if (!deleteTarget) return
		try {
			await deleteAgent(deleteTarget.id)
			toast.success("Agent deleted successfully")
			await loadData()
		} catch {
			toast.error("Failed to delete agent")
		} finally {
			setDeleteTarget(null)
		}
	}

	const getAgentTicketCount = (agentId: string) => {
		return tickets.filter((t) => t.assignedAgentId === agentId && t.status !== "closed").length
	}

	const totalAgents = sellerTeam.length
	const onlineAgents = sellerTeam.filter((a) => a.isOnline).length
	const totalActiveTickets = tickets.filter((t) => t.status !== "closed").length
	const unassignedTickets = tickets.filter(
		(t) => !t.assignedAgentId && t.status !== "closed",
	).length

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
		<div className="flex h-full flex-col">
			<ScrollArea className="flex-1">
				<div className="flex flex-col gap-6 p-6">
					{/* Header */}
					<div className="flex items-end justify-between">
						<div>
							<h1 className="text-xl font-semibold text-foreground">Agent Management</h1>
							<p className="text-sm text-muted-foreground">
								Manage your support team members and their assignments
							</p>
						</div>
						<div className="flex items-center gap-2">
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
							<Button onClick={handleAdd} size="sm" className="gap-1.5">
								<Plus className="h-4 w-4" />
								Add Agent
							</Button>
						</div>
					</div>

					{/* Stat Cards */}
					<div className="grid grid-cols-4 gap-4">
						<Card className="border-border bg-card">
							<CardContent className="flex items-center gap-3 p-4">
								<div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
									<Users className="h-5 w-5 text-primary" />
								</div>
								<div>
									<p className="text-2xl font-bold text-card-foreground">{totalAgents}</p>
									<p className="text-xs text-muted-foreground">Total Agents</p>
								</div>
							</CardContent>
						</Card>
						<Card className="border-border bg-card">
							<CardContent className="flex items-center gap-3 p-4">
								<div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[hsl(var(--success))]/10">
									<CircleDot className="h-5 w-5 text-[hsl(var(--success))]" />
								</div>
								<div>
									<p className="text-2xl font-bold text-card-foreground">{onlineAgents}</p>
									<p className="text-xs text-muted-foreground">Online Now</p>
								</div>
							</CardContent>
						</Card>
						<Card className="border-border bg-card">
							<CardContent className="flex items-center gap-3 p-4">
								<div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[hsl(var(--warning))]/10">
									<TicketIcon className="h-5 w-5 text-[hsl(var(--warning))]" />
								</div>
								<div>
									<p className="text-2xl font-bold text-card-foreground">{totalActiveTickets}</p>
									<p className="text-xs text-muted-foreground">Active Tickets</p>
								</div>
							</CardContent>
						</Card>
						<Card className="border-border bg-card">
							<CardContent className="flex items-center gap-3 p-4">
								<div className="flex h-10 w-10 items-center justify-center rounded-xl bg-destructive/10">
									<UserX className="h-5 w-5 text-destructive" />
								</div>
								<div>
									<p className="text-2xl font-bold text-card-foreground">{unassignedTickets}</p>
									<p className="text-xs text-muted-foreground">Unassigned</p>
								</div>
							</CardContent>
						</Card>
					</div>

					{/* Search */}
					<div className="flex items-center gap-3">
						<div className="relative flex-1">
							<Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
							<Input
								placeholder="Search agents by name or email..."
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
										Agent
									</TableHead>
									<TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
										Role
									</TableHead>
									<TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
										Status
									</TableHead>
									<TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
										Active Tickets
									</TableHead>
									<TableHead className="w-10" />
								</TableRow>
							</TableHeader>
							<TableBody>
								{filteredAgents.length === 0 ? (
									<TableRow>
										<TableCell
											colSpan={5}
											className="py-12 text-center text-sm text-muted-foreground"
										>
											{search
												? "No agents match your search"
												: "No agents found. Add your first agent to get started."}
										</TableCell>
									</TableRow>
								) : (
									filteredAgents.map((agent) => {
										const ticketCount = getAgentTicketCount(agent.id)
										return (
											<TableRow key={agent.id} className="border-border">
												<TableCell>
													<div className="flex items-center gap-3">
														<div className="relative">
															<div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">
																{agent.name
																	.split(" ")
																	.map((n) => n[0])
																	.join("")}
															</div>
															<div
																className={cn(
																	"absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-card",
																	agent.isOnline
																		? "bg-[hsl(var(--success))]"
																		: "bg-muted-foreground",
																)}
															/>
														</div>
														<div>
															<p className="text-sm font-medium text-card-foreground">
																{agent.name}
															</p>
															<p className="text-[11px] text-muted-foreground">{agent.email}</p>
														</div>
													</div>
												</TableCell>
												<TableCell>
													<Badge variant="secondary" className="text-[10px]">
														{agent.role === "seller_admin" ? "Seller Admin" : "Seller Agent"}
													</Badge>
												</TableCell>
												<TableCell>
													<div className="flex items-center gap-1.5">
														<CircleDot
															className={cn(
																"h-3 w-3",
																agent.isOnline
																	? "text-[hsl(var(--success))]"
																	: "text-muted-foreground",
															)}
														/>
														<span
															className={cn(
																"text-xs",
																agent.isOnline
																	? "text-[hsl(var(--success))]"
																	: "text-muted-foreground",
															)}
														>
															{agent.isOnline ? "Online" : "Offline"}
														</span>
													</div>
												</TableCell>
												<TableCell>
													<div className="flex items-center gap-1.5">
														<span className="text-sm font-medium tabular-nums text-card-foreground">
															{ticketCount}
														</span>
														<span className="text-[10px] text-muted-foreground">active</span>
													</div>
												</TableCell>
												<TableCell>
													<DropdownMenu>
														<DropdownMenuTrigger asChild>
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
															<DropdownMenuItem onClick={() => handleEdit(agent)}>
																<Pencil className="mr-2 h-4 w-4" />
																Edit Agent
															</DropdownMenuItem>
															<DropdownMenuSeparator />
															<DropdownMenuItem
																className="text-destructive focus:text-destructive"
																onClick={() => setDeleteTarget(agent)}
															>
																<Trash2 className="mr-2 h-4 w-4" />
																Delete Agent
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

			{/* Form Dialog */}
			<AgentFormDialog
				open={formOpen}
				onOpenChange={setFormOpen}
				agent={editingAgent}
				sellerId={sellerId}
				onSave={handleSave}
			/>

			{/* Delete Confirmation */}
			<AlertDialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
				<AlertDialogContent className="border-border bg-card">
					<AlertDialogHeader>
						<AlertDialogTitle className="text-card-foreground">Delete Agent</AlertDialogTitle>
						<AlertDialogDescription>
							Are you sure you want to delete <strong>{deleteTarget?.name}</strong>? This action
							cannot be undone. Any tickets assigned to this agent will become unassigned.
						</AlertDialogDescription>
					</AlertDialogHeader>
					<AlertDialogFooter>
						<AlertDialogCancel>Cancel</AlertDialogCancel>
						<AlertDialogAction
							className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
							onClick={handleDelete}
						>
							Delete
						</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>
		</div>
	)
}
