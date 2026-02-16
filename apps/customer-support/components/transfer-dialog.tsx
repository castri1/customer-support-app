"use client"

import { Button } from "@/components/ui/button"
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog"
import { getAgents } from "@/lib/api"
import type { Agent } from "@/lib/types"
import { cn } from "@/lib/utils"
import { ArrowRight, CircleDot } from "lucide-react"
import { useEffect, useState } from "react"

interface TransferDialogProps {
	open: boolean
	onOpenChange: (open: boolean) => void
	currentAgentId: string
	onTransfer: (toAgentId: string) => void
}

export default function TransferDialog({
	open,
	onOpenChange,
	currentAgentId,
	onTransfer,
}: TransferDialogProps) {
	const [agents, setAgents] = useState<Agent[]>([])
	const [selectedAgentId, setSelectedAgentId] = useState<string | null>(null)

	useEffect(() => {
		if (open) {
			getAgents().then((data) => {
				setAgents(data.filter((a) => a.id !== currentAgentId))
			})
			setSelectedAgentId(null)
		}
	}, [open, currentAgentId])

	const roleLabels: Record<string, string> = {
		fulfillment_agent: "Fulfillment Agent",
		seller_agent: "Seller Agent",
		seller_admin: "Seller Admin",
		fulfillment_admin: "Admin",
	}

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent className="max-w-md">
				<DialogHeader>
					<DialogTitle>Transfer Ticket</DialogTitle>
					<DialogDescription>Select an agent to transfer this ticket to</DialogDescription>
				</DialogHeader>

				<div className="flex flex-col gap-1.5 py-2">
					{agents.map((agent) => (
						<button
							key={agent.id}
							type="button"
							onClick={() => setSelectedAgentId(agent.id)}
							className={cn(
								"flex items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors",
								selectedAgentId === agent.id
									? "bg-primary/10 ring-1 ring-primary"
									: "hover:bg-muted",
							)}
						>
							<div className="relative">
								<div className="flex h-9 w-9 items-center justify-center rounded-full bg-secondary text-xs font-medium text-secondary-foreground">
									{agent.name
										.split(" ")
										.map((n) => n[0])
										.join("")}
								</div>
								<CircleDot
									className={cn(
										"absolute -bottom-0.5 -right-0.5 h-3 w-3",
										agent.isOnline ? "text-[hsl(var(--success))]" : "text-muted-foreground",
									)}
								/>
							</div>
							<div className="min-w-0 flex-1">
								<p className="text-sm font-medium text-foreground">{agent.name}</p>
								<p className="text-xs text-muted-foreground">{roleLabels[agent.role]}</p>
							</div>
						</button>
					))}
				</div>

				<div className="flex justify-end gap-2 pt-2">
					<Button variant="outline" onClick={() => onOpenChange(false)}>
						Cancel
					</Button>
					<Button
						disabled={!selectedAgentId}
						onClick={() => selectedAgentId && onTransfer(selectedAgentId)}
					>
						<ArrowRight className="mr-2 h-4 w-4" />
						Transfer
					</Button>
				</div>
			</DialogContent>
		</Dialog>
	)
}
