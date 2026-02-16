import type {
	Agent as DbAgent,
	Buyer as DbBuyer,
	Message as DbMessage,
	Order as DbOrder,
	Organization as DbOrganization,
	SellerTemplate as DbSellerTemplate,
	Ticket as DbTicket,
	WhatsappLine as DbWhatsappLine,
} from "../database/prisma/client"

// ─── Agent ──────────────────────────────────────────────────────────────────

type AgentWithOrg = DbAgent & { organization: DbOrganization }

export function mapAgentRole(orgType: string, agentRole: string): string {
	if (orgType === "FULFILLMENT" && agentRole === "ADMIN") return "fulfillment_admin"
	if (orgType === "FULFILLMENT" && agentRole === "AGENT") return "fulfillment_agent"
	if (orgType === "SELLER" && agentRole === "ADMIN") return "seller_admin"
	if (orgType === "SELLER" && agentRole === "AGENT") return "seller_agent"
	return "fulfillment_agent"
}

export function mapAgent(agent: AgentWithOrg) {
	return {
		id: agent.agentId,
		name: agent.name,
		email: agent.email,
		role: mapAgentRole(agent.organization.type, agent.role),
		avatar: agent.avatarUrl ?? "",
		sellerId: agent.organization.type === "SELLER" ? agent.orgId : undefined,
		isOnline: agent.isOnline,
	}
}

// ─── Ticket Status ──────────────────────────────────────────────────────────

export function mapTicketStatus(
	status: string,
	transferredFromAgentId: string | null,
): string {
	if (transferredFromAgentId) return "transferred"
	switch (status) {
		case "NEW_AI":
		case "PENDING_FULFILLMENT":
		case "PENDING_SELLER":
		case "WAITING_ON_BUYER":
			return "open"
		case "RESOLVED":
		case "CLOSED":
			return "closed"
		default:
			return "open"
	}
}

export function mapTicketPriority(priority: string): string {
	return priority.toLowerCase()
}

// ─── Message ────────────────────────────────────────────────────────────────

export function mapMessageSender(authorType: string): string {
	switch (authorType) {
		case "BUYER":
			return "buyer"
		case "AI":
			return "bot"
		case "AGENT_FULFILLMENT":
		case "AGENT_SELLER":
			return "agent"
		case "SYSTEM":
			return "system"
		default:
			return "system"
	}
}

type MessageWithAuthor = DbMessage & {
	author?: { name: string; avatarUrl: string | null } | null
}

export function mapMessage(msg: MessageWithAuthor) {
	const sender = mapMessageSender(msg.authorType)
	let senderName = "System"
	if (sender === "buyer") senderName = "Buyer"
	else if (sender === "bot") senderName = "AI Assistant"
	else if (sender === "agent" && msg.author) senderName = msg.author.name
	else if (sender === "system") senderName = "System"

	return {
		id: msg.messageId,
		ticketId: msg.ticketId,
		sender,
		senderName,
		senderAvatar: msg.author?.avatarUrl ?? undefined,
		type: msg.contentType as string,
		content: msg.contentText ?? "",
		timestamp: msg.createdAt.toISOString(),
		isRead: msg.isRead,
	}
}

// ─── Ticket ─────────────────────────────────────────────────────────────────

type TicketWithRelations = DbTicket & {
	messages: MessageWithAuthor[]
	buyer: DbBuyer
	assignedAgent?: (DbAgent & { organization: DbOrganization }) | null
	categoryHistory?: Array<{ category: { name: string } }>
}

export function mapTicket(ticket: TicketWithRelations) {
	const status =
		ticket.assignedAgentId && !ticket.transferredFromAgentId
			? "in_progress"
			: mapTicketStatus(ticket.status, ticket.transferredFromAgentId)

	const category =
		ticket.categoryHistory && ticket.categoryHistory.length > 0
			? ticket.categoryHistory[ticket.categoryHistory.length - 1].category.name
			: ""

	const tags = Array.isArray(ticket.tags) ? (ticket.tags as string[]) : []

	return {
		id: ticket.ticketId,
		subject: ticket.subject ?? "",
		description: ticket.description ?? "",
		status,
		priority: mapTicketPriority(ticket.priority),
		buyerId: ticket.buyerId,
		orderId: ticket.orderId,
		sellerId: ticket.sellerId,
		assignedAgentId: ticket.assignedAgentId ?? undefined,
		transferredFromAgentId: ticket.transferredFromAgentId ?? undefined,
		category,
		tags,
		createdAt: ticket.createdAt.toISOString(),
		updatedAt: ticket.updatedAt.toISOString(),
		closedAt: ticket.closedAt?.toISOString() ?? undefined,
		slaDeadline: ticket.slaDeadline?.toISOString() ?? "",
		messages: ticket.messages.map(mapMessage),
	}
}

// ─── Buyer ──────────────────────────────────────────────────────────────────

type BuyerWithCount = DbBuyer & { _count?: { orders: number } }

export function mapBuyer(buyer: BuyerWithCount) {
	return {
		id: buyer.buyerId,
		name: buyer.name ?? "",
		phone: buyer.phone ?? "",
		email: buyer.email ?? "",
		address: buyer.address ?? "",
		totalOrders: buyer._count?.orders ?? 0,
		joinedAt: buyer.createdAt.toISOString(),
	}
}

// ─── Order ──────────────────────────────────────────────────────────────────

interface LogisticsPayload {
	products?: Array<{
		id: string
		name: string
		sku: string
		quantity: number
		price: number
		image?: string
	}>
	total?: number
	shippingAddress?: string
	trackingNumber?: string
	estimatedDelivery?: string
}

export function mapOrder(order: DbOrder) {
	const payload = (order.logisticsPayload as LogisticsPayload) ?? {}
	return {
		id: order.orderId,
		orderNumber: order.externalOrderId,
		buyerId: order.buyerId,
		sellerId: order.sellerId,
		products: payload.products ?? [],
		total: payload.total ?? 0,
		status: order.status ?? "pending",
		shippingAddress: payload.shippingAddress ?? "",
		trackingNumber: payload.trackingNumber ?? undefined,
		createdAt: order.createdAt.toISOString(),
		estimatedDelivery: payload.estimatedDelivery ?? undefined,
	}
}

// ─── Seller (Organization WHERE type=SELLER) ────────────────────────────────

type SellerOrg = DbOrganization & {
	defaultLine?: DbWhatsappLine | null
	_count?: { agents: number }
}

interface BrandingJson {
	primaryColor?: string
	secondaryColor?: string
	sidebarColor?: string
}

export function mapSeller(org: SellerOrg) {
	const branding = org.brandingJson as BrandingJson | null
	return {
		id: org.orgId,
		name: org.name,
		logo: org.logoUrl ?? undefined,
		whatsappLine: org.defaultLine?.displayName ?? undefined,
		totalAgents: org._count?.agents ?? 0,
		activeSince: org.createdAt.toISOString(),
		branding: branding
			? {
					logoUrl: org.logoUrl ?? undefined,
					primaryColor: branding.primaryColor ?? "221 83% 53%",
					secondaryColor: branding.secondaryColor ?? "221 40% 90%",
					sidebarColor: branding.sidebarColor ?? "221 50% 10%",
				}
			: undefined,
	}
}

// ─── Template ───────────────────────────────────────────────────────────────

export function mapTemplate(t: DbSellerTemplate) {
	return {
		id: t.templateId,
		sellerId: t.sellerId,
		name: t.name ?? "",
		category: t.category ?? "",
		body: t.bodyContent ?? "",
		variables: Array.isArray(t.variables) ? t.variables : [],
	}
}

// ─── Conversation Summary ───────────────────────────────────────────────────

interface AiSummaryJson {
	summary?: string
	keyPoints?: string[]
	sentiment?: string
	suggestedActions?: string[]
}

export function mapConversationSummary(ticketId: string, aiSummary: string | null) {
	if (!aiSummary) return null
	try {
		const parsed = JSON.parse(aiSummary) as AiSummaryJson
		return {
			ticketId,
			summary: parsed.summary ?? "",
			keyPoints: parsed.keyPoints ?? [],
			sentiment: parsed.sentiment ?? "neutral",
			suggestedActions: parsed.suggestedActions ?? [],
		}
	} catch {
		return {
			ticketId,
			summary: aiSummary,
			keyPoints: [],
			sentiment: "neutral" as const,
			suggestedActions: [],
		}
	}
}
