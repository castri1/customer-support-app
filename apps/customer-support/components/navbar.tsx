"use client"

import { ThemeToggle } from "@/components/theme-toggle"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { useAuth } from "@/lib/auth-context"
import { cn } from "@/lib/utils"
import { CircleDot, LogOut } from "lucide-react"

const roleLabels: Record<string, string> = {
	fulfillment_agent: "Fulfillment Agent",
	seller_agent: "Seller Agent",
	seller_admin: "Seller Admin",
	fulfillment_admin: "Admin",
}

export default function Navbar() {
	const { agent, logout } = useAuth()

	if (!agent) return null

	return (
		<div className="flex h-14 shrink-0 items-center justify-end border-b bg-card px-4">
			<div className="flex items-center gap-2">
				<ThemeToggle />

				<Separator orientation="vertical" className="mx-1 h-6" />

				<div className="flex items-center gap-3">
					<div className="relative">
						<div className="flex h-8 w-8 items-center justify-center rounded-full bg-muted text-xs font-medium text-foreground">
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
					<div className="hidden min-w-0 sm:block">
						<p className="truncate text-sm font-medium text-foreground">{agent.name}</p>
						<p className="text-xs text-muted-foreground">{roleLabels[agent.role]}</p>
					</div>
					<Button
						variant="ghost"
						size="icon"
						className="h-8 w-8 shrink-0 text-muted-foreground hover:text-foreground"
						onClick={logout}
					>
						<LogOut className="h-4 w-4" />
						<span className="sr-only">Logout</span>
					</Button>
				</div>
			</div>
		</div>
	)
}
