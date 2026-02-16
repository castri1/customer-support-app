// ─── Enums ───────────────────────────────────────────────────────────────────

export type UserRole = "fulfillment_agent" | "seller_agent" | "seller_admin" | "fulfillment_admin"

export type TicketStatus = "open" | "in_progress" | "transferred" | "closed"

export type TicketPriority = "low" | "medium" | "high" | "urgent"

export type MessageType = "text" | "image" | "audio"

export type MessageSender = "buyer" | "agent" | "system" | "bot"

// ─── User / Agent ────────────────────────────────────────────────────────────

export interface Agent {
	id: string
	name: string
	email: string
	role: UserRole
	avatar?: string
	sellerId?: string // for seller_agent and seller_admin
	isOnline: boolean
}

// ─── Buyer ───────────────────────────────────────────────────────────────────

export interface Buyer {
	id: string
	name: string
	phone: string
	email: string
	avatar?: string
	address: string
	totalOrders: number
	joinedAt: string
}

// ─── Seller ──────────────────────────────────────────────────────────────────

export interface SellerBranding {
	logoUrl?: string
	primaryColor: string // HSL values e.g. "221 83% 53%"
	secondaryColor: string
	sidebarColor: string
}

export interface Seller {
	id: string
	name: string
	logo?: string
	whatsappLine?: string
	totalAgents: number
	activeSince: string
	branding?: SellerBranding
}

// ─── Order ───────────────────────────────────────────────────────────────────

export interface OrderProduct {
	id: string
	name: string
	sku: string
	quantity: number
	price: number
	image?: string
}

export interface Order {
	id: string
	orderNumber: string
	buyerId: string
	sellerId: string
	products: OrderProduct[]
	total: number
	status: "pending" | "processing" | "shipped" | "delivered" | "returned"
	shippingAddress: string
	trackingNumber?: string
	createdAt: string
	estimatedDelivery?: string
}

// ─── Message ─────────────────────────────────────────────────────────────────

export interface Message {
	id: string
	ticketId: string
	sender: MessageSender
	senderName: string
	senderAvatar?: string
	type: MessageType
	content: string // text content, image URL, or audio URL
	timestamp: string
	isRead: boolean
	systemMetadata?: {
		imageUrl?: string
		actionButtons?: Array<{ label: string; url: string }>
	}
}

// ─── Ticket ──────────────────────────────────────────────────────────────────

export interface Ticket {
	id: string
	subject: string
	description: string
	status: TicketStatus
	priority: TicketPriority
	buyerId: string
	orderId: string
	sellerId: string
	assignedAgentId?: string
	transferredFromAgentId?: string
	category: string
	tags: string[]
	createdAt: string
	updatedAt: string
	closedAt?: string
	slaDeadline: string
	messages: Message[]
}

// ─── Message Templates ──────────────────────────────────────────────────────

export interface TemplateVariable {
	key: string // e.g. "buyer_name"
	label: string // e.g. "Buyer Name"
	placeholder?: string
}

export interface MessageTemplate {
	id: string
	sellerId: string // which seller owns this template
	name: string // e.g. "Re-engagement Greeting"
	category: string // e.g. "Re-engagement", "Follow-up"
	body: string // "Hello {{buyer_name}}, ..."
	variables: TemplateVariable[]
}

// ─── Conversation Summary ────────────────────────────────────────────────────

export interface ConversationSummary {
	ticketId: string
	summary: string
	keyPoints: string[]
	sentiment: "positive" | "neutral" | "negative"
	suggestedActions: string[]
}

// ─── SLA Metrics ─────────────────────────────────────────────────────────────

export interface SlaMetrics {
	totalTickets: number
	openTickets: number
	avgResponseTime: string
	avgResolutionTime: string
	slaCompliance: number
	ticketsByPriority: Record<TicketPriority, number>
	ticketsByStatus: Record<TicketStatus, number>
}

// ─── Admin Dashboard Analytics ───────────────────────────────────────────────

export interface DailyTicketVolume {
	date: string
	opened: number
	closed: number
	transferred: number
}

export interface AgentPerformance {
	agentId: string
	agentName: string
	role: UserRole
	ticketsHandled: number
	ticketsClosed: number
	avgResponseTime: string
	avgResolutionTime: string
	slaCompliance: number
	satisfaction: number
	isOnline: boolean
}

export interface SellerAnalytics {
	sellerId: string
	sellerName: string
	totalTickets: number
	openTickets: number
	avgResolutionTime: string
	slaCompliance: number
	totalAgents: number
	activeAgents: number
	whatsappLine?: string
	activeSince: string
	status: "active" | "inactive"
	contactEmail?: string
	contactPhone?: string
}

export interface CategoryDistribution {
	category: string
	count: number
	percentage: number
}

export interface HourlyVolume {
	hour: string
	volume: number
}

export interface DashboardMetrics {
	sla: SlaMetrics
	dailyVolume: DailyTicketVolume[]
	agentPerformance: AgentPerformance[]
	sellerAnalytics: SellerAnalytics[]
	categoryDistribution: CategoryDistribution[]
	hourlyVolume: HourlyVolume[]
	resolutionRate: number
	transferRate: number
	reopenRate: number
	customerSatisfaction: number
}
