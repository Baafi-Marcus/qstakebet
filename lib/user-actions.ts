"use server"

import { db } from "@/lib/db"
import { users, schools, bets, wallets, transactions, bonuses, matches } from "@/lib/db/schema"
import { eq, asc, desc, sql, ne, and, gt, inArray } from "drizzle-orm"
import { auth } from "@/lib/auth"

/**
 * Lightweight school list for pickers (e.g. chat school badge).
 */
export async function getSchoolsForPicker() {
    try {
        const rows = await db
            .select({ id: schools.id, name: schools.name, region: schools.region })
            .from(schools)
            .orderBy(asc(schools.name))
        return { success: true, schools: rows }
    } catch (e) {
        console.error("getSchoolsForPicker error:", e)
        return { success: false, error: "Internal Error" }
    }
}

/**
 * Sets the logged-in user's alma mater (must exist in the global schools table).
 */
/**
 * Sets or updates the public username (display name). Case-insensitively unique.
 */
export async function updateUsername(username: string) {
    const session = await auth()
    if (!session?.user?.id) return { success: false, error: "Unauthorized" }

    const trimmed = username.trim()
    if (!/^[a-zA-Z0-9_]{3,20}$/.test(trimmed)) {
        return { success: false, error: "Username must be 3-20 characters (letters, numbers, underscores only)" }
    }

    try {
        const taken = await db.select({ id: users.id }).from(users)
            .where(and(
                sql`lower(${users.username}) = ${trimmed.toLowerCase()}`,
                ne(users.id, session.user.id)
            ))
            .limit(1)
        if (taken.length > 0) {
            return { success: false, error: "That username is already taken" }
        }

        await db.update(users)
            .set({ username: trimmed, updatedAt: new Date() })
            .where(eq(users.id, session.user.id))

        return { success: true, username: trimmed }
    } catch (e) {
        console.error("updateUsername error:", e)
        return { success: false, error: "Internal Error" }
    }
}

export async function updateAlmaMater(schoolId: string) {    const session = await auth()
    if (!session?.user?.id) return { success: false, error: "Unauthorized" }
    if (!schoolId) return { success: false, error: "School is required" }

    try {
        const school = await db.select().from(schools).where(eq(schools.id, schoolId)).limit(1)
        if (!school.length) return { success: false, error: "School not found" }

        await db.update(users)
            .set({ almaMater: school[0].name, updatedAt: new Date() })
            .where(eq(users.id, session.user.id))

        return { success: true, almaMater: school[0].name }
    } catch (e) {
        console.error("updateAlmaMater error:", e)
        return { success: false, error: "Internal Error" }
    }
}

/**
 * Fetches essential user summary for the minimalist profile page.
 */
export async function getUserProfileSummary() {
    const session = await auth()
    if (!session?.user?.id) return { success: false, error: "Unauthorized" }

    try {
        const userId = session.user.id
        const user = await db.query.users.findFirst({
            where: eq(users.id, userId),
            columns: { name: true, username: true, phone: true, createdAt: true, email: true, phoneVerified: true }
        })

        const walletRows = await db.select().from(wallets).where(eq(wallets.userId, userId)).limit(1)
        const wallet = walletRows[0] || { balance: 0, bonusBalance: 0, lockedBalance: 0 }

        return {
            success: true,
            user,
            wallet: {
                balance: wallet.balance,
                bonusBalance: wallet.bonusBalance,
                lockedBalance: wallet.lockedBalance
            }
        }
    } catch (e) {
        return { success: false, error: "Internal Error" }
    }
}


/**
 * Updates user profile information.
 */
export async function getUserBetsWithDetails() {
    const session = await auth()
    if (!session?.user?.id) return { success: false, error: "Unauthorized" }

    try {
        const userId = session.user.id
        const userBets = await db.select()
            .from(bets)
            .where(eq(bets.userId, userId))
            .orderBy(desc(bets.createdAt))
            .limit(100)

        if (!userBets.length) return { success: true, bets: [] }

        // Filter out virtual bets for the main My Bets page
        const sportsBets = userBets.filter(bet => {
            const selections = bet.selections as any[]
            return !selections.some(s => s.matchId?.startsWith('vmt-') || s.matchId?.startsWith('vr-'))
        }).slice(0, 50)

        if (!sportsBets.length) return { success: true, bets: [] }

        // 1. Collect all unique match IDs from all selections
        const matchIds = new Set<string>()
        sportsBets.forEach(bet => {
            const selections = bet.selections as any[]
            selections.forEach(s => {
                if (s.matchId) matchIds.add(s.matchId)
            })
        })

        const matchIdArray = Array.from(matchIds)
        const matchesData = matchIdArray.length > 0
            ? await db.select().from(matches).where(inArray(matches.id, matchIdArray))
            : []

        const matchLookup = new Map(matchesData.map(m => [m.id, m]))

        const enrichedBets = sportsBets.map(bet => {
            const selections = (bet.selections as any[]).map(s => {
                const currentMatch = matchLookup.get(s.matchId)
                return {
                    ...s,
                    currentMatch: currentMatch ? {
                        status: currentMatch.status,
                        result: currentMatch.result,
                        isLive: currentMatch.isLive,
                        startTime: currentMatch.startTime
                    } : null
                }
            })

            return {
                ...bet,
                selections
            }
        })

        return { success: true, bets: enrichedBets }
    } catch (e) {
        console.error("Get user bets with details error:", e)
        return { success: false, error: "Internal Error" }
    }
}

export async function getUserWalletDetails() {
    const session = await auth()
    if (!session?.user?.id) return { success: false, error: "Unauthorized" }

    try {
        const userId = session.user.id
        const walletRows = await db.select().from(wallets).where(eq(wallets.userId, userId)).limit(1)
        const wallet = walletRows[0]

        const history = await db.select()
            .from(transactions)
            .where(eq(transactions.userId, userId))
            .orderBy(desc(transactions.createdAt))
            .limit(20)

        return {
            success: true,
            wallet: {
                balance: wallet?.balance || 0,
                bonusBalance: wallet?.bonusBalance || 0,
                lockedBalance: wallet?.lockedBalance || 0
            },
            transactions: history
        }
    } catch (e) {
        console.error("Get user wallet details error:", e)
        return { success: false, error: "Internal Error" }
    }
}

export async function getUserBonusesCount() {
    const session = await auth()
    if (!session?.user?.id) return { success: false, count: 0 }

    try {
        const result = await db.select({
            count: sql<number>`count(*)`
        })
            .from(bonuses)
            .where(and(
                eq(bonuses.userId, session.user.id),
                eq(bonuses.status, "active")
            ))

        return { success: true, count: Number(result[0]?.count) || 0 }
    } catch (e) {
        console.error("Get bonuses count error:", e)
        return { success: false, count: 0 }
    }
}

export async function getUserGifts() {
    const session = await auth()
    if (!session?.user?.id) return { success: false, gifts: [] }

    try {
        const activeGifts = await db.select()
            .from(bonuses)
            .where(and(
                eq(bonuses.userId, session.user.id),
                eq(bonuses.status, "active"),
                gt(bonuses.amount, 0)
            ))
            .orderBy(desc(bonuses.expiresAt))

        return { success: true, gifts: activeGifts }
    } catch (e) {
        console.error("Get user gifts error:", e)
        return { success: false, gifts: [] }
    }
}

