import type { Metadata, Viewport } from "next"
import { Inter } from "next/font/google"
import type React from "react"
import "./globals.css"
import { BrandingProvider } from "@/components/branding-provider"
import { ThemeProvider } from "@/components/theme-provider"
import { TRPCProvider } from "@/components/trpc-provider"
import { AuthProvider } from "@/lib/auth-context"
import { Toaster } from "sonner"

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" })

export const metadata: Metadata = {
	title: "SupportDesk - Customer Support Platform",
	description:
		"Multi-level customer support platform for managing buyer tickets, agent workflows, and seller escalations.",
}

export const viewport: Viewport = {
	themeColor: "#1a1f2e",
}

export default function RootLayout({
	children,
}: {
	children: React.ReactNode
}) {
	return (
		<html lang="en" suppressHydrationWarning>
			<body className={`${inter.variable} font-sans antialiased`}>
				<ThemeProvider
					attribute="class"
					defaultTheme="system"
					enableSystem
					disableTransitionOnChange
				>
					<TRPCProvider>
						<AuthProvider>
							<BrandingProvider>
								{children}
								<Toaster position="top-right" />
							</BrandingProvider>
						</AuthProvider>
					</TRPCProvider>
				</ThemeProvider>
			</body>
		</html>
	)
}
