"use server"

import { headers } from "next/headers"
import { db } from "@/lib/db"
import { transactions, wallets } from "@/lib/db/schema"
import { eq, sql } from "drizzle-orm"
import { FINANCE_LIMITS } from "./constants"
import { auth } from "@/lib/auth"
import { confirmPaystackDeposit, type ConfirmDepositResult } from "./payment/confirm-deposit"

/**
 * Origin used for Paystack callbacks. The live request host wins so production
 * never redirects users back to the local AUTH_URL.
 */
async function resolveAppOrigin() {
    const requestHeaders = await headers()
    const host = requestHeaders.get("x-forwarded-host") ?? requestHeaders.get("host")
    const protocol = requestHeaders.get("x-forwarded-proto")
        ?? (host?.startsWith("localhost") || host?.startsWith("127.") ? "http" : "https")

    if (host) return `${protocol}://${host}`

    return process.env.NEXT_PUBLIC_APP_URL || process.env.AUTH_URL || ""
}

export async function createDeposit(data: {
    amount: number
}) {
    const session = await auth()
    if (!session?.user?.id || !session?.user?.email) {
        return { success: false, error: "Unauthorized" }
    }

    const amount = Number(data.amount)
    if (!Number.isFinite(amount) || amount <= 0) {
        return { success: false, error: "Enter a valid amount" }
    }

    if (amount < FINANCE_LIMITS.DEPOSIT.MIN) {
        return { success: false, error: `Minimum deposit is GHS ${FINANCE_LIMITS.DEPOSIT.MIN}` }
    }

    if (amount > FINANCE_LIMITS.DEPOSIT.MAX) {
        return { success: false, error: `Maximum deposit is GHS ${FINANCE_LIMITS.DEPOSIT.MAX}` }
    }

    try {
        const userId = session.user.id
        const email = session.user.email

        // 1. Get user wallet
        const wallet = await db.select().from(wallets).where(eq(wallets.userId, userId)).limit(1)
        if (!wallet.length) {
            return { success: false, error: "Wallet not found" }
        }

        // 2. Generate a unique reference
        const reference = `dep-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`

        // 3. Create a pending transaction in our database
        const txnId = `txn-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
        await db.insert(transactions).values({
            id: txnId,
            userId,
            walletId: wallet[0].id,
            type: "deposit",
            amount,
            balanceBefore: wallet[0].balance,
            balanceAfter: wallet[0].balance, // Balance stays same until confirmed
            paymentReference: reference,
            paymentStatus: "pending",
            paymentMethod: "paystack",
            paymentProvider: "paystack",
            description: `Deposit via Paystack`
        })

        // 4. Initiate payment with Paystack
        const origin = await resolveAppOrigin()
        const { initiatePaystackTransaction } = await import("./payment/paystack")
        const result = await initiatePaystackTransaction({
            amount,
            email,
            reference,
            callback_url: `${origin}/account/deposit/callback`,
        })

        if (!result.success) {
            await db.update(transactions)
                .set({ paymentStatus: "failed", updatedAt: new Date() })
                .where(eq(transactions.id, txnId))

            return { success: false as const, error: result.error || "Failed to initiate payment" }
        }

        return {
            success: true as const,
            reference,
            authorization_url: result.authorization_url
        }
    } catch (error) {
        console.error("Deposit creation error:", error)
        return { success: false as const, error: "Failed to initiate deposit" }
    }
}

export async function getRecentTransactions(userId: string, limit = 5) {
    return await db.select()
        .from(transactions)
        .where(eq(transactions.userId, userId))
        .orderBy(sql`created_at DESC`)
        .limit(limit)
}

/**
 * Confirms a Paystack deposit after the hosted checkout redirects back.
 */
export async function confirmDeposit(reference: string): Promise<ConfirmDepositResult> {
    if (!reference) {
        return { success: false, error: "Missing transaction reference" }
    }

    return confirmPaystackDeposit(reference)
}
