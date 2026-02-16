"use client"

import { useBranding } from "@/components/branding-provider"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { useAuth } from "@/lib/auth-context"
import { cn } from "@/lib/utils"
import {
	BarChart3,
	ChevronsLeft,
	ChevronsRight,
	FileText,
	Headset,
	Inbox,
	LayoutDashboard,
	Settings,
	Users,
} from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { usePathname } from "next/navigation"

interface AppSidebarProps {
	collapsed: boolean
	onToggleCollapse: () => void
}

export default function AppSidebar({ collapsed, onToggleCollapse }: AppSidebarProps) {
	const { agent } = useAuth()
	const { branding, sellerName } = useBranding()
	const pathname = usePathname()

	if (!agent) return null

	const isAdmin = agent.role === "fulfillment_admin"
	const isSellerAdmin = agent.role === "seller_admin"
	const displayName = sellerName ?? "SupportDesk"

	const navItems = [
		{ href: "/", label: "Inbox", icon: Inbox },
		...(isSellerAdmin
			? [
					{ href: "/seller-admin", label: "Dashboard", icon: LayoutDashboard },
					{ href: "/seller-admin/agents", label: "Agents", icon: Users },
					{ href: "/seller-admin/templates", label: "Templates", icon: FileText },
					{ href: "/seller-admin/settings", label: "Settings", icon: Settings },
				]
			: []),
		...(isAdmin
			? [
					{ href: "/admin", label: "Dashboard", icon: BarChart3 },
					{ href: "/admin/sellers", label: "Sellers", icon: Users },
				]
			: []),
	]

	return (
		<aside
			className={cn(
				"flex h-screen shrink-0 flex-col bg-sidebar transition-all duration-200",
				collapsed ? "w-14" : "w-60",
			)}
		>
			{/* Logo */}
			<div
				className={cn(
					"flex items-center py-5",
					collapsed ? "justify-center px-2" : "justify-between px-4",
				)}
			>
				{collapsed ? (
					<TooltipProvider delayDuration={0}>
						<Tooltip>
							<TooltipTrigger asChild>
								<Button
									variant="ghost"
									size="icon"
									className="h-8 w-8 shrink-0 text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
									onClick={onToggleCollapse}
								>
									<ChevronsRight className="h-4 w-4" />
									<span className="sr-only">Expand sidebar</span>
								</Button>
							</TooltipTrigger>
							<TooltipContent side="right">Expand sidebar</TooltipContent>
						</Tooltip>
					</TooltipProvider>
				) : (
					<>
						<div className="flex items-center gap-2">
							{branding?.logoUrl ? (
								<Image
									src={branding.logoUrl}
									alt={displayName}
									width={32}
									height={32}
									className="h-8 w-8 shrink-0 rounded-lg object-contain"
								/>
							) : (
								<div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary">
									<Headset className="h-4 w-4 text-primary-foreground" />
								</div>
							)}
							<span className="text-sm font-semibold text-sidebar-accent-foreground">
								{displayName}
							</span>
						</div>
						<Button
							variant="ghost"
							size="icon"
							className="h-7 w-7 shrink-0 text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
							onClick={onToggleCollapse}
						>
							<ChevronsLeft className="h-4 w-4" />
							<span className="sr-only">Collapse sidebar</span>
						</Button>
					</>
				)}
			</div>

			<Separator className="bg-sidebar-border" />

			{/* Navigation */}
			<nav className={cn("flex flex-1 flex-col gap-1 py-4", collapsed ? "px-1.5" : "px-3")}>
				<TooltipProvider delayDuration={0}>
					{navItems.map((item) => {
						const Icon = item.icon
						const isActive = pathname === item.href
						const linkContent = (
							<div
								className={cn(
									"flex items-center rounded-md py-2 text-sm transition-colors",
									collapsed ? "justify-center px-2" : "gap-3 px-3",
									isActive
										? "bg-sidebar-accent text-sidebar-accent-foreground"
										: "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
								)}
							>
								<Icon className="h-4 w-4 shrink-0" />
								{!collapsed && item.label}
							</div>
						)

						return collapsed ? (
							<Tooltip key={item.href}>
								<TooltipTrigger asChild>
									<Link href={item.href}>{linkContent}</Link>
								</TooltipTrigger>
								<TooltipContent side="right">{item.label}</TooltipContent>
							</Tooltip>
						) : (
							<Link key={item.href} href={item.href}>
								{linkContent}
							</Link>
						)
					})}
				</TooltipProvider>
			</nav>
		</aside>
	)
}
