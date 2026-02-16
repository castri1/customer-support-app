import { createTRPCClient, httpBatchLink } from "@trpc/client"
import type { AppRouter } from "@customer-support/backend"
import type {
	Agent,
	Buyer,
	ConversationSummary,
	DashboardMetrics,
	Message,
	MessageTemplate,
	Order,
	Seller,
	SellerAnalytics,
	SlaMetrics,
	Ticket,
	TicketPriority,
	TicketStatus,
} from "./types"

const client = createTRPCClient<AppRouter>({
	links: [
		httpBatchLink({
			url: `${process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001"}/trpc`,
			headers() {
				const agentId =
					typeof window !== "undefined" ? localStorage.getItem("agentId") : null
				return agentId ? { "x-agent-id": agentId } : {}
			},
		}),
	],
})

// ─── Auth ────────────────────────────────────────────────────────────────────

export async function login(
	email: string,
	_password: string,
): Promise<Agent | null> {
	const result = await client.auth.login.mutate({ email, password: _password })
	return result as Agent | null
}

// ─── Agents ──────────────────────────────────────────────────────────────────

export async function getAgents(): Promise<Agent[]> {
	const result = await client.agent.list.query({})
	return result as Agent[]
}

export async function getAgentById(id: string): Promise<Agent | null> {
	const result = await client.agent.getById.query({ id })
	return result as Agent | null
}

export async function createAgent(agent: Omit<Agent, "id">): Promise<Agent> {
	const result = await client.agent.create.mutate({
		name: agent.name,
		email: agent.email,
		role: agent.role,
		orgId: agent.sellerId ?? "",
		avatarUrl: agent.avatar,
		isOnline: agent.isOnline,
	})
	return result as Agent
}

export async function updateAgent(
	agentId: string,
	updates: Partial<Omit<Agent, "id">>,
): Promise<Agent | null> {
	const result = await client.agent.update.mutate({
		id: agentId,
		name: updates.name,
		email: updates.email,
		role: updates.role,
		avatarUrl: updates.avatar,
		isOnline: updates.isOnline,
	})
	return result as Agent | null
}

export async function deactivateAgent(agentId: string): Promise<boolean> {
	return client.agent.deactivate.mutate({ id: agentId })
}

export async function deleteAgent(agentId: string): Promise<boolean> {
	return client.agent.delete.mutate({ id: agentId })
}

// ─── Tickets ─────────────────────────────────────────────────────────────────

export async function getTickets(filters?: {
	status?: TicketStatus
	priority?: TicketPriority
	assignedAgentId?: string
	sellerId?: string
}): Promise<Ticket[]> {
	const result = await client.ticket.list.query(filters ?? {})
	return result as Ticket[]
}

export async function getTicketById(id: string): Promise<Ticket | null> {
	const result = await client.ticket.getById.query({ id })
	return result as Ticket | null
}

export async function assignTicket(
	ticketId: string,
	agentId: string,
): Promise<Ticket | null> {
	const result = await client.ticket.assign.mutate({ ticketId, agentId })
	return result as Ticket | null
}

export async function transferTicket(
	ticketId: string,
	fromAgentId: string,
	toAgentId: string,
): Promise<Ticket | null> {
	const result = await client.ticket.transfer.mutate({
		ticketId,
		fromAgentId,
		toAgentId,
	})
	return result as Ticket | null
}

export async function closeTicket(
	ticketId: string,
	agentId?: string,
): Promise<Ticket | null> {
	const result = await client.ticket.close.mutate({ ticketId, agentId })
	return result as Ticket | null
}

export async function updateTicketPriority(
	ticketId: string,
	priority: TicketPriority,
): Promise<Ticket | null> {
	const result = await client.ticket.updatePriority.mutate({
		ticketId,
		priority,
	})
	return result as Ticket | null
}

// ─── Messages ────────────────────────────────────────────────────────────────

export async function sendMessage(
	ticketId: string,
	message: Omit<Message, "id" | "ticketId" | "timestamp" | "isRead">,
): Promise<Message | null> {
	const result = await client.message.send.mutate({
		ticketId,
		sender: message.sender,
		senderName: message.senderName,
		type: message.type,
		content: message.content,
	})
	return result as Message | null
}

export async function markMessagesAsRead(ticketId: string): Promise<void> {
	await client.message.markAsRead.mutate({ ticketId })
}

// ─── Buyers ──────────────────────────────────────────────────────────────────

export async function getBuyerById(id: string): Promise<Buyer | null> {
	const result = await client.buyer.getById.query({ id })
	return result as Buyer | null
}

export async function getBuyers(): Promise<Buyer[]> {
	const result = await client.buyer.list.query({})
	return result as Buyer[]
}

// ─── Sellers ─────────────────────────────────────────────────────────────────

export async function getSellerById(id: string): Promise<Seller | null> {
	const result = await client.seller.getById.query({ id })
	return result as Seller | null
}

export async function getSellers(): Promise<Seller[]> {
	const result = await client.seller.list.query({})
	return result as Seller[]
}

export async function createSeller(
	seller: Omit<Seller, "id">,
): Promise<Seller> {
	const result = await client.seller.create.mutate({
		name: seller.name,
		whatsappLine: seller.whatsappLine,
		totalAgents: seller.totalAgents,
		activeSince: seller.activeSince,
		branding: seller.branding
			? {
					primaryColor: seller.branding.primaryColor,
					secondaryColor: seller.branding.secondaryColor,
					sidebarColor: seller.branding.sidebarColor,
					logoUrl: seller.branding.logoUrl,
				}
			: undefined,
	})
	return result as Seller
}

export async function updateSeller(
	sellerId: string,
	updates: Partial<Omit<Seller, "id">>,
): Promise<Seller | null> {
	const result = await client.seller.update.mutate({
		id: sellerId,
		name: updates.name,
		branding: updates.branding
			? {
					primaryColor: updates.branding.primaryColor,
					secondaryColor: updates.branding.secondaryColor,
					sidebarColor: updates.branding.sidebarColor,
					logoUrl: updates.branding.logoUrl,
				}
			: undefined,
	})
	return result as Seller | null
}

export async function deactivateSeller(sellerId: string): Promise<boolean> {
	return client.seller.deactivate.mutate({ id: sellerId })
}

// ─── Orders ──────────────────────────────────────────────────────────────────

export async function getOrderById(id: string): Promise<Order | null> {
	const result = await client.order.getById.query({ id })
	return result as Order | null
}

export async function getOrders(): Promise<Order[]> {
	const result = await client.order.list.query({})
	return result as Order[]
}

// ─── Conversation Summary ────────────────────────────────────────────────────

export async function getConversationSummary(
	ticketId: string,
): Promise<ConversationSummary | null> {
	const result = await client.conversation.getSummary.query({ ticketId })
	return result as ConversationSummary | null
}

// ─── SLA / Metrics ───────────────────────────────────────────────────────────

export async function getSlaMetrics(): Promise<SlaMetrics> {
	const result = await client.analytics.slaMetrics.query({})
	return result as SlaMetrics
}

export async function getDashboardMetrics(): Promise<DashboardMetrics> {
	const result = await client.analytics.dashboardMetrics.query({})
	return result as DashboardMetrics
}

export async function getSellerAnalytics(): Promise<SellerAnalytics[]> {
	const result = await client.analytics.sellerAnalyticsList.query({})
	return result as SellerAnalytics[]
}

export async function getSellerAnalyticsById(
	sellerId: string,
): Promise<SellerAnalytics | null> {
	const result = await client.analytics.sellerAnalyticsById.query({ sellerId })
	return result as SellerAnalytics | null
}

// ─── Message Templates ──────────────────────────────────────────────────────

export async function getMessageTemplates(
	sellerId?: string,
): Promise<MessageTemplate[]> {
	const result = await client.template.list.query(
		sellerId ? { sellerId } : {},
	)
	return result as MessageTemplate[]
}

export async function createMessageTemplate(
	template: Omit<MessageTemplate, "id">,
): Promise<MessageTemplate> {
	const result = await client.template.create.mutate({
		sellerId: template.sellerId,
		name: template.name,
		category: template.category,
		body: template.body,
		variables: template.variables,
	})
	return result as MessageTemplate
}

export async function updateMessageTemplate(
	templateId: string,
	updates: Partial<Omit<MessageTemplate, "id">>,
): Promise<MessageTemplate | null> {
	const result = await client.template.update.mutate({
		id: templateId,
		name: updates.name,
		category: updates.category,
		body: updates.body,
		variables: updates.variables,
	})
	return result as MessageTemplate | null
}

export async function deleteMessageTemplate(
	templateId: string,
): Promise<boolean> {
	return client.template.delete.mutate({ id: templateId })
}

// ─── Conversation Expiration (pure client logic) ────────────────────────────

const CONVERSATION_EXPIRY_MS = 24 * 60 * 60 * 1000

export function isConversationExpired(ticket: Ticket): boolean {
	const buyerMessages = ticket.messages.filter((m) => m.sender === "buyer")
	if (buyerMessages.length === 0) return true

	const lastBuyerMessage = buyerMessages[buyerMessages.length - 1]
	const elapsed = Date.now() - new Date(lastBuyerMessage.timestamp).getTime()
	return elapsed > CONVERSATION_EXPIRY_MS
}
