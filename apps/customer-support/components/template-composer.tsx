"use client"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
	Select,
	SelectContent,
	SelectGroup,
	SelectItem,
	SelectLabel,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select"
import { getMessageTemplates } from "@/lib/api"
import type { MessageTemplate } from "@/lib/types"
import { cn } from "@/lib/utils"
import { AlertCircle, ArrowLeft, FileText, Send } from "lucide-react"
import { useEffect, useMemo, useState } from "react"

interface TemplateComposerProps {
	onSend: (content: string) => Promise<void>
	isSending: boolean
	sellerId?: string
}

export default function TemplateComposer({ onSend, isSending, sellerId }: TemplateComposerProps) {
	const [templates, setTemplates] = useState<MessageTemplate[]>([])
	const [selectedTemplateId, setSelectedTemplateId] = useState<string | null>(null)
	const [variableValues, setVariableValues] = useState<Record<string, string>>({})

	useEffect(() => {
		getMessageTemplates(sellerId).then(setTemplates)
	}, [sellerId])

	const selectedTemplate = useMemo(
		() => templates.find((t) => t.id === selectedTemplateId) ?? null,
		[templates, selectedTemplateId],
	)

	// Group templates by category for the dropdown
	const templatesByCategory = useMemo(() => {
		const grouped: Record<string, MessageTemplate[]> = {}
		for (const t of templates) {
			if (!grouped[t.category]) grouped[t.category] = []
			grouped[t.category].push(t)
		}
		return grouped
	}, [templates])

	// Resolve the template body by substituting filled variables
	const resolvedBody = useMemo(() => {
		if (!selectedTemplate) return ""
		let body = selectedTemplate.body
		for (const v of selectedTemplate.variables) {
			const value = variableValues[v.key]
			if (value?.trim()) {
				body = body.replaceAll(`{{${v.key}}}`, value.trim())
			}
		}
		return body
	}, [selectedTemplate, variableValues])

	const allVariablesFilled = useMemo(() => {
		if (!selectedTemplate) return false
		return selectedTemplate.variables.every((v) => variableValues[v.key]?.trim())
	}, [selectedTemplate, variableValues])

	const handleSelectTemplate = (templateId: string) => {
		setSelectedTemplateId(templateId)
		setVariableValues({})
	}

	const handleBack = () => {
		setSelectedTemplateId(null)
		setVariableValues({})
	}

	const handleSend = async () => {
		if (!allVariablesFilled || !selectedTemplate) return
		// Build final message with all placeholders resolved
		let finalBody = selectedTemplate.body
		for (const v of selectedTemplate.variables) {
			finalBody = finalBody.replaceAll(`{{${v.key}}}`, variableValues[v.key].trim())
		}
		await onSend(finalBody)
		handleBack()
	}

	// ── State 1: Template selection ────────────────────────────────────────────
	if (!selectedTemplate) {
		return (
			<div className="flex flex-col gap-3">
				<div className="flex items-center gap-2 text-xs text-muted-foreground">
					<AlertCircle className="h-3.5 w-3.5 shrink-0" />
					<span>This conversation has expired. Select a template to message the buyer.</span>
				</div>
				<Select onValueChange={handleSelectTemplate}>
					<SelectTrigger className="w-full bg-background">
						<SelectValue placeholder="Choose a message template..." />
					</SelectTrigger>
					<SelectContent>
						{Object.entries(templatesByCategory).map(([category, categoryTemplates]) => (
							<SelectGroup key={category}>
								<SelectLabel>{category}</SelectLabel>
								{categoryTemplates.map((t) => (
									<SelectItem key={t.id} value={t.id}>
										<div className="flex items-center gap-2">
											<FileText className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
											<span>{t.name}</span>
										</div>
									</SelectItem>
								))}
							</SelectGroup>
						))}
					</SelectContent>
				</Select>
			</div>
		)
	}

	// ── State 2: Variable form + live preview ─────────────────────────────────
	return (
		<div className="flex flex-col gap-3">
			{/* Header row */}
			<div className="flex items-center justify-between">
				<button
					type="button"
					onClick={handleBack}
					className="flex items-center gap-1 text-xs text-muted-foreground transition-colors hover:text-foreground"
				>
					<ArrowLeft className="h-3 w-3" />
					Change template
				</button>
				<span className="text-xs font-medium text-foreground">{selectedTemplate.name}</span>
			</div>

			{/* Body: form on the left, preview on the right */}
			<div className="flex gap-3">
				{/* Variable form */}
				<div className="flex w-1/2 flex-col gap-2.5">
					{selectedTemplate.variables.map((variable) => (
						<div key={variable.key} className="flex flex-col gap-1">
							<Label htmlFor={`var-${variable.key}`} className="text-xs text-muted-foreground">
								{variable.label}
							</Label>
							<Input
								id={`var-${variable.key}`}
								placeholder={variable.placeholder}
								value={variableValues[variable.key] ?? ""}
								onChange={(e) =>
									setVariableValues((prev) => ({
										...prev,
										[variable.key]: e.target.value,
									}))
								}
								className="h-8 text-sm"
							/>
						</div>
					))}
				</div>

				{/* Live preview */}
				<div className="flex w-1/2 flex-col gap-1">
					<span className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
						Preview
					</span>
					<ScrollArea className="max-h-[140px] rounded-lg border border-border bg-muted/30 p-3">
						<p className="text-sm leading-relaxed text-foreground">
							{renderPreview(resolvedBody, selectedTemplate)}
						</p>
					</ScrollArea>
				</div>
			</div>

			{/* Send */}
			<div className="flex justify-end">
				<Button
					size="sm"
					disabled={!allVariablesFilled || isSending}
					onClick={handleSend}
					className="h-8"
				>
					<Send className="mr-1.5 h-3.5 w-3.5" />
					Send Template
				</Button>
			</div>
		</div>
	)
}

/**
 * Renders the preview body, highlighting unresolved {{placeholders}} with a
 * distinct style so the agent can see what's still missing.
 */
function renderPreview(resolvedBody: string, template: MessageTemplate) {
	// Split the resolved body by any remaining {{...}} placeholders
	const parts = resolvedBody.split(/(\{\{[a-z_]+\}\})/)

	return parts.map((part, i) => {
		const placeholderMatch = part.match(/^\{\{([a-z_]+)\}\}$/)
		if (placeholderMatch) {
			const variable = template.variables.find((v) => v.key === placeholderMatch[1])
			return (
				<span
					key={`placeholder-${i}`}
					className={cn(
						"inline-block rounded bg-primary/10 px-1 py-0.5 text-xs font-medium text-primary",
					)}
				>
					{variable?.label ?? placeholderMatch[1]}
				</span>
			)
		}
		return <span key={`text-${i}`}>{part}</span>
	})
}
