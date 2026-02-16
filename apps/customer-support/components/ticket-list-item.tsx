"use client"

import { Badge } from "@/components/ui/badge"
import type { Buyer, Seller, Ticket } from "@/lib/types"
import { cn } from "@/lib/utils"
import { formatDistanceToNow } from "date-fns"
import { ArrowRightLeft, Clock } from "lucide-react"

const statusStyles: Record<string, string> = {
	open: "bg-primary/10 text-primary",
	in_progress: "bg-warning/10 text-[hsl(var(--warning))]",
	transferred: "bg-[hsl(var(--chart-4))]/10 text-[hsl(var(--chart-4))]",
	closed: "bg-muted text-muted-foreground",
}

const statusLabels: Record<string, string> = {
	open: "Open",
	in_progress: "In Progress",
	transferred: "Transferred",
	closed: "Closed",
}

interface TicketListItemProps {
	ticket: Ticket
	buyer?: Buyer | null
	seller?: Seller | null
	isSelected: boolean
	onClick: () => void
}

export default function TicketListItem({
	ticket,
	buyer,
	seller,
	isSelected,
	onClick,
}: TicketListItemProps) {
	const unreadCount = ticket.messages.filter((m) => !m.isRead && m.sender === "buyer").length

	const buyerDisplay = buyer?.name?.trim()
		? buyer.name
		: buyer?.phone?.trim()
			? buyer.phone
			: "Unknown Buyer"

	const categoryDisplay = ticket.category?.trim() || "Unassigned Category"

	return (
		<button
			type="button"
			onClick={onClick}
			className={cn(
				"flex w-full flex-col gap-2 border-b border-border px-4 py-3 text-left transition-colors",
				isSelected ? "bg-primary/5 border-l-2 border-l-primary" : "hover:bg-muted/50",
			)}
		>
			{/* Top row: Buyer name + Seller tag */}
			<div className="flex items-start justify-between gap-2">
				<div className="min-w-0 flex-1">
					<div className="flex items-center gap-2">
						<p className="truncate text-sm font-medium text-foreground">{buyerDisplay}</p>
						{unreadCount > 0 && (
							<span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary text-[10px] font-medium text-primary-foreground">
								{unreadCount}
							</span>
						)}
					</div>
					<p className="mt-0.5 truncate text-xs text-muted-foreground">{ticket.subject}</p>
				</div>
				{seller && (
					<Badge
						variant="secondary"
						className="shrink-0 bg-[hsl(var(--chart-2))]/10 text-[hsl(var(--chart-2))] text-[10px] font-medium"
					>
						{seller.name}
					</Badge>
				)}
			</div>

			{/* Bottom row: Category + Status + Last activity */}
			<div className="flex items-center justify-between gap-2">
				<div className="flex items-center gap-2">
					<Badge
						variant="secondary"
						className={cn(
							"text-[10px] font-medium",
							ticket.category?.trim()
								? "bg-accent text-accent-foreground"
								: "bg-muted text-muted-foreground italic",
						)}
					>
						{categoryDisplay}
					</Badge>

					<Badge
						variant="secondary"
						className={cn("text-[10px] font-medium", statusStyles[ticket.status])}
					>
						{ticket.status === "transferred" && <ArrowRightLeft className="mr-1 h-3 w-3" />}
						{statusLabels[ticket.status]}
					</Badge>
				</div>

				<span className="flex shrink-0 items-center gap-1 text-[10px] text-muted-foreground">
					<Clock className="h-3 w-3" />
					{formatDistanceToNow(new Date(ticket.updatedAt), { addSuffix: true })}
				</span>
			</div>
		</button>
	)
}
