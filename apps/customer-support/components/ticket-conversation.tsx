"use client"

import type React from "react"

import ChatMessage from "@/components/chat-message"
import TemplateComposer from "@/components/template-composer"
import TicketInfoPanel from "@/components/ticket-info-panel"
import TransferDialog from "@/components/transfer-dialog"
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
	AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { Textarea } from "@/components/ui/textarea"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { useAuth } from "@/lib/auth-context"
import {
	closeTicket,
	isConversationExpired,
	markMessagesAsRead,
	sendMessage,
	transferTicket,
} from "@/lib/api"
import type { Buyer, Ticket } from "@/lib/types"
import { cn } from "@/lib/utils"
import {
	AlertTriangle,
	ArrowRightLeft,
	HandMetal,
	ImageIcon,
	Mic,
	PanelRightClose,
	PanelRightOpen,
	Send,
	XCircle,
} from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { toast } from "sonner"

const priorityStyles: Record<string, string> = {
	low: "bg-muted text-muted-foreground",
	medium: "bg-primary/10 text-primary",
	high: "bg-warning/10 text-[hsl(var(--warning))]",
	urgent: "bg-destructive/10 text-destructive",
}

interface TicketConversationProps {
	ticket: Ticket
	buyer: Buyer | null
	onGrab: () => void
	onUpdate: () => void
}

export default function TicketConversation({
	ticket,
	buyer,
	onGrab,
	onUpdate,
}: TicketConversationProps) {
	const { agent } = useAuth()
	const [messageText, setMessageText] = useState("")
	const [showInfoPanel, setShowInfoPanel] = useState(true)
	const [transferOpen, setTransferOpen] = useState(false)
	const [isSending, setIsSending] = useState(false)
	const messagesEndRef = useRef<HTMLDivElement>(null)

	const isAssignedToMe = ticket.assignedAgentId === agent?.id
	const canReply = isAssignedToMe
	const conversationExpired = isConversationExpired(ticket)
	const slaBreached = new Date(ticket.slaDeadline) < new Date() && ticket.status !== "closed"

	useEffect(() => {
		messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
	}, [ticket.messages])

	useEffect(() => {
		markMessagesAsRead(ticket.id)
	}, [ticket.id])

	const handleSend = async () => {
		if (!messageText.trim() || !agent) return

		setIsSending(true)
		try {
			await sendMessage(ticket.id, {
				sender: "agent",
				senderName: agent.name,
				senderAvatar: agent.avatar,
				type: "text",
				content: messageText.trim(),
			})
			setMessageText("")
			onUpdate()
		} finally {
			setIsSending(false)
		}
	}

	const handleClose = async () => {
		await closeTicket(ticket.id, agent?.id)
		toast.success("Ticket closed")
		onUpdate()
	}

	const handleTransfer = async (toAgentId: string) => {
		if (!agent) return
		await transferTicket(ticket.id, agent.id, toAgentId)
		setTransferOpen(false)
		toast.success("Ticket transferred")
		onUpdate()
	}

	const handleKeyDown = (e: React.KeyboardEvent) => {
		if (e.key === "Enter" && !e.shiftKey) {
			e.preventDefault()
			handleSend()
		}
	}

	const handleTemplateSend = async (content: string) => {
		if (!agent) return
		setIsSending(true)
		try {
			await sendMessage(ticket.id, {
				sender: "agent",
				senderName: agent.name,
				senderAvatar: agent.avatar,
				type: "text",
				content,
			})
			onUpdate()
		} finally {
			setIsSending(false)
		}
	}

	return (
		<div className="flex h-full">
			{/* Chat Section */}
			<div className="flex flex-1 flex-col">
				{/* Conversation Header */}
				<div className="flex items-center justify-between border-b border-border bg-card px-4 py-3">
					<div className="min-w-0 flex-1">
						<div className="flex items-center gap-2">
							<h2 className="truncate text-sm font-semibold text-card-foreground">
								{ticket.subject}
							</h2>
							<Badge
								variant="secondary"
								className={cn("shrink-0 text-[10px]", priorityStyles[ticket.priority])}
							>
								{ticket.priority.toUpperCase()}
							</Badge>
							{slaBreached && (
								<Badge
									variant="secondary"
									className="shrink-0 bg-destructive/10 text-[10px] text-destructive"
								>
									<AlertTriangle className="mr-1 h-3 w-3" />
									SLA BREACHED
								</Badge>
							)}
						</div>
						<p className="mt-0.5 text-xs text-muted-foreground">
							{ticket.id} | {ticket.category} | {buyer?.name || "Unknown"}
						</p>
					</div>

					<div className="flex items-center gap-1.5">
						{/* Grab button for unassigned */}
						{!ticket.assignedAgentId && ticket.status === "open" && (
							<TooltipProvider>
								<Tooltip>
									<TooltipTrigger asChild>
										<Button size="sm" onClick={onGrab} className="h-8">
											<HandMetal className="mr-1.5 h-3.5 w-3.5" />
											Grab
										</Button>
									</TooltipTrigger>
									<TooltipContent>Assign this ticket to yourself</TooltipContent>
								</Tooltip>
							</TooltipProvider>
						)}

						{/* Transfer */}
						{isAssignedToMe && ticket.status !== "closed" && (
							<TooltipProvider>
								<Tooltip>
									<TooltipTrigger asChild>
										<Button
											variant="outline"
											size="sm"
											className="h-8 bg-transparent"
											onClick={() => setTransferOpen(true)}
										>
											<ArrowRightLeft className="mr-1.5 h-3.5 w-3.5" />
											Transfer
										</Button>
									</TooltipTrigger>
									<TooltipContent>Transfer to another agent</TooltipContent>
								</Tooltip>
							</TooltipProvider>
						)}

						{/* Close */}
						{isAssignedToMe && ticket.status !== "closed" && (
							<AlertDialog>
								<AlertDialogTrigger asChild>
									<Button variant="outline" size="sm" className="h-8 bg-transparent">
										<XCircle className="mr-1.5 h-3.5 w-3.5" />
										Close
									</Button>
								</AlertDialogTrigger>
								<AlertDialogContent>
									<AlertDialogHeader>
										<AlertDialogTitle>Close this ticket?</AlertDialogTitle>
										<AlertDialogDescription>
											This will mark the ticket as resolved. The buyer will be notified.
										</AlertDialogDescription>
									</AlertDialogHeader>
									<AlertDialogFooter>
										<AlertDialogCancel>Cancel</AlertDialogCancel>
										<AlertDialogAction onClick={handleClose}>Close Ticket</AlertDialogAction>
									</AlertDialogFooter>
								</AlertDialogContent>
							</AlertDialog>
						)}

						{/* Toggle info panel */}
						<TooltipProvider>
							<Tooltip>
								<TooltipTrigger asChild>
									<Button
										variant="ghost"
										size="icon"
										className="h-8 w-8"
										onClick={() => setShowInfoPanel(!showInfoPanel)}
									>
										{showInfoPanel ? (
											<PanelRightClose className="h-4 w-4" />
										) : (
											<PanelRightOpen className="h-4 w-4" />
										)}
									</Button>
								</TooltipTrigger>
								<TooltipContent>{showInfoPanel ? "Hide" : "Show"} details panel</TooltipContent>
							</Tooltip>
						</TooltipProvider>
					</div>
				</div>

				{/* Messages */}
				<ScrollArea className="flex-1 bg-background">
					<div className="flex flex-col gap-4 p-4">
						{/* Ticket created notice */}
						<div className="flex items-center justify-center">
							<span className="rounded-full bg-muted px-3 py-1 text-[10px] text-muted-foreground">
								Ticket created on{" "}
								{new Date(ticket.createdAt).toLocaleDateString("en-US", {
									month: "short",
									day: "numeric",
									year: "numeric",
									hour: "2-digit",
									minute: "2-digit",
								})}
							</span>
						</div>

						{ticket.messages.map((message) => (
							<ChatMessage key={message.id} message={message} />
						))}

						{ticket.status === "closed" && (
							<div className="flex items-center justify-center">
								<span className="rounded-full bg-muted px-3 py-1 text-[10px] text-muted-foreground">
									Ticket closed on{" "}
									{ticket.closedAt
										? new Date(ticket.closedAt).toLocaleDateString("en-US", {
												month: "short",
												day: "numeric",
												year: "numeric",
												hour: "2-digit",
												minute: "2-digit",
											})
										: "N/A"}
								</span>
							</div>
						)}

						<div ref={messagesEndRef} />
					</div>
				</ScrollArea>

				{/* Message Input */}
				{ticket.status !== "closed" && (
					<div className="border-t border-border bg-card p-3">
						{canReply && conversationExpired ? (
							/* Expired conversation: template-only messaging */
							<TemplateComposer
								onSend={handleTemplateSend}
								isSending={isSending}
								sellerId={ticket.sellerId}
							/>
						) : canReply ? (
							<div className="flex flex-col gap-2">
								<Textarea
									placeholder="Type your message..."
									value={messageText}
									onChange={(e) => setMessageText(e.target.value)}
									onKeyDown={handleKeyDown}
									className="min-h-[60px] resize-none border-border bg-background text-sm"
									rows={2}
								/>
								<div className="flex items-center justify-between">
									<div className="flex items-center gap-1">
										<TooltipProvider>
											<Tooltip>
												<TooltipTrigger asChild>
													<Button
														variant="ghost"
														size="icon"
														className="h-8 w-8 text-muted-foreground"
													>
														<ImageIcon className="h-4 w-4" />
													</Button>
												</TooltipTrigger>
												<TooltipContent>Attach image</TooltipContent>
											</Tooltip>
										</TooltipProvider>
										<TooltipProvider>
											<Tooltip>
												<TooltipTrigger asChild>
													<Button
														variant="ghost"
														size="icon"
														className="h-8 w-8 text-muted-foreground"
													>
														<Mic className="h-4 w-4" />
													</Button>
												</TooltipTrigger>
												<TooltipContent>Record audio</TooltipContent>
											</Tooltip>
										</TooltipProvider>
									</div>
									<Button
										size="sm"
										disabled={!messageText.trim() || isSending}
										onClick={handleSend}
										className="h-8"
									>
										<Send className="mr-1.5 h-3.5 w-3.5" />
										Send
									</Button>
								</div>
							</div>
						) : (
							<div className="rounded-lg bg-muted/50 px-4 py-3 text-center">
								<p className="text-xs text-muted-foreground">
									{ticket.assignedAgentId
										? "This ticket is assigned to another agent. You can only view the conversation."
										: "You must grab this ticket before you can send messages."}
								</p>
							</div>
						)}
					</div>
				)}
			</div>

			{/* Info Panel */}
			{showInfoPanel && (
				<div className="w-80 shrink-0 border-l border-border bg-background">
					<TicketInfoPanel ticket={ticket} buyer={buyer} />
				</div>
			)}

			{/* Transfer Dialog */}
			{agent && (
				<TransferDialog
					open={transferOpen}
					onOpenChange={setTransferOpen}
					currentAgentId={agent.id}
					onTransfer={handleTransfer}
				/>
			)}
		</div>
	)
}
