"use client"

import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { getConversationSummary, getOrderById, getSellerById } from "@/lib/api"
import type { Buyer, ConversationSummary, Order, Seller, Ticket } from "@/lib/types"
import { cn } from "@/lib/utils"
import { format } from "date-fns"
import {
	Calendar,
	FileText,
	Hash,
	Lightbulb,
	Mail,
	MapPin,
	Minus,
	Package,
	Phone,
	ShoppingBag,
	Tag,
	TrendingDown,
	TrendingUp,
	Truck,
	User,
} from "lucide-react"
import { useEffect, useState } from "react"

interface TicketInfoPanelProps {
	ticket: Ticket
	buyer: Buyer | null
}

export default function TicketInfoPanel({ ticket, buyer }: TicketInfoPanelProps) {
	const [order, setOrder] = useState<Order | null>(null)
	const [summary, setSummary] = useState<ConversationSummary | null>(null)
	const [seller, setSeller] = useState<Seller | null>(null)

	useEffect(() => {
		getOrderById(ticket.orderId).then(setOrder)
		getConversationSummary(ticket.id).then(setSummary)
		getSellerById(ticket.sellerId).then(setSeller)
	}, [ticket.id, ticket.orderId, ticket.sellerId])

	const sentimentConfig = {
		positive: { icon: TrendingUp, color: "text-[hsl(var(--success))]", label: "Positive" },
		neutral: { icon: Minus, color: "text-muted-foreground", label: "Neutral" },
		negative: { icon: TrendingDown, color: "text-destructive", label: "Negative" },
	}

	return (
		<ScrollArea className="h-full">
			<div className="flex flex-col gap-3 p-4">
				{/* Conversation Summary */}
				{summary && (
					<Card className="border-border bg-card">
						<CardHeader className="flex flex-row items-center gap-2 pb-2 pt-3 px-3">
							<FileText className="h-4 w-4 text-primary" />
							<span className="text-xs font-semibold text-card-foreground">
								Conversation Summary
							</span>
							{(() => {
								const SentimentIcon = sentimentConfig[summary.sentiment].icon
								return (
									<Badge
										variant="secondary"
										className={cn("ml-auto text-[10px]", sentimentConfig[summary.sentiment].color)}
									>
										<SentimentIcon className="mr-1 h-3 w-3" />
										{sentimentConfig[summary.sentiment].label}
									</Badge>
								)
							})()}
						</CardHeader>
						<CardContent className="px-3 pb-3">
							<p className="text-xs leading-relaxed text-muted-foreground">{summary.summary}</p>
							<Separator className="my-2" />
							<div className="flex flex-col gap-1.5">
								<span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
									Key Points
								</span>
								{summary.keyPoints.map((point) => (
									<div key={point} className="flex items-start gap-1.5">
										<div className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-primary" />
										<span className="text-xs text-muted-foreground">{point}</span>
									</div>
								))}
							</div>
							{summary.suggestedActions.length > 0 && (
								<>
									<Separator className="my-2" />
									<div className="flex flex-col gap-1.5">
										<span className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
											<Lightbulb className="h-3 w-3 text-[hsl(var(--warning))]" />
											Suggested Actions
										</span>
										{summary.suggestedActions.map((action) => (
											<span
												key={action}
												className="text-xs text-primary cursor-pointer hover:underline"
											>
												{action}
											</span>
										))}
									</div>
								</>
							)}
						</CardContent>
					</Card>
				)}

				{/* Buyer Info */}
				{buyer && (
					<Card className="border-border bg-card">
						<CardHeader className="flex flex-row items-center gap-2 pb-2 pt-3 px-3">
							<User className="h-4 w-4 text-primary" />
							<span className="text-xs font-semibold text-card-foreground">Buyer Info</span>
						</CardHeader>
						<CardContent className="flex flex-col gap-2 px-3 pb-3">
							<div className="flex items-center gap-2">
								<div className="flex h-8 w-8 items-center justify-center rounded-full bg-secondary text-xs font-medium text-secondary-foreground">
									{buyer.name
										.split(" ")
										.map((n) => n[0])
										.join("")}
								</div>
								<div>
									<p className="text-sm font-medium text-card-foreground">{buyer.name}</p>
									<p className="text-[10px] text-muted-foreground">{buyer.totalOrders} orders</p>
								</div>
							</div>
							<Separator />
							<div className="flex flex-col gap-1.5">
								<div className="flex items-center gap-2 text-xs text-muted-foreground">
									<Phone className="h-3 w-3" />
									{buyer.phone}
								</div>
								<div className="flex items-center gap-2 text-xs text-muted-foreground">
									<Mail className="h-3 w-3" />
									{buyer.email}
								</div>
								<div className="flex items-start gap-2 text-xs text-muted-foreground">
									<MapPin className="mt-0.5 h-3 w-3 shrink-0" />
									{buyer.address}
								</div>
								<div className="flex items-center gap-2 text-xs text-muted-foreground">
									<Calendar className="h-3 w-3" />
									Joined {format(new Date(buyer.joinedAt), "MMM yyyy")}
								</div>
							</div>
						</CardContent>
					</Card>
				)}

				{/* Order Info */}
				{order && (
					<Card className="border-border bg-card">
						<CardHeader className="flex flex-row items-center gap-2 pb-2 pt-3 px-3">
							<Package className="h-4 w-4 text-primary" />
							<span className="text-xs font-semibold text-card-foreground">Order Info</span>
							<Badge variant="secondary" className="ml-auto text-[10px]">
								{order.status.toUpperCase()}
							</Badge>
						</CardHeader>
						<CardContent className="flex flex-col gap-2 px-3 pb-3">
							<div className="flex flex-col gap-1.5">
								<div className="flex items-center gap-2 text-xs text-muted-foreground">
									<Hash className="h-3 w-3" />
									{order.orderNumber}
								</div>
								<div className="flex items-center gap-2 text-xs text-muted-foreground">
									<Calendar className="h-3 w-3" />
									{format(new Date(order.createdAt), "MMM d, yyyy")}
								</div>
								{order.trackingNumber && (
									<div className="flex items-center gap-2 text-xs text-muted-foreground">
										<Truck className="h-3 w-3" />
										{order.trackingNumber}
									</div>
								)}
								{order.estimatedDelivery && (
									<div className="flex items-center gap-2 text-xs text-muted-foreground">
										<Calendar className="h-3 w-3" />
										ETA: {format(new Date(order.estimatedDelivery), "MMM d, yyyy")}
									</div>
								)}
							</div>
							<Separator />
							<p className="text-xs font-semibold text-card-foreground">
								Total: ${order.total.toLocaleString("en-US", { minimumFractionDigits: 2 })}
							</p>
						</CardContent>
					</Card>
				)}

				{/* Order Products */}
				{order && (
					<Card className="border-border bg-card">
						<CardHeader className="flex flex-row items-center gap-2 pb-2 pt-3 px-3">
							<ShoppingBag className="h-4 w-4 text-primary" />
							<span className="text-xs font-semibold text-card-foreground">
								Products ({order.products.length})
							</span>
						</CardHeader>
						<CardContent className="flex flex-col gap-2 px-3 pb-3">
							{order.products.map((product) => (
								<div
									key={product.id}
									className="flex items-center gap-2 rounded-md bg-muted/50 p-2"
								>
									<div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-muted">
										<ShoppingBag className="h-4 w-4 text-muted-foreground/50" />
									</div>
									<div className="min-w-0 flex-1">
										<p className="truncate text-xs font-medium text-card-foreground">
											{product.name}
										</p>
										<p className="text-[10px] text-muted-foreground">
											SKU: {product.sku} | Qty: {product.quantity}
										</p>
									</div>
									<span className="shrink-0 text-xs font-medium text-card-foreground">
										${product.price.toLocaleString("en-US", { minimumFractionDigits: 2 })}
									</span>
								</div>
							))}
						</CardContent>
					</Card>
				)}

				{/* Seller Info */}
				{seller && (
					<Card className="border-border bg-card">
						<CardHeader className="flex flex-row items-center gap-2 pb-2 pt-3 px-3">
							<Tag className="h-4 w-4 text-primary" />
							<span className="text-xs font-semibold text-card-foreground">Seller</span>
						</CardHeader>
						<CardContent className="flex flex-col gap-1.5 px-3 pb-3">
							<p className="text-sm font-medium text-card-foreground">{seller.name}</p>
							{seller.whatsappLine && (
								<div className="flex items-center gap-2 text-xs text-muted-foreground">
									<Phone className="h-3 w-3" />
									{seller.whatsappLine}
								</div>
							)}
							<p className="text-xs text-muted-foreground">
								{seller.totalAgents} agents | Active since{" "}
								{format(new Date(seller.activeSince), "MMM yyyy")}
							</p>
						</CardContent>
					</Card>
				)}

				{/* Tags */}
				{ticket.tags.length > 0 && (
					<Card className="border-border bg-card">
						<CardHeader className="flex flex-row items-center gap-2 pb-2 pt-3 px-3">
							<Tag className="h-4 w-4 text-primary" />
							<span className="text-xs font-semibold text-card-foreground">Tags</span>
						</CardHeader>
						<CardContent className="flex flex-wrap gap-1.5 px-3 pb-3">
							{ticket.tags.map((tag) => (
								<Badge key={tag} variant="secondary" className="text-[10px]">
									{tag}
								</Badge>
							))}
						</CardContent>
					</Card>
				)}
			</div>
		</ScrollArea>
	)
}
