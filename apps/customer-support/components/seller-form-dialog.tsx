"use client"

import type React from "react"

import { Button } from "@/components/ui/button"
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import type { Seller } from "@/lib/types"
import { useEffect, useState } from "react"

interface SellerFormDialogProps {
	open: boolean
	onOpenChange: (open: boolean) => void
	seller?: Seller | null
	onSave: (data: Omit<Seller, "id">) => void
}

export default function SellerFormDialog({
	open,
	onOpenChange,
	seller,
	onSave,
}: SellerFormDialogProps) {
	const [name, setName] = useState("")
	const [whatsappLine, setWhatsappLine] = useState("")
	const [totalAgents, setTotalAgents] = useState(0)

	useEffect(() => {
		if (seller) {
			setName(seller.name)
			setWhatsappLine(seller.whatsappLine || "")
			setTotalAgents(seller.totalAgents)
		} else {
			setName("")
			setWhatsappLine("")
			setTotalAgents(0)
		}
	}, [seller, open])

	function handleSubmit(e: React.FormEvent) {
		e.preventDefault()
		onSave({
			name,
			whatsappLine: whatsappLine || undefined,
			totalAgents,
			activeSince: seller?.activeSince || new Date().toISOString(),
		})
		onOpenChange(false)
	}

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent className="border-border bg-card sm:max-w-md">
				<DialogHeader>
					<DialogTitle className="text-card-foreground">
						{seller ? "Edit Seller" : "Add New Seller"}
					</DialogTitle>
					<DialogDescription>
						{seller
							? "Update the seller details below."
							: "Fill in the details to onboard a new seller."}
					</DialogDescription>
				</DialogHeader>
				<form onSubmit={handleSubmit} className="flex flex-col gap-4">
					<div className="flex flex-col gap-2">
						<Label htmlFor="seller-name">Seller Name</Label>
						<Input
							id="seller-name"
							value={name}
							onChange={(e) => setName(e.target.value)}
							placeholder="e.g. TechStore MX"
							required
						/>
					</div>
					<div className="flex flex-col gap-2">
						<Label htmlFor="whatsapp-line">WhatsApp Line</Label>
						<Input
							id="whatsapp-line"
							value={whatsappLine}
							onChange={(e) => setWhatsappLine(e.target.value)}
							placeholder="e.g. +52 55 1000 2000"
						/>
						<p className="text-xs text-muted-foreground">
							Optional. Used for customer communication.
						</p>
					</div>
					<div className="flex flex-col gap-2">
						<Label htmlFor="total-agents">Total Agents</Label>
						<Input
							id="total-agents"
							type="number"
							min={0}
							value={totalAgents}
							onChange={(e) => setTotalAgents(Number(e.target.value))}
						/>
					</div>
					<DialogFooter className="gap-2">
						<Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
							Cancel
						</Button>
						<Button type="submit" disabled={!name.trim()}>
							{seller ? "Save Changes" : "Add Seller"}
						</Button>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	)
}
