"use client"

import { type ReactNode, createContext, useCallback, useContext, useState } from "react"
import { login as loginService } from "./api"
import type { Agent } from "./types"

interface AuthContextValue {
	agent: Agent | null
	isAuthenticated: boolean
	login: (email: string, password: string) => Promise<boolean>
	logout: () => void
	loginAsAgent: (agent: Agent) => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
	const [agent, setAgent] = useState<Agent | null>(null)

	const login = useCallback(async (email: string, password: string) => {
		const result = await loginService(email, password)
		if (result) {
			setAgent(result)
			localStorage.setItem("agentId", result.id)
			return true
		}
		return false
	}, [])

	const logout = useCallback(() => {
		setAgent(null)
		localStorage.removeItem("agentId")
	}, [])

	const loginAsAgent = useCallback((a: Agent) => {
		setAgent(a)
		localStorage.setItem("agentId", a.id)
	}, [])

	return (
		<AuthContext.Provider
			value={{
				agent,
				isAuthenticated: !!agent,
				login,
				logout,
				loginAsAgent,
			}}
		>
			{children}
		</AuthContext.Provider>
	)
}

export function useAuth() {
	const ctx = useContext(AuthContext)
	if (!ctx) throw new Error("useAuth must be used within AuthProvider")
	return ctx
}
