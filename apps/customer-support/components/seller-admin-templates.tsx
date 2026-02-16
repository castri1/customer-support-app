"use client"

import TemplateFormDialog from "@/components/template-form-dialog"
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table"
import { useAuth } from "@/lib/auth-context"
import {
	createMessageTemplate,
	deleteMessageTemplate,
	getMessageTemplates,
	updateMessageTemplate,
} from "@/lib/api"
import type { MessageTemplate } from "@/lib/types"
import { cn } from "@/lib/utils"
import {
	FileText,
	Layers,
	MoreHorizontal,
	Pencil,
	Plus,
	RefreshCcw,
	Search,
	Trash2,
	Variable,
} from "lucide-react"
import { useCallback, useEffect, useMemo, useState } from "react"
import { toast } from "sonner"

export default function SellerAdminTemplates() {
	const { agent } = useAuth()
	const sellerId = agent?.sellerId

	const [templates, setTemplates] = useState<MessageTemplate[]>([])
	const [search, setSearch] = useState("")
	const [isLoading, setIsLoading] = useState(true)
	const [formOpen, setFormOpen] = useState(false)
	const [editingTemplate, setEditingTemplate] = useState<MessageTemplate | null>(null)
	const [deleteTarget, setDeleteTarget] = useState<MessageTemplate | null>(null)

	const loadData = useCallback(async () => {
		if (!sellerId) return
		setIsLoading(true)
		try {
			const data = await getMessageTemplates(sellerId)
			setTemplates(data)
		} finally {
			setIsLoading(false)
		}
	}, [sellerId])

	useEffect(() => {
		loadData()
	}, [loadData])

	const existingCategories = useMemo(() => {
		const cats = new Set(templates.map((t) => t.category))
		return Array.from(cats).sort()
	}, [templates])

	const filteredTemplates = templates.filter(
		(t) =>
			t.name.toLowerCase().includes(search.toLowerCase()) ||
			t.category.toLowerCase().includes(search.toLowerCase()) ||
			t.body.toLowerCase().includes(search.toLowerCase()),
	)

	const handleSave = async (data: Omit<MessageTemplate, "id">) => {
		try {
			if (editingTemplate) {
				await updateMessageTemplate(editingTemplate.id, data)
				toast.success("Template updated successfully")
			} else {
				await createMessageTemplate(data)
				toast.success("Template created successfully")
			}
			await loadData()
			setEditingTemplate(null)
		} catch {
			toast.error("Failed to save template")
		}
	}

	const handleEdit = (template: MessageTemplate) => {
		setEditingTemplate(template)
		setFormOpen(true)
	}

	const handleAdd = () => {
		setEditingTemplate(null)
		setFormOpen(true)
	}

	const handleDelete = async () => {
		if (!deleteTarget) return
		try {
			await deleteMessageTemplate(deleteTarget.id)
			toast.success("Template deleted successfully")
			await loadData()
		} catch {
			toast.error("Failed to delete template")
		} finally {
			setDeleteTarget(null)
		}
	}

	const totalTemplates = templates.length
	const totalCategories = existingCategories.length
	const totalVariables = templates.reduce((sum, t) => sum + t.variables.length, 0)

	if (!sellerId) {
		return (
			<div className="flex h-full items-center justify-center p-6">
				<Card className="border-border bg-card">
					<CardContent className="p-6 text-center">
						<p className="text-sm text-muted-foreground">
							No seller account is associated with this user.
						</p>
					</CardContent>
				</Card>
			</div>
		)
	}

	return (
		<div className="flex h-full flex-col">
			<ScrollArea className="flex-1">
				<div className="flex flex-col gap-6 p-6">
					{/* Header */}
					<div className="flex items-end justify-between">
						<div>
							<h1 className="text-xl font-semibold text-foreground">Message Templates</h1>
							<p className="text-sm text-muted-foreground">
								Configure templates that agents use when conversations expire
							</p>
						</div>
						<div className="flex items-center gap-2">
							<Button
								variant="outline"
								size="sm"
								className="gap-2"
								onClick={loadData}
								disabled={isLoading}
							>
								<RefreshCcw className={cn("h-3.5 w-3.5", isLoading && "animate-spin")} />
								Refresh
							</Button>
							<Button onClick={handleAdd} size="sm" className="gap-1.5">
								<Plus className="h-4 w-4" />
								Add Template
							</Button>
						</div>
					</div>

					{/* Stat Cards */}
					<div className="grid grid-cols-3 gap-4">
						<Card className="border-border bg-card">
							<CardContent className="flex items-center gap-3 p-4">
								<div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
									<FileText className="h-5 w-5 text-primary" />
								</div>
								<div>
									<p className="text-2xl font-bold text-card-foreground">{totalTemplates}</p>
									<p className="text-xs text-muted-foreground">Total Templates</p>
								</div>
							</CardContent>
						</Card>
						<Card className="border-border bg-card">
							<CardContent className="flex items-center gap-3 p-4">
								<div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[hsl(var(--warning))]/10">
									<Layers className="h-5 w-5 text-[hsl(var(--warning))]" />
								</div>
								<div>
									<p className="text-2xl font-bold text-card-foreground">{totalCategories}</p>
									<p className="text-xs text-muted-foreground">Categories</p>
								</div>
							</CardContent>
						</Card>
						<Card className="border-border bg-card">
							<CardContent className="flex items-center gap-3 p-4">
								<div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[hsl(var(--success))]/10">
									<Variable className="h-5 w-5 text-[hsl(var(--success))]" />
								</div>
								<div>
									<p className="text-2xl font-bold text-card-foreground">{totalVariables}</p>
									<p className="text-xs text-muted-foreground">Total Variables</p>
								</div>
							</CardContent>
						</Card>
					</div>

					{/* Search */}
					<div className="flex items-center gap-3">
						<div className="relative flex-1">
							<Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
							<Input
								placeholder="Search templates by name, category, or content..."
								value={search}
								onChange={(e) => setSearch(e.target.value)}
								className="pl-9"
							/>
						</div>
					</div>

					{/* Table */}
					<Card className="border-border bg-card">
						<Table>
							<TableHeader>
								<TableRow className="border-border hover:bg-transparent">
									<TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
										Template
									</TableHead>
									<TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
										Category
									</TableHead>
									<TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
										Variables
									</TableHead>
									<TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
										Body Preview
									</TableHead>
									<TableHead className="w-10" />
								</TableRow>
							</TableHeader>
							<TableBody>
								{filteredTemplates.length === 0 ? (
									<TableRow>
										<TableCell
											colSpan={5}
											className="py-12 text-center text-sm text-muted-foreground"
										>
											{search
												? "No templates match your search"
												: "No templates yet. Create your first template to get started."}
										</TableCell>
									</TableRow>
								) : (
									filteredTemplates.map((template) => (
										<TableRow key={template.id} className="border-border">
											<TableCell>
												<div className="flex items-center gap-3">
													<div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10">
														<FileText className="h-4 w-4 text-primary" />
													</div>
													<p className="text-sm font-medium text-card-foreground">
														{template.name}
													</p>
												</div>
											</TableCell>
											<TableCell>
												<Badge variant="secondary" className="text-[10px]">
													{template.category}
												</Badge>
											</TableCell>
											<TableCell>
												<div className="flex flex-wrap gap-1">
													{template.variables.length === 0 ? (
														<span className="text-xs text-muted-foreground">None</span>
													) : (
														template.variables.map((v) => (
															<Badge
																key={v.key}
																variant="outline"
																className="text-[10px] font-mono"
															>
																{v.key}
															</Badge>
														))
													)}
												</div>
											</TableCell>
											<TableCell>
												<p className="max-w-[260px] truncate text-xs text-muted-foreground">
													{template.body}
												</p>
											</TableCell>
											<TableCell>
												<DropdownMenu>
													<DropdownMenuTrigger asChild>
														<Button
															variant="ghost"
															size="icon"
															className="h-8 w-8 text-muted-foreground hover:text-foreground"
														>
															<MoreHorizontal className="h-4 w-4" />
															<span className="sr-only">Actions</span>
														</Button>
													</DropdownMenuTrigger>
													<DropdownMenuContent align="end" className="w-48">
														<DropdownMenuItem onClick={() => handleEdit(template)}>
															<Pencil className="mr-2 h-4 w-4" />
															Edit Template
														</DropdownMenuItem>
														<DropdownMenuSeparator />
														<DropdownMenuItem
															className="text-destructive focus:text-destructive"
															onClick={() => setDeleteTarget(template)}
														>
															<Trash2 className="mr-2 h-4 w-4" />
															Delete Template
														</DropdownMenuItem>
													</DropdownMenuContent>
												</DropdownMenu>
											</TableCell>
										</TableRow>
									))
								)}
							</TableBody>
						</Table>
					</Card>
				</div>
			</ScrollArea>

			{/* Form Dialog */}
			<TemplateFormDialog
				open={formOpen}
				onOpenChange={setFormOpen}
				template={editingTemplate}
				existingCategories={existingCategories}
				sellerId={sellerId}
				onSave={handleSave}
			/>

			{/* Delete Confirmation */}
			<AlertDialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
				<AlertDialogContent className="border-border bg-card">
					<AlertDialogHeader>
						<AlertDialogTitle className="text-card-foreground">Delete Template</AlertDialogTitle>
						<AlertDialogDescription>
							Are you sure you want to delete <strong>{deleteTarget?.name}</strong>? This action
							cannot be undone. Agents will no longer be able to use this template.
						</AlertDialogDescription>
					</AlertDialogHeader>
					<AlertDialogFooter>
						<AlertDialogCancel>Cancel</AlertDialogCancel>
						<AlertDialogAction
							className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
							onClick={handleDelete}
						>
							Delete
						</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>
		</div>
	)
}
