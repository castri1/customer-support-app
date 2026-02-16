"use client"

import TicketConversation from "@/components/ticket-conversation"
import TicketListItem from "@/components/ticket-list-item"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { useAuth } from "@/lib/auth-context"
import { assignTicket, getBuyers, getSellers, getTickets } from "@/lib/api"
import type { Buyer, Seller, Ticket, TicketStatus } from "@/lib/types"
import { cn } from "@/lib/utils"
import {
	Inbox as InboxIcon,
	PanelLeftClose,
	PanelLeftOpen,
	RefreshCw,
	Search,
	SlidersHorizontal,
} from "lucide-react"
import { useCallback, useEffect, useState } from "react"
import { toast } from "sonner"

type InboxTab = "all" | "mine" | "unassigned"

interface InboxProps {
	sellerId?: string
}

export default function Inbox({ sellerId }: InboxProps) {
	const { agent } = useAuth()
	const sellerScopeId =
		sellerId ??
		(agent?.role === "seller_agent" || agent?.role === "seller_admin" ? agent.sellerId : undefined)
	const [tickets, setTickets] = useState<Ticket[]>([])
	const [buyers, setBuyers] = useState<Record<string, Buyer>>({})
	const [sellers, setSellers] = useState<Record<string, Seller>>({})
	const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null)
	const [activeTab, setActiveTab] = useState<InboxTab>("all")
	const [statusFilter, setStatusFilter] = useState<string>("all")
	const [priorityFilter, setPriorityFilter] = useState<string>("all")
	const [searchQuery, setSearchQuery] = useState("")
	const [isLoading, setIsLoading] = useState(true)
	const [listCollapsed, setListCollapsed] = useState(false)

	const loadData = useCallback(async () => {
		setIsLoading(true)
		try {
			const [ticketData, buyerData, sellerData] = await Promise.all([
				getTickets(sellerScopeId ? { sellerId: sellerScopeId } : undefined),
				getBuyers(),
				getSellers(),
			])
			setTickets(ticketData)
			const buyerMap: Record<string, Buyer> = {}
			buyerData.forEach((b) => {
				buyerMap[b.id] = b
			})
			setBuyers(buyerMap)
			const sellerMap: Record<string, Seller> = {}
			sellerData.forEach((s) => {
				sellerMap[s.id] = s
			})
			setSellers(sellerMap)
		} finally {
			setIsLoading(false)
		}
	}, [sellerScopeId])

	useEffect(() => {
		loadData()
	}, [loadData])

	// Filter tickets
	const filteredTickets = tickets.filter((t) => {
		// Tab filter
		if (activeTab === "mine" && t.assignedAgentId !== agent?.id) return false
		if (activeTab === "unassigned" && t.assignedAgentId) return false

		// Status filter
		if (statusFilter !== "all" && t.status !== statusFilter) return false

		// Priority filter
		if (priorityFilter !== "all" && t.priority !== priorityFilter) return false

		// Search
		if (searchQuery) {
			const query = searchQuery.toLowerCase()
			const buyer = buyers[t.buyerId]
			const buyerName = buyer?.name?.toLowerCase() || ""
			const buyerPhone = buyer?.phone?.toLowerCase() || ""
			const category = t.category?.toLowerCase() || ""
			return (
				t.subject.toLowerCase().includes(query) ||
				category.includes(query) ||
				buyerName.includes(query) ||
				buyerPhone.includes(query) ||
				t.id.toLowerCase().includes(query)
			)
		}

		return true
	})

	const selectedTicket = selectedTicketId
		? tickets.find((t) => t.id === selectedTicketId) || null
		: null

	const handleGrabTicket = async (ticketId: string) => {
		if (!agent) return
		const updated = await assignTicket(ticketId, agent.id)
		if (updated) {
			toast.success("Ticket assigned to you")
			loadData()
		}
	}

	const tabCounts = {
		all: tickets.filter((t) => t.status !== "closed").length,
		mine: tickets.filter((t) => t.assignedAgentId === agent?.id).length,
		unassigned: tickets.filter((t) => !t.assignedAgentId && t.status === "open").length,
	}

	return (
		<div className="flex h-full">
			{/* Ticket List Panel */}
			<div
				className={cn(
					"flex shrink-0 flex-col border-r border-border bg-card transition-all duration-200",
					listCollapsed ? "w-0 overflow-hidden border-r-0" : "w-[380px]",
				)}
			>
				{/* Header */}
				<div className="border-b border-border px-4 py-3">
					<div className="flex items-center justify-between">
						<h1 className="text-lg font-semibold text-card-foreground">Inbox</h1>
						<div className="flex items-center gap-1">
							<Button
								variant="ghost"
								size="icon"
								className="h-8 w-8 text-muted-foreground hover:text-foreground"
								onClick={loadData}
							>
								<RefreshCw className="h-4 w-4" />
								<span className="sr-only">Refresh</span>
							</Button>
							<TooltipProvider>
								<Tooltip>
									<TooltipTrigger asChild>
										<Button
											variant="ghost"
											size="icon"
											className="h-8 w-8 text-muted-foreground hover:text-foreground"
											onClick={() => setListCollapsed(true)}
										>
											<PanelLeftClose className="h-4 w-4" />
											<span className="sr-only">Hide ticket list</span>
										</Button>
									</TooltipTrigger>
									<TooltipContent>Hide ticket list</TooltipContent>
								</Tooltip>
							</TooltipProvider>
						</div>
					</div>

					{/* Tabs */}
					<Tabs
						value={activeTab}
						onValueChange={(v) => setActiveTab(v as InboxTab)}
						className="mt-3"
					>
						<TabsList className="h-8 w-full bg-muted">
							<TabsTrigger value="all" className="flex-1 text-xs">
								All ({tabCounts.all})
							</TabsTrigger>
							<TabsTrigger value="mine" className="flex-1 text-xs">
								Mine ({tabCounts.mine})
							</TabsTrigger>
							<TabsTrigger value="unassigned" className="flex-1 text-xs">
								Open ({tabCounts.unassigned})
							</TabsTrigger>
						</TabsList>
					</Tabs>

					{/* Search + Filters */}
					<div className="mt-3 flex items-center gap-2">
						<div className="relative flex-1">
							<Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
							<Input
								placeholder="Search tickets..."
								value={searchQuery}
								onChange={(e) => setSearchQuery(e.target.value)}
								className="h-8 bg-background pl-8 text-xs"
							/>
						</div>
					</div>

					<div className="mt-2 flex items-center gap-2">
						<Select value={statusFilter} onValueChange={setStatusFilter}>
							<SelectTrigger className="h-7 flex-1 text-xs">
								<SelectValue placeholder="Status" />
							</SelectTrigger>
							<SelectContent>
								<SelectItem value="all">All Status</SelectItem>
								<SelectItem value="open">Open</SelectItem>
								<SelectItem value="in_progress">In Progress</SelectItem>
								<SelectItem value="transferred">Transferred</SelectItem>
								<SelectItem value="closed">Closed</SelectItem>
							</SelectContent>
						</Select>

						<Select value={priorityFilter} onValueChange={setPriorityFilter}>
							<SelectTrigger className="h-7 flex-1 text-xs">
								<SelectValue placeholder="Priority" />
							</SelectTrigger>
							<SelectContent>
								<SelectItem value="all">All Priority</SelectItem>
								<SelectItem value="urgent">Urgent</SelectItem>
								<SelectItem value="high">High</SelectItem>
								<SelectItem value="medium">Medium</SelectItem>
								<SelectItem value="low">Low</SelectItem>
							</SelectContent>
						</Select>
					</div>
				</div>

				{/* Ticket List */}
				<div className="flex-1 overflow-y-auto">
					{isLoading ? (
						<div className="flex items-center justify-center py-12">
							<RefreshCw className="h-5 w-5 animate-spin text-muted-foreground" />
						</div>
					) : filteredTickets.length === 0 ? (
						<div className="flex flex-col items-center justify-center py-12 text-center">
							<InboxIcon className="mb-3 h-10 w-10 text-muted-foreground/40" />
							<p className="text-sm font-medium text-muted-foreground">No tickets found</p>
							<p className="mt-1 text-xs text-muted-foreground">Try adjusting your filters</p>
						</div>
					) : (
						filteredTickets.map((ticket) => (
							<TicketListItem
								key={ticket.id}
								ticket={ticket}
								buyer={buyers[ticket.buyerId]}
								seller={sellers[ticket.sellerId]}
								isSelected={selectedTicketId === ticket.id}
								onClick={() => setSelectedTicketId(ticket.id)}
							/>
						))
					)}
				</div>
			</div>

			{/* Expand button when list is collapsed */}
			{listCollapsed && (
				<div className="flex shrink-0 flex-col items-center border-r border-border bg-card py-3">
					<TooltipProvider>
						<Tooltip>
							<TooltipTrigger asChild>
								<Button
									variant="ghost"
									size="icon"
									className="h-8 w-8 text-muted-foreground hover:text-foreground"
									onClick={() => setListCollapsed(false)}
								>
									<PanelLeftOpen className="h-4 w-4" />
									<span className="sr-only">Show ticket list</span>
								</Button>
							</TooltipTrigger>
							<TooltipContent side="right">Show ticket list</TooltipContent>
						</Tooltip>
					</TooltipProvider>
				</div>
			)}

			{/* Conversation Panel */}
			<div className="flex-1">
				{selectedTicket ? (
					<TicketConversation
						ticket={selectedTicket}
						buyer={buyers[selectedTicket.buyerId] || null}
						onGrab={() => handleGrabTicket(selectedTicket.id)}
						onUpdate={loadData}
					/>
				) : (
					<div className="flex h-full flex-col items-center justify-center text-center">
						<div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-muted">
							<InboxIcon className="h-8 w-8 text-muted-foreground/50" />
						</div>
						<h2 className="mt-4 text-lg font-medium text-foreground">Select a ticket</h2>
						<p className="mt-1 max-w-xs text-sm text-muted-foreground">
							Choose a ticket from the list to view the conversation and details
						</p>
					</div>
				)}
			</div>
		</div>
	)
}
