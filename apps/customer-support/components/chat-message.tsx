"use client"

import { Button } from "@/components/ui/button"
import type { Message } from "@/lib/types"
import { cn } from "@/lib/utils"
import { format } from "date-fns"
import { Bell, Bot, Check, CheckCheck, ImageIcon, Mic } from "lucide-react"
import Image from "next/image"

interface ChatMessageProps {
	message: Message
}

export default function ChatMessage({ message }: ChatMessageProps) {
	const isAgent = message.sender === "agent"
	const isSystem = message.sender === "system"
	const isBot = message.sender === "bot"

	// System notification rendering (styled like an agent message, right-aligned)
	if (isSystem) {
		return (
			<div className="flex gap-3 flex-row-reverse">
				{/* System Avatar */}
				<div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground">
					<Bell className="h-4 w-4" />
				</div>

				{/* Message Bubble */}
				<div className="max-w-[70%] items-end">
					<div className="mb-1 flex items-center gap-2">
						<span className="text-xs font-medium text-muted-foreground">System Notification</span>
						<span className="text-[10px] text-muted-foreground/70">
							{format(new Date(message.timestamp), "HH:mm")}
						</span>
					</div>

					<div className="rounded-xl rounded-tr-sm bg-muted px-3.5 py-2.5">
						<p className="text-sm leading-relaxed text-muted-foreground">{message.content}</p>

						{/* System notification image */}
						{message.systemMetadata?.imageUrl && (
							<div className="relative mt-2 h-24 w-32 overflow-hidden rounded-lg">
								<Image
									src={message.systemMetadata.imageUrl}
									alt="System notification"
									fill
									className="object-cover"
								/>
							</div>
						)}

						{/* Action buttons */}
						{message.systemMetadata?.actionButtons &&
							message.systemMetadata.actionButtons.length > 0 && (
								<div className="flex gap-2 mt-2">
									{message.systemMetadata.actionButtons.map((button) => (
										<Button
											key={`${button.label}-${button.url}`}
											variant="outline"
											size="sm"
											className="h-7 text-xs"
											asChild
										>
											<a href={button.url} target="_blank" rel="noopener noreferrer">
												{button.label}
											</a>
										</Button>
									))}
								</div>
							)}
					</div>
				</div>
			</div>
		)
	}

	// Bot message rendering (AI-generated, right-aligned)
	if (isBot) {
		return (
			<div className="flex gap-3 flex-row-reverse">
				{/* Bot Avatar */}
				<div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
					<Bot className="h-4 w-4" />
				</div>

				{/* Message Bubble */}
				<div className="max-w-[70%] items-end">
					<div className="mb-1 flex items-center gap-2">
						<span className="text-xs font-medium text-primary">AI Assistant</span>
						<span className="text-[10px] text-muted-foreground">
							{format(new Date(message.timestamp), "HH:mm")}
						</span>
					</div>

					<div className="rounded-xl rounded-tr-sm bg-primary/5 border border-primary/10 px-3.5 py-2.5">
						{message.type === "text" && (
							<p className="text-sm leading-relaxed whitespace-pre-wrap text-foreground">
								{message.content}
							</p>
						)}

						{message.type === "image" && (
							<div className="flex flex-col gap-2">
								<div className="flex h-40 w-56 items-center justify-center overflow-hidden rounded-lg bg-muted">
									<ImageIcon className="h-8 w-8 text-muted-foreground/50" />
								</div>
								<p className="text-xs opacity-80">Image attachment</p>
							</div>
						)}

						{message.type === "audio" && (
							<div className="flex items-center gap-2.5">
								<div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10">
									<Mic className="h-4 w-4" />
								</div>
								<div className="flex flex-col gap-0.5">
									<div className="flex gap-0.5">
										{Array.from({ length: 24 }).map((_, i) => (
											<div
												key={`${message.id}-bot-audio-bar-${i}`}
												className="w-0.5 rounded-full bg-primary/40"
												style={{ height: `${Math.random() * 16 + 4}px` }}
											/>
										))}
									</div>
									<span className="text-[10px] opacity-70">0:12</span>
								</div>
							</div>
						)}
					</div>
				</div>
			</div>
		)
	}

	return (
		<div className={cn("flex gap-3", isAgent ? "flex-row-reverse" : "flex-row")}>
			{/* Avatar */}
			<div
				className={cn(
					"flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-medium",
					isAgent ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground",
				)}
			>
				{message.senderName
					.split(" ")
					.map((n) => n[0])
					.join("")}
			</div>

			{/* Bubble */}
			<div className={cn("max-w-[70%]", isAgent ? "items-end" : "items-start")}>
				<div className="mb-1 flex items-center gap-2">
					<span className={cn("text-xs font-medium", isAgent ? "text-primary" : "text-foreground")}>
						{message.senderName}
					</span>
					<span className="text-[10px] text-muted-foreground">
						{format(new Date(message.timestamp), "HH:mm")}
					</span>
				</div>

				<div
					className={cn(
						"rounded-xl px-3.5 py-2.5",
						isAgent
							? "rounded-tr-sm bg-primary text-primary-foreground"
							: "rounded-tl-sm bg-card text-card-foreground border border-border",
					)}
				>
					{message.type === "text" && (
						<p className="text-sm leading-relaxed whitespace-pre-wrap">{message.content}</p>
					)}

					{message.type === "image" && (
						<div className="flex flex-col gap-2">
							<div className="flex h-40 w-56 items-center justify-center overflow-hidden rounded-lg bg-muted">
								<ImageIcon className="h-8 w-8 text-muted-foreground/50" />
							</div>
							<p className="text-xs opacity-80">Image attachment</p>
						</div>
					)}

					{message.type === "audio" && (
						<div className="flex items-center gap-2.5">
							<div
								className={cn(
									"flex h-8 w-8 items-center justify-center rounded-full",
									isAgent ? "bg-primary-foreground/20" : "bg-muted",
								)}
							>
								<Mic className="h-4 w-4" />
							</div>
							<div className="flex flex-col gap-0.5">
								<div className="flex gap-0.5">
									{Array.from({ length: 24 }).map((_, i) => (
										<div
											key={`${message.id}-audio-bar-${i}`}
											className={cn(
												"w-0.5 rounded-full",
												isAgent ? "bg-primary-foreground/40" : "bg-muted-foreground/30",
											)}
											style={{ height: `${Math.random() * 16 + 4}px` }}
										/>
									))}
								</div>
								<span className="text-[10px] opacity-70">0:12</span>
							</div>
						</div>
					)}
				</div>

				{/* Read indicator for agent */}
				{isAgent && (
					<div className="mt-0.5 flex justify-end">
						{message.isRead ? (
							<CheckCheck className="h-3 w-3 text-primary" />
						) : (
							<Check className="h-3 w-3 text-muted-foreground" />
						)}
					</div>
				)}
			</div>
		</div>
	)
}
