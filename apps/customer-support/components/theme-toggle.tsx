"use client"

import { Button } from "@/components/ui/button"
import { Moon, Sun } from "lucide-react"
import { useTheme } from "next-themes"
import * as React from "react"

export function ThemeToggle() {
	const { resolvedTheme, setTheme } = useTheme()
	const [mounted, setMounted] = React.useState(false)

	React.useEffect(() => {
		setMounted(true)
	}, [])

	if (!mounted) {
		return (
			<Button
				variant="ghost"
				size="icon"
				className="h-8 w-8 shrink-0 text-muted-foreground"
				disabled
			>
				<Sun className="h-4 w-4" />
			</Button>
		)
	}

	const isDark = resolvedTheme === "dark"

	return (
		<Button
			variant="ghost"
			size="icon"
			className="h-8 w-8 shrink-0 text-muted-foreground hover:text-foreground"
			onClick={() => setTheme(isDark ? "light" : "dark")}
		>
			{isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
			<span className="sr-only">Toggle theme</span>
		</Button>
	)
}
