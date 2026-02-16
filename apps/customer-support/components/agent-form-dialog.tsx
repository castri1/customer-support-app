"use client"

import { Button } from "@/components/ui/button"
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import type { Agent } from "@/lib/types"
import { useEffect, useState } from "react"

interface AgentFormDialogProps {
	open: boolean
	onOpenChange: (open: boolean) => void
	agent: Agent | null
	sellerId: string
	onSave: (data: Omit<Agent, "id">) => void
}

export default function AgentFormDialog({
	open,
	onOpenChange,
	agent,
	sellerId,
	onSave,
}: AgentFormDialogProps) {
	const [name, setName] = useState("")
	const [email, setEmail] = useState("")
	const [role, setRole] = useState<"seller_agent" | "seller_admin">("seller_agent")
	const [isOnline, setIsOnline] = useState(true)
	const [isSubmitting, setIsSubmitting] = useState(false)

	const isEditing = !!agent

	useEffect(() => {
		if (open) {
			if (agent) {
				setName(agent.name)
				setEmail(agent.email)
				setRole(agent.role as "seller_agent" | "seller_admin")
				setIsOnline(agent.isOnline)
			} else {
				setName("")
				setEmail("")
				setRole("seller_agent")
				setIsOnline(true)
			}
		}
	}, [open, agent])

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault()
		if (!name.trim() || !email.trim()) return

		setIsSubmitting(true)
		try {
			await onSave({
				name: name.trim(),
				email: email.trim(),
				role,
				sellerId,
				isOnline,
				avatar: "",
			})
			onOpenChange(false)
		} finally {
			setIsSubmitting(false)
		}
	}

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent className="sm:max-w-[425px]">
				<DialogHeader>
					<DialogTitle>{isEditing ? "Edit Agent" : "Add New Agent"}</DialogTitle>
					<DialogDescription>
						{isEditing
							? "Update the agent's information"
							: "Create a new support agent for your seller account"}
					</DialogDescription>
				</DialogHeader>

				<form onSubmit={handleSubmit} className="space-y-4 pt-4">
					<div className="space-y-2">
						<Label htmlFor="name">Full Name</Label>
						<Input
							id="name"
							placeholder="Enter agent name"
							value={name}
							onChange={(e) => setName(e.target.value)}
							required
						/>
					</div>

					<div className="space-y-2">
						<Label htmlFor="email">Email</Label>
						<Input
							id="email"
							type="email"
							placeholder="agent@company.com"
							value={email}
							onChange={(e) => setEmail(e.target.value)}
							required
						/>
					</div>

					<div className="space-y-2">
						<Label htmlFor="role">Role</Label>
						<Select
							value={role}
							onValueChange={(v) => setRole(v as "seller_agent" | "seller_admin")}
						>
							<SelectTrigger>
								<SelectValue />
							</SelectTrigger>
							<SelectContent>
								<SelectItem value="seller_agent">Seller Agent</SelectItem>
								<SelectItem value="seller_admin">Seller Admin</SelectItem>
							</SelectContent>
						</Select>
					</div>

					<div className="flex items-center justify-between rounded-lg border p-3">
						<div className="space-y-0.5">
							<Label htmlFor="isOnline">Online Status</Label>
							<p className="text-xs text-muted-foreground">
								Mark agent as available for ticket assignment
							</p>
						</div>
						<Switch id="isOnline" checked={isOnline} onCheckedChange={setIsOnline} />
					</div>

					<div className="flex justify-end gap-2 pt-4">
						<Button
							type="button"
							variant="outline"
							onClick={() => onOpenChange(false)}
							disabled={isSubmitting}
						>
							Cancel
						</Button>
						<Button type="submit" disabled={isSubmitting || !name.trim() || !email.trim()}>
							{isSubmitting ? "Saving..." : isEditing ? "Update Agent" : "Create Agent"}
						</Button>
					</div>
				</form>
			</DialogContent>
		</Dialog>
	)
}
