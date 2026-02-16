"use client"

import { useAuth } from "@/lib/auth-context"
import { getSellerById } from "@/lib/api"
import type { SellerBranding } from "@/lib/types"
import { type ReactNode, createContext, useContext, useEffect, useState } from "react"

interface BrandingContextValue {
	branding: SellerBranding | null
	sellerName: string | null
}

const BrandingContext = createContext<BrandingContextValue>({
	branding: null,
	sellerName: null,
})

export function useBranding() {
	return useContext(BrandingContext)
}

/**
 * Parse an HSL string like "221 83% 53%" into { h, s, l } numbers.
 */
function parseHsl(hsl: string): { h: number; s: number; l: number } {
	const parts = hsl.match(/[\d.]+/g)
	if (!parts || parts.length < 3) return { h: 0, s: 0, l: 0 }
	return { h: Number(parts[0]), s: Number(parts[1]), l: Number(parts[2]) }
}

function hslString(h: number, s: number, l: number): string {
	return `${Math.round(h)} ${Math.round(s)}% ${Math.round(l)}%`
}

/**
 * Derive a full set of CSS variable overrides from the three seller colors.
 */
function buildOverrides(branding: SellerBranding): Record<string, string> {
	const primary = parseHsl(branding.primaryColor)
	const secondary = parseHsl(branding.secondaryColor)
	const sidebar = parseHsl(branding.sidebarColor)

	return {
		// Primary
		"--primary": branding.primaryColor,
		"--primary-foreground": hslString(primary.h, Math.min(primary.s, 30), 98),
		"--ring": branding.primaryColor,

		// Secondary
		"--secondary": branding.secondaryColor,
		"--secondary-foreground": hslString(secondary.h, Math.max(secondary.s, 30), 15),

		// Accent (matches secondary)
		"--accent": branding.secondaryColor,
		"--accent-foreground": hslString(secondary.h, Math.max(secondary.s, 30), 15),

		// Sidebar
		"--sidebar-background": branding.sidebarColor,
		"--sidebar-foreground": hslString(sidebar.h, Math.min(sidebar.s, 25), 70),
		"--sidebar-primary": branding.primaryColor,
		"--sidebar-primary-foreground": hslString(primary.h, Math.min(primary.s, 30), 98),
		"--sidebar-accent": hslString(sidebar.h, sidebar.s, Math.min(sidebar.l + 8, 25)),
		"--sidebar-accent-foreground": hslString(sidebar.h, Math.min(sidebar.s, 20), 90),
		"--sidebar-border": hslString(sidebar.h, sidebar.s, Math.min(sidebar.l + 10, 25)),
		"--sidebar-ring": branding.primaryColor,
	}
}

export function BrandingProvider({ children }: { children: ReactNode }) {
	const { agent } = useAuth()
	const [branding, setBranding] = useState<SellerBranding | null>(null)
	const [sellerName, setSellerName] = useState<string | null>(null)

	useEffect(() => {
		if (!agent?.sellerId) {
			setBranding(null)
			setSellerName(null)
			// Clear any overrides
			const root = document.documentElement
			root.removeAttribute("data-seller-branded")
			const overrideKeys = [
				"--primary",
				"--primary-foreground",
				"--ring",
				"--secondary",
				"--secondary-foreground",
				"--accent",
				"--accent-foreground",
				"--sidebar-background",
				"--sidebar-foreground",
				"--sidebar-primary",
				"--sidebar-primary-foreground",
				"--sidebar-accent",
				"--sidebar-accent-foreground",
				"--sidebar-border",
				"--sidebar-ring",
			]
			for (const key of overrideKeys) {
				root.style.removeProperty(key)
			}
			return
		}

		getSellerById(agent.sellerId).then((seller) => {
			if (seller?.branding) {
				setBranding(seller.branding)
				setSellerName(seller.name)
				const overrides = buildOverrides(seller.branding)
				const root = document.documentElement
				root.setAttribute("data-seller-branded", "true")
				for (const [key, value] of Object.entries(overrides)) {
					root.style.setProperty(key, value)
				}
			} else {
				setBranding(null)
				setSellerName(seller?.name ?? null)
			}
		})
	}, [agent?.sellerId])

	return (
		<BrandingContext.Provider value={{ branding, sellerName }}>{children}</BrandingContext.Provider>
	)
}
