/**
 * Service layer - all functions return Promises so you can later swap mock data
 * for real server calls without changing any component code.
 */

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

import {
	agents as mockAgents,
	buyers as mockBuyers,
	dashboardMetrics as mockDashboardMetrics,
	messageTemplates as mockMessageTemplates,
	orders as mockOrders,
	sellerAnalytics as mockSellerAnalytics,
	sellers as mockSellers,
	slaMetrics as mockSlaMetrics,
	conversationSummaries as mockSummaries,
	tickets as mockTickets,
} from "./mock-data"

// Deep-clone helper so mutations don't leak between calls
function clone<T>(data: T): T {
	return JSON.parse(JSON.stringify(data))
}

// In-memory mutable store (replace with server calls later)
let ticketsStore = clone(mockTickets)
let agentsStore = clone(mockAgents)
let sellersStore = clone(mockSellers)
let templatesStore = clone(mockMessageTemplates)

// ─── Auth ────────────────────────────────────────────────────────────────────

export async function login(email: string, _password: string): Promise<Agent | null> {
	const agent = (agentsStore as Agent[]).find((a) => a.email === email)
	return agent ? clone(agent) : null
}

export async function getAgents(): Promise<Agent[]> {
	return clone(agentsStore)
}

export async function getAgentById(id: string): Promise<Agent | null> {
	const agent = (agentsStore as Agent[]).find((a) => a.id === id)
	return agent ? clone(agent) : null
}

// ─── Agent Management (CRUD) ──────────────────────────────────────────────────

export async function createAgent(agent: Omit<Agent, "id">): Promise<Agent> {
	const newAgent: Agent = {
		...agent,
		id: "agent-" + Date.now().toString(),
	}
	agentsStore.push(newAgent)
	return clone(newAgent)
}

export async function updateAgent(
	agentId: string,
	updates: Partial<Omit<Agent, "id">>,
): Promise<Agent | null> {
	const index = agentsStore.findIndex((a: Agent) => a.id === agentId)
	if (index === -1) return null

	agentsStore[index] = { ...agentsStore[index], ...updates }
	return clone(agentsStore[index])
}

export async function deactivateAgent(agentId: string): Promise<boolean> {
	const agent = agentsStore.find((a: Agent) => a.id === agentId)
	if (!agent) return false
	agent.isOnline = false
	return true
}

export async function deleteAgent(agentId: string): Promise<boolean> {
	const index = agentsStore.findIndex((a: Agent) => a.id === agentId)
	if (index === -1) return false
	agentsStore.splice(index, 1)
	return true
}

// ─── Tickets ─────────────────────────────────────────────────────────────────

export async function getTickets(filters?: {
	status?: TicketStatus
	priority?: TicketPriority
	assignedAgentId?: string
	sellerId?: string
}): Promise<Ticket[]> {
	let results = clone(ticketsStore)

	if (filters?.status) {
		results = results.filter((t: Ticket) => t.status === filters.status)
	}
	if (filters?.priority) {
		results = results.filter((t: Ticket) => t.priority === filters.priority)
	}
	if (filters?.assignedAgentId) {
		results = results.filter((t: Ticket) => t.assignedAgentId === filters.assignedAgentId)
	}
	if (filters?.sellerId) {
		results = results.filter((t: Ticket) => t.sellerId === filters.sellerId)
	}

	// Sort by newest first
	results.sort(
		(a: Ticket, b: Ticket) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
	)

	return results
}

export async function getTicketById(id: string): Promise<Ticket | null> {
	const ticket = ticketsStore.find((t: Ticket) => t.id === id)
	return ticket ? clone(ticket) : null
}

export async function assignTicket(ticketId: string, agentId: string): Promise<Ticket | null> {
	const ticket = ticketsStore.find((t: Ticket) => t.id === ticketId)
	if (!ticket) return null

	const agent = agentsStore.find((a: Agent) => a.id === agentId)
	const agentName = agent?.name || "Unknown Agent"

	ticket.assignedAgentId = agentId
	ticket.status = "in_progress"
	ticket.updatedAt = new Date().toISOString()

	// Add system notification
	const systemMessage: Message = {
		id: "msg-" + Date.now().toString(),
		ticketId,
		sender: "system",
		senderName: "System",
		type: "text",
		content: `Ticket assigned to ${agentName}`,
		timestamp: new Date().toISOString(),
		isRead: true,
	}
	ticket.messages.push(systemMessage)

	return clone(ticket)
}

export async function transferTicket(
	ticketId: string,
	fromAgentId: string,
	toAgentId: string,
): Promise<Ticket | null> {
	const ticket = ticketsStore.find((t: Ticket) => t.id === ticketId)
	if (!ticket) return null

	const fromAgent = agentsStore.find((a: Agent) => a.id === fromAgentId)
	const toAgent = agentsStore.find((a: Agent) => a.id === toAgentId)
	const fromAgentName = fromAgent?.name || "Unknown Agent"
	const toAgentName = toAgent?.name || "Unknown Agent"

	ticket.transferredFromAgentId = fromAgentId
	ticket.assignedAgentId = toAgentId
	ticket.status = "transferred"
	ticket.updatedAt = new Date().toISOString()

	// Add system notification
	const systemMessage: Message = {
		id: "msg-" + Date.now().toString(),
		ticketId,
		sender: "system",
		senderName: "System",
		type: "text",
		content: `Ticket transferred from ${fromAgentName} to ${toAgentName}`,
		timestamp: new Date().toISOString(),
		isRead: true,
	}
	ticket.messages.push(systemMessage)

	return clone(ticket)
}

export async function closeTicket(ticketId: string, agentId?: string): Promise<Ticket | null> {
	const ticket = ticketsStore.find((t: Ticket) => t.id === ticketId)
	if (!ticket) return null

	ticket.status = "closed"
	ticket.closedAt = new Date().toISOString()
	ticket.updatedAt = new Date().toISOString()

	// Add system notification
	let content = "Ticket closed"
	if (agentId) {
		const agent = agentsStore.find((a: Agent) => a.id === agentId)
		const agentName = agent?.name || "Unknown Agent"
		content = `Ticket closed by ${agentName}`
	}

	const systemMessage: Message = {
		id: "msg-" + Date.now().toString(),
		ticketId,
		sender: "system",
		senderName: "System",
		type: "text",
		content,
		timestamp: new Date().toISOString(),
		isRead: true,
	}
	ticket.messages.push(systemMessage)

	return clone(ticket)
}

export async function updateTicketPriority(
	ticketId: string,
	priority: TicketPriority,
): Promise<Ticket | null> {
	const ticket = ticketsStore.find((t: Ticket) => t.id === ticketId)
	if (!ticket) return null

	ticket.priority = priority
	ticket.updatedAt = new Date().toISOString()
	return clone(ticket)
}

// ─── Messages ────────────────────────────────────────────────────────────────

export async function sendMessage(
	ticketId: string,
	message: Omit<Message, "id" | "ticketId" | "timestamp" | "isRead">,
): Promise<Message | null> {
	const ticket = ticketsStore.find((t: Ticket) => t.id === ticketId)
	if (!ticket) return null

	const newMessage: Message = {
		...message,
		id: "msg-" + Date.now().toString(),
		ticketId,
		timestamp: new Date().toISOString(),
		isRead: true,
	}

	ticket.messages.push(newMessage)
	ticket.updatedAt = new Date().toISOString()
	return clone(newMessage)
}

export async function markMessagesAsRead(ticketId: string): Promise<void> {
	const ticket = ticketsStore.find((t: Ticket) => t.id === ticketId)
	if (!ticket) return

	for (const m of ticket.messages) {
		m.isRead = true
	}
}

// ─── Buyers ──────────────────────────────────────────────────────────────────

export async function getBuyerById(id: string): Promise<Buyer | null> {
	const buyer = mockBuyers.find((b) => b.id === id)
	return buyer ? clone(buyer) : null
}

export async function getBuyers(): Promise<Buyer[]> {
	return clone(mockBuyers)
}

// ─── Sellers ─────────────────────────────────────────────────────────────────

export async function getSellerById(id: string): Promise<Seller | null> {
	const seller = sellersStore.find((s: Seller) => s.id === id)
	return seller ? clone(seller) : null
}

export async function getSellers(): Promise<Seller[]> {
	return clone(sellersStore)
}

// ─── Orders ──────────────────────────────────────────────────────────────────

export async function getOrderById(id: string): Promise<Order | null> {
	const order = mockOrders.find((o) => o.id === id)
	return order ? clone(order) : null
}

export async function getOrders(): Promise<Order[]> {
	return clone(mockOrders)
}

// ─── Conversation Summary ────────────────────────────────────────────────────

export async function getConversationSummary(
	ticketId: string,
): Promise<ConversationSummary | null> {
	const summary = mockSummaries[ticketId]
	return summary ? clone(summary) : null
}

// ─── SLA / Metrics ───────────────────────────────────────────────────────────

export async function getSlaMetrics(): Promise<SlaMetrics> {
	return clone(mockSlaMetrics)
}

// ─── Dashboard Metrics ───────────────────────────────────────────────────────

export async function getDashboardMetrics(): Promise<DashboardMetrics> {
	return clone(mockDashboardMetrics)
}

export async function getSellerAnalytics(): Promise<SellerAnalytics[]> {
	return clone(mockSellerAnalytics)
}

export async function getSellerAnalyticsById(sellerId: string): Promise<SellerAnalytics | null> {
	const analytics = mockSellerAnalytics.find((s) => s.sellerId === sellerId)
	return analytics ? clone(analytics) : null
}

// ─── Seller Management (CRUD) ────────────────────────────────────────────────

export async function createSeller(seller: Omit<Seller, "id">): Promise<Seller> {
	const newSeller: Seller = {
		...seller,
		id: "seller-" + Date.now().toString(),
	}
	sellersStore.push(newSeller)
	return clone(newSeller)
}

export async function updateSeller(
	sellerId: string,
	updates: Partial<Omit<Seller, "id">>,
): Promise<Seller | null> {
	const index = sellersStore.findIndex((s: Seller) => s.id === sellerId)
	if (index === -1) return null

	sellersStore[index] = { ...sellersStore[index], ...updates }
	return clone(sellersStore[index])
}

export async function deactivateSeller(sellerId: string): Promise<boolean> {
	const seller = sellersStore.find((s: Seller) => s.id === sellerId)
	if (!seller) return false
	return true
}

// ─── Message Templates ──────────────────────────────────────────────────────

export async function getMessageTemplates(sellerId?: string): Promise<MessageTemplate[]> {
	if (sellerId) {
		return clone(templatesStore.filter((t: MessageTemplate) => t.sellerId === sellerId))
	}
	return clone(templatesStore)
}

export async function createMessageTemplate(
	template: Omit<MessageTemplate, "id">,
): Promise<MessageTemplate> {
	const newTemplate: MessageTemplate = {
		...template,
		id: "template-" + Date.now().toString(),
	}
	templatesStore.push(newTemplate)
	return clone(newTemplate)
}

export async function updateMessageTemplate(
	templateId: string,
	updates: Partial<Omit<MessageTemplate, "id">>,
): Promise<MessageTemplate | null> {
	const index = templatesStore.findIndex((t: MessageTemplate) => t.id === templateId)
	if (index === -1) return null

	templatesStore[index] = { ...templatesStore[index], ...updates }
	return clone(templatesStore[index])
}

export async function deleteMessageTemplate(templateId: string): Promise<boolean> {
	const index = templatesStore.findIndex((t: MessageTemplate) => t.id === templateId)
	if (index === -1) return false
	templatesStore.splice(index, 1)
	return true
}

// ─── Conversation Expiration ────────────────────────────────────────────────

const CONVERSATION_EXPIRY_MS = 24 * 60 * 60 * 1000 // 24 hours

/**
 * A conversation is considered expired when the last buyer message
 * was sent more than 24 hours ago (or there are no buyer messages).
 */
export function isConversationExpired(ticket: Ticket): boolean {
	const buyerMessages = ticket.messages.filter((m) => m.sender === "buyer")
	if (buyerMessages.length === 0) return true

	const lastBuyerMessage = buyerMessages[buyerMessages.length - 1]
	const elapsed = Date.now() - new Date(lastBuyerMessage.timestamp).getTime()
	return elapsed > CONVERSATION_EXPIRY_MS
}

// ─── Utility: Reset store (for testing) ──────────────────────────────────────

export async function resetStore(): Promise<void> {
	ticketsStore = clone(mockTickets)
	sellersStore = clone(mockSellers)
	agentsStore = clone(mockAgents)
	templatesStore = clone(mockMessageTemplates)
}
