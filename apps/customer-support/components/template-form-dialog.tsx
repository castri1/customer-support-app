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
import { ScrollArea } from "@/components/ui/scroll-area"
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import type { MessageTemplate, TemplateVariable } from "@/lib/types"
import { cn } from "@/lib/utils"
import { useEffect, useMemo, useState } from "react"

interface TemplateFormDialogProps {
	open: boolean
	onOpenChange: (open: boolean) => void
	template: MessageTemplate | null
	existingCategories: string[]
	onSave: (data: Omit<MessageTemplate, "id">) => void
	sellerId: string
}

/** Extract {{variable_key}} patterns from a body string. */
function extractVariableKeys(body: string): string[] {
	const matches = body.match(/\{\{([a-z_][a-z0-9_]*)\}\}/gi)
	if (!matches) return []
	// Deduplicate and normalise to lowercase
	const seen = new Set<string>()
	const keys: string[] = []
	for (const m of matches) {
		const key = m.replace(/[{}]/g, "").toLowerCase()
		if (!seen.has(key)) {
			seen.add(key)
			keys.push(key)
		}
	}
	return keys
}

/** Turn a snake_case key into a human-readable label. */
function keyToLabel(key: string): string {
	return key
		.split("_")
		.map((w) => w.charAt(0).toUpperCase() + w.slice(1))
		.join(" ")
}

export default function TemplateFormDialog({
	open,
	onOpenChange,
	template,
	existingCategories,
	onSave,
	sellerId,
}: TemplateFormDialogProps) {
	const isEditing = !!template

	const [name, setName] = useState("")
	const [category, setCategory] = useState("")
	const [customCategory, setCustomCategory] = useState("")
	const [body, setBody] = useState("")
	const [variableMeta, setVariableMeta] = useState<
		Record<string, { label: string; placeholder: string }>
	>({})
	const [isSubmitting, setIsSubmitting] = useState(false)

	// Reset form when dialog opens / template changes
	useEffect(() => {
		if (open) {
			if (template) {
				setName(template.name)
				setCategory(template.category)
				setCustomCategory("")
				setBody(template.body)
				const meta: Record<string, { label: string; placeholder: string }> = {}
				for (const v of template.variables) {
					meta[v.key] = { label: v.label, placeholder: v.placeholder ?? "" }
				}
				setVariableMeta(meta)
			} else {
				setName("")
				setCategory("")
				setCustomCategory("")
				setBody("")
				setVariableMeta({})
			}
		}
	}, [open, template])

	// Auto-extract variable keys from body
	const detectedKeys = useMemo(() => extractVariableKeys(body), [body])

	// Merge detected keys with existing metadata (preserve user edits)
	useEffect(() => {
		setVariableMeta((prev) => {
			const next: Record<string, { label: string; placeholder: string }> = {}
			for (const key of detectedKeys) {
				next[key] = prev[key] ?? { label: keyToLabel(key), placeholder: "" }
			}
			return next
		})
	}, [detectedKeys])

	const resolvedCategory = category === "__custom__" ? customCategory : category

	// Build preview body with placeholder pills for unresolved variables
	const previewParts = useMemo(() => {
		const parts = body.split(/(\{\{[a-z_][a-z0-9_]*\}\})/gi)
		return parts.map((part, i) => {
			const match = part.match(/^\{\{([a-z_][a-z0-9_]*)\}\}$/i)
			if (match) {
				const key = match[1].toLowerCase()
				const label = variableMeta[key]?.label || keyToLabel(key)
				return { type: "variable" as const, key, label, index: i }
			}
			return { type: "text" as const, text: part, index: i }
		})
	}, [body, variableMeta])

	const isValid = name.trim() && resolvedCategory.trim() && body.trim()

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault()
		if (!isValid) return

		setIsSubmitting(true)
		try {
			const variables: TemplateVariable[] = detectedKeys.map((key) => ({
				key,
				label: variableMeta[key]?.label || keyToLabel(key),
				placeholder: variableMeta[key]?.placeholder || undefined,
			}))

			await onSave({
				sellerId,
				name: name.trim(),
				category: resolvedCategory.trim(),
				body: body.trim(),
				variables,
			})
			onOpenChange(false)
		} finally {
			setIsSubmitting(false)
		}
	}

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent className="sm:max-w-[750px]">
				<DialogHeader>
					<DialogTitle>{isEditing ? "Edit Template" : "Add New Template"}</DialogTitle>
					<DialogDescription>
						{isEditing
							? "Update the message template. Use {{variable_name}} for placeholders."
							: "Create a new message template. Use {{variable_name}} to add placeholders that agents will fill in before sending."}
					</DialogDescription>
				</DialogHeader>

				<form onSubmit={handleSubmit} className="space-y-4 pt-2">
					{/* Name + Category row */}
					<div className="grid grid-cols-2 gap-4">
						<div className="space-y-2">
							<Label htmlFor="template-name">Template Name</Label>
							<Input
								id="template-name"
								placeholder="e.g. Re-engagement Greeting"
								value={name}
								onChange={(e) => setName(e.target.value)}
								required
							/>
						</div>

						<div className="space-y-2">
							<Label htmlFor="template-category">Category</Label>
							<Select value={category} onValueChange={setCategory}>
								<SelectTrigger>
									<SelectValue placeholder="Select a category" />
								</SelectTrigger>
								<SelectContent>
									{existingCategories.map((cat) => (
										<SelectItem key={cat} value={cat}>
											{cat}
										</SelectItem>
									))}
									<SelectItem value="__custom__">+ New category</SelectItem>
								</SelectContent>
							</Select>
							{category === "__custom__" && (
								<Input
									placeholder="Enter new category name"
									value={customCategory}
									onChange={(e) => setCustomCategory(e.target.value)}
									className="mt-1"
								/>
							)}
						</div>
					</div>

					{/* Body + Preview */}
					<div className="grid grid-cols-2 gap-4">
						<div className="space-y-2">
							<Label htmlFor="template-body">Message Body</Label>
							<Textarea
								id="template-body"
								placeholder={"Hello {{buyer_name}}, we wanted to follow up..."}
								value={body}
								onChange={(e) => setBody(e.target.value)}
								className="min-h-[140px] resize-none text-sm"
								required
							/>
							<p className="text-[11px] text-muted-foreground">
								Use {"{{variable_name}}"} to insert placeholders.
							</p>
						</div>

						<div className="space-y-2">
							<Label>Preview</Label>
							<ScrollArea className="max-h-[170px] min-h-[140px] rounded-lg border border-border bg-muted/30 p-3">
								{body.trim() ? (
									<p className="text-sm leading-relaxed text-foreground">
										{previewParts.map((part) => {
											if (part.type === "variable") {
												return (
													<span
														key={`var-${part.index}`}
														className={cn(
															"inline-block rounded bg-primary/10 px-1 py-0.5 text-xs font-medium text-primary",
														)}
													>
														{part.label}
													</span>
												)
											}
											return <span key={`txt-${part.index}`}>{part.text}</span>
										})}
									</p>
								) : (
									<p className="text-sm text-muted-foreground">Start typing to see a preview...</p>
								)}
							</ScrollArea>
						</div>
					</div>

					{/* Detected Variables */}
					{detectedKeys.length > 0 && (
						<div className="space-y-3">
							<Label>Variables ({detectedKeys.length})</Label>
							<div className="grid grid-cols-2 gap-3">
								{detectedKeys.map((key) => (
									<div
										key={key}
										className="flex flex-col gap-1.5 rounded-lg border border-border bg-muted/20 p-3"
									>
										<span className="text-xs font-mono text-muted-foreground">{`{{${key}}}`}</span>
										<div className="space-y-1">
											<Input
												placeholder="Display label"
												value={variableMeta[key]?.label ?? ""}
												onChange={(e) =>
													setVariableMeta((prev) => ({
														...prev,
														[key]: {
															...prev[key],
															label: e.target.value,
														},
													}))
												}
												className="h-7 text-xs"
											/>
											<Input
												placeholder="Placeholder hint (optional)"
												value={variableMeta[key]?.placeholder ?? ""}
												onChange={(e) =>
													setVariableMeta((prev) => ({
														...prev,
														[key]: {
															...prev[key],
															placeholder: e.target.value,
														},
													}))
												}
												className="h-7 text-xs"
											/>
										</div>
									</div>
								))}
							</div>
						</div>
					)}

					{/* Actions */}
					<div className="flex justify-end gap-2 pt-2">
						<Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
							Cancel
						</Button>
						<Button type="submit" disabled={!isValid || isSubmitting}>
							{isEditing ? "Save Changes" : "Create Template"}
						</Button>
					</div>
				</form>
			</DialogContent>
		</Dialog>
	)
}
