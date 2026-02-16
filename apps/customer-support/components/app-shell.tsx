"use client"

import AppSidebar from "@/components/app-sidebar"
import LoginScreen from "@/components/login-screen"
import Navbar from "@/components/navbar"
import { useAuth } from "@/lib/auth-context"
import { useState } from "react"
import type { ReactNode } from "react"

export default function AppShell({ children }: { children: ReactNode }) {
	const { isAuthenticated } = useAuth()
	const [sidebarCollapsed, setSidebarCollapsed] = useState(true)

	if (!isAuthenticated) {
		return <LoginScreen />
	}

	return (
		<div className="flex h-screen overflow-hidden">
			<AppSidebar
				collapsed={sidebarCollapsed}
				onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
			/>
			<div className="flex flex-1 flex-col overflow-hidden">
				<Navbar />
				<main className="flex-1 overflow-auto">{children}</main>
			</div>
		</div>
	)
}
