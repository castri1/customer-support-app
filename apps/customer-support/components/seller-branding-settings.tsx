"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useAuth } from "@/lib/auth-context"
import { getSellerById, updateSeller } from "@/lib/api"
import type { Seller, SellerBranding } from "@/lib/types"
import { Headset, Palette, RotateCcw, Save, Upload } from "lucide-react"
import Image from "next/image"
import { useCallback, useEffect, useRef, useState } from "react"
import { toast } from "sonner"

/**
 * Convert a hex color like "#2ab5a0" to an HSL string like "173 80% 40%".
 */
function hexToHsl(hex: string): string {
	const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
	if (!result) return "0 0% 50%"

	const r = Number.parseInt(result[1], 16) / 255
	const g = Number.parseInt(result[2], 16) / 255
	const b = Number.parseInt(result[3], 16) / 255

	const max = Math.max(r, g, b)
	const min = Math.min(r, g, b)
	let h = 0
	let s = 0
	const l = (max + min) / 2

	if (max !== min) {
		const d = max - min
		s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
		switch (max) {
			case r:
				h = ((g - b) / d + (g < b ? 6 : 0)) / 6
				break
			case g:
				h = ((b - r) / d + 2) / 6
				break
			case b:
				h = ((r - g) / d + 4) / 6
				break
		}
	}

	return `${Math.round(h * 360)} ${Math.round(s * 100)}% ${Math.round(l * 100)}%`
}

/**
 * Convert an HSL string like "173 80% 40%" to hex like "#14b89e".
 */
function hslToHex(hsl: string): string {
	const parts = hsl.match(/[\d.]+/g)
	if (!parts || parts.length < 3) return "#808080"

	const h = Number(parts[0]) / 360
	const s = Number(parts[1]) / 100
	const l = Number(parts[2]) / 100

	let r: number, g: number, b: number

	if (s === 0) {
		r = g = b = l
	} else {
		const hue2rgb = (p: number, q: number, t: number) => {
			if (t < 0) t += 1
			if (t > 1) t -= 1
			if (t < 1 / 6) return p + (q - p) * 6 * t
			if (t < 1 / 2) return q
			if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6
			return p
		}
		const q = l < 0.5 ? l * (1 + s) : l + s - l * s
		const p = 2 * l - q
		r = hue2rgb(p, q, h + 1 / 3)
		g = hue2rgb(p, q, h)
		b = hue2rgb(p, q, h - 1 / 3)
	}

	const toHex = (n: number) =>
		Math.round(n * 255)
			.toString(16)
			.padStart(2, "0")

	return `#${toHex(r)}${toHex(g)}${toHex(b)}`
}

const defaultBranding: SellerBranding = {
	primaryColor: "221 83% 53%",
	secondaryColor: "210 40% 96%",
	sidebarColor: "222 47% 11%",
}

export default function SellerBrandingSettings() {
	const { agent } = useAuth()
	const [seller, setSeller] = useState<Seller | null>(null)
	const [branding, setBranding] = useState<SellerBranding>(defaultBranding)
	const [saving, setSaving] = useState(false)
	const fileInputRef = useRef<HTMLInputElement>(null)

	const loadSeller = useCallback(async () => {
		if (!agent?.sellerId) return
		const s = await getSellerById(agent.sellerId)
		if (s) {
			setSeller(s)
			if (s.branding) {
				setBranding(s.branding)
			}
		}
	}, [agent?.sellerId])

	useEffect(() => {
		loadSeller()
	}, [loadSeller])

	const handleColorChange = (field: keyof SellerBranding, hex: string) => {
		const hsl = hexToHsl(hex)
		setBranding((prev) => ({ ...prev, [field]: hsl }))
	}

	const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
		const file = e.target.files?.[0]
		if (!file) return

		if (file.size > 512 * 1024) {
			toast.error("Logo must be under 512KB")
			return
		}

		const reader = new FileReader()
		reader.onload = () => {
			setBranding((prev) => ({ ...prev, logoUrl: reader.result as string }))
		}
		reader.readAsDataURL(file)
	}

	const handleRemoveLogo = () => {
		setBranding((prev) => ({ ...prev, logoUrl: undefined }))
		if (fileInputRef.current) fileInputRef.current.value = ""
	}

	const handleSave = async () => {
		if (!seller) return
		setSaving(true)
		try {
			await updateSeller(seller.id, { branding })

			// Apply branding live by updating CSS variables
			const root = document.documentElement
			const parseHsl = (hsl: string) => {
				const parts = hsl.match(/[\d.]+/g)
				if (!parts || parts.length < 3) return { h: 0, s: 0, l: 0 }
				return { h: Number(parts[0]), s: Number(parts[1]), l: Number(parts[2]) }
			}
			const hslStr = (h: number, s: number, l: number) =>
				`${Math.round(h)} ${Math.round(s)}% ${Math.round(l)}%`

			const primary = parseHsl(branding.primaryColor)
			const secondary = parseHsl(branding.secondaryColor)
			const sidebar = parseHsl(branding.sidebarColor)

			root.style.setProperty("--primary", branding.primaryColor)
			root.style.setProperty("--primary-foreground", hslStr(primary.h, Math.min(primary.s, 30), 98))
			root.style.setProperty("--ring", branding.primaryColor)
			root.style.setProperty("--secondary", branding.secondaryColor)
			root.style.setProperty(
				"--secondary-foreground",
				hslStr(secondary.h, Math.max(secondary.s, 30), 15),
			)
			root.style.setProperty("--accent", branding.secondaryColor)
			root.style.setProperty(
				"--accent-foreground",
				hslStr(secondary.h, Math.max(secondary.s, 30), 15),
			)
			root.style.setProperty("--sidebar-background", branding.sidebarColor)
			root.style.setProperty("--sidebar-foreground", hslStr(sidebar.h, Math.min(sidebar.s, 25), 70))
			root.style.setProperty("--sidebar-primary", branding.primaryColor)
			root.style.setProperty(
				"--sidebar-primary-foreground",
				hslStr(primary.h, Math.min(primary.s, 30), 98),
			)
			root.style.setProperty(
				"--sidebar-accent",
				hslStr(sidebar.h, sidebar.s, Math.min(sidebar.l + 8, 25)),
			)
			root.style.setProperty(
				"--sidebar-accent-foreground",
				hslStr(sidebar.h, Math.min(sidebar.s, 20), 90),
			)
			root.style.setProperty(
				"--sidebar-border",
				hslStr(sidebar.h, sidebar.s, Math.min(sidebar.l + 10, 25)),
			)
			root.style.setProperty("--sidebar-ring", branding.primaryColor)

			toast.success("Branding updated successfully")
		} catch {
			toast.error("Failed to save branding")
		} finally {
			setSaving(false)
		}
	}

	const handleReset = () => {
		setBranding(seller?.branding ?? defaultBranding)
	}

	if (!agent?.sellerId) {
		return (
			<div className="flex h-full items-center justify-center">
				<p className="text-muted-foreground">Only seller admins can access branding settings.</p>
			</div>
		)
	}

	return (
		<div className="mx-auto max-w-2xl space-y-6 p-6">
			<div>
				<h1 className="text-2xl font-semibold">Branding Settings</h1>
				<p className="mt-1 text-sm text-muted-foreground">
					Customize the look and feel of the app for your team
				</p>
			</div>

			{/* Logo */}
			<Card>
				<CardHeader>
					<CardTitle className="flex items-center gap-2 text-base">
						<Upload className="h-4 w-4" />
						Logo
					</CardTitle>
					<CardDescription>
						Upload your company logo. Max 512KB. Displayed in the sidebar.
					</CardDescription>
				</CardHeader>
				<CardContent className="space-y-4">
					<div className="flex items-center gap-4">
						<div className="flex h-16 w-16 items-center justify-center rounded-lg border bg-muted">
							{branding.logoUrl ? (
								<Image
									src={branding.logoUrl}
									alt="Logo preview"
									width={56}
									height={56}
									className="h-14 w-14 rounded object-contain"
								/>
							) : (
								<Headset className="h-8 w-8 text-muted-foreground" />
							)}
						</div>
						<div className="flex gap-2">
							<Button variant="outline" size="sm" onClick={() => fileInputRef.current?.click()}>
								Upload
							</Button>
							{branding.logoUrl && (
								<Button variant="ghost" size="sm" onClick={handleRemoveLogo}>
									Remove
								</Button>
							)}
						</div>
						<input
							ref={fileInputRef}
							type="file"
							accept="image/*"
							className="hidden"
							onChange={handleLogoUpload}
						/>
					</div>
				</CardContent>
			</Card>

			{/* Colors */}
			<Card>
				<CardHeader>
					<CardTitle className="flex items-center gap-2 text-base">
						<Palette className="h-4 w-4" />
						Colors
					</CardTitle>
					<CardDescription>
						Choose your brand colors. These will override the default theme for your entire team.
					</CardDescription>
				</CardHeader>
				<CardContent className="space-y-5">
					<div className="space-y-2">
						<Label htmlFor="primary-color">Primary Color</Label>
						<p className="text-xs text-muted-foreground">
							Used for buttons, links, and key accents
						</p>
						<div className="flex items-center gap-3">
							<input
								id="primary-color"
								type="color"
								value={hslToHex(branding.primaryColor)}
								onChange={(e) => handleColorChange("primaryColor", e.target.value)}
								className="h-10 w-14 cursor-pointer rounded border bg-transparent p-1"
							/>
							<code className="text-xs text-muted-foreground">{branding.primaryColor}</code>
						</div>
					</div>

					<div className="space-y-2">
						<Label htmlFor="secondary-color">Secondary Color</Label>
						<p className="text-xs text-muted-foreground">
							Used for secondary buttons and subtle backgrounds
						</p>
						<div className="flex items-center gap-3">
							<input
								id="secondary-color"
								type="color"
								value={hslToHex(branding.secondaryColor)}
								onChange={(e) => handleColorChange("secondaryColor", e.target.value)}
								className="h-10 w-14 cursor-pointer rounded border bg-transparent p-1"
							/>
							<code className="text-xs text-muted-foreground">{branding.secondaryColor}</code>
						</div>
					</div>

					<div className="space-y-2">
						<Label htmlFor="sidebar-color">Sidebar Color</Label>
						<p className="text-xs text-muted-foreground">
							Background color for the sidebar navigation
						</p>
						<div className="flex items-center gap-3">
							<input
								id="sidebar-color"
								type="color"
								value={hslToHex(branding.sidebarColor)}
								onChange={(e) => handleColorChange("sidebarColor", e.target.value)}
								className="h-10 w-14 cursor-pointer rounded border bg-transparent p-1"
							/>
							<code className="text-xs text-muted-foreground">{branding.sidebarColor}</code>
						</div>
					</div>
				</CardContent>
			</Card>

			{/* Preview */}
			<Card>
				<CardHeader>
					<CardTitle className="text-base">Preview</CardTitle>
				</CardHeader>
				<CardContent>
					<div className="flex gap-3 overflow-hidden rounded-lg border">
						{/* Mini sidebar preview */}
						<div
							className="flex w-40 flex-col gap-2 p-3"
							style={{ backgroundColor: `hsl(${branding.sidebarColor})` }}
						>
							<div className="flex items-center gap-2">
								{branding.logoUrl ? (
									<Image
										src={branding.logoUrl}
										alt="Preview"
										width={20}
										height={20}
										className="h-5 w-5 rounded object-contain"
									/>
								) : (
									<div
										className="flex h-5 w-5 items-center justify-center rounded"
										style={{ backgroundColor: `hsl(${branding.primaryColor})` }}
									>
										<Headset className="h-3 w-3 text-white" />
									</div>
								)}
								<span className="text-xs font-medium text-white/80">
									{seller?.name ?? "Your Store"}
								</span>
							</div>
							<div className="mt-1 space-y-1">
								{["Inbox", "Dashboard", "Settings"].map((item) => (
									<div key={item} className="rounded px-2 py-1 text-xs text-white/60">
										{item}
									</div>
								))}
							</div>
						</div>
						{/* Mini content preview */}
						<div className="flex flex-1 flex-col gap-2 bg-background p-3">
							<div className="h-3 w-24 rounded bg-foreground/80" />
							<div className="h-2 w-40 rounded bg-muted-foreground/30" />
							<div className="mt-2 flex gap-2">
								<div
									className="rounded px-3 py-1 text-xs text-white"
									style={{ backgroundColor: `hsl(${branding.primaryColor})` }}
								>
									Button
								</div>
								<div
									className="rounded px-3 py-1 text-xs"
									style={{
										backgroundColor: `hsl(${branding.secondaryColor})`,
										color: `hsl(${branding.primaryColor})`,
									}}
								>
									Secondary
								</div>
							</div>
						</div>
					</div>
				</CardContent>
			</Card>

			{/* Actions */}
			<div className="flex justify-end gap-3">
				<Button variant="outline" onClick={handleReset}>
					<RotateCcw className="mr-2 h-4 w-4" />
					Reset
				</Button>
				<Button onClick={handleSave} disabled={saving}>
					<Save className="mr-2 h-4 w-4" />
					{saving ? "Saving..." : "Save Changes"}
				</Button>
			</div>
		</div>
	)
}
