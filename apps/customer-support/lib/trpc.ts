"use client"

import { createTRPCReact } from "@trpc/react-query"
import type { AppRouter } from "@customer-support/backend"

export const trpc = createTRPCReact<AppRouter>()
