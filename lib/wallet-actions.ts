"use server"

import { db } from "@/lib/db"
import { wallets } from "@/lib/db/schema"
import { eq } from "drizzle-orm"
import { auth } from "@/lib/auth"

/**
 * Returns the user's wallet, creating one if it doesn't exist yet.
 * Thread-safe: if another concurrent call creates it first, falls back to reading.
 */
export async function getOrCreateWallet(userId: string) {
    if (!userId) throw new Error("userId is required to get or create a wallet")

    // 1. Try finding existing wallet
    const existing = await db.select().from(wallets).where(eq(wallets.userId, userId)).limit(1)
    if (existing.length > 0) {
        return existing[0]
    }

    // 2. Insert new wallet for user
    const newWalletId = `wlt-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`
    try {
        const created = await db.insert(wallets).values({
            id: newWalletId,
            userId,
            balance: 0,
            bonusBalance: 0,
            lockedBalance: 0,
            turnoverWagered: 0,
            currency: "GHS",
        }).returning()

        if (created.length > 0) {
            return created[0]
        }
    } catch {
        // In case of concurrent insert race condition, re-query existing
        const retry = await db.select().from(wallets).where(eq(wallets.userId, userId)).limit(1)
        if (retry.length > 0) {
            return retry[0]
        }
    }

    // Final fallback attempt
    const finalCheck = await db.select().from(wallets).where(eq(wallets.userId, userId)).limit(1)
    if (finalCheck.length > 0) {
        return finalCheck[0]
    }

    throw new Error("Failed to ensure user wallet")
}

export async function getUserWalletBalance() {
    const session = await auth()
    if (!session?.user?.id) return { balance: 0, bonusBalance: 0, lockedBalance: 0 }

    try {
        const wallet = await getOrCreateWallet(session.user.id)
        return {
            balance: wallet.balance,
            bonusBalance: wallet.bonusBalance,
            lockedBalance: wallet.lockedBalance
        }
    } catch {
        return { balance: 0, bonusBalance: 0, lockedBalance: 0 }
    }
}

