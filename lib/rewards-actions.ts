"use server"

import { db } from "@/lib/db"
import { awardClaims, bets, users } from "@/lib/db/schema"
import { and, desc, eq, gte, sql } from "drizzle-orm"
import { auth } from "@/lib/auth"

export type RewardCategory = "weekly" | "all_time"

export type RewardWinner = {
    userId: string
    username: string
    winnings: number
    betsWon: number
    rank: number
    category: RewardCategory
    claimed: boolean
    contact: string | null
}

/**
 * Monday 00:00 UTC of the current week.
 */
function startOfCurrentWeek() {
    const now = new Date()
    const daysSinceMonday = (now.getUTCDay() + 6) % 7
    return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - daysSinceMonday))
}

async function getTopWinners(category: RewardCategory): Promise<RewardWinner[]> {
    const filter = category === "weekly"
        ? and(eq(bets.status, "won"), gte(bets.settledAt, startOfCurrentWeek()))
        : eq(bets.status, "won")

    const rows = await db
        .select({
            userId: bets.userId,
            username: sql<string>`COALESCE(${users.username}, ${users.name}, 'Player')`,
            winnings: sql<number>`COALESCE(SUM(${bets.potentialPayout}), 0)::float8`,
            betsWon: sql<number>`COUNT(*)::int`,
        })
        .from(bets)
        .innerJoin(users, eq(bets.userId, users.id))
        .where(filter)
        .groupBy(bets.userId, users.username, users.name)
        .orderBy(desc(sql`SUM(${bets.potentialPayout})`))
        .limit(3)

    return rows.map((row, index) => ({
        userId: row.userId,
        username: row.username,
        winnings: Number(row.winnings) || 0,
        betsWon: Number(row.betsWon) || 0,
        rank: index + 1,
        category,
        claimed: false,
        contact: null,
    }))
}

export async function getRewardWinners(): Promise<RewardWinner[]> {
    try {
        const [weekly, allTime] = await Promise.all([
            getTopWinners("weekly"),
            getTopWinners("all_time"),
        ])

        const winners = [...weekly, ...allTime]

        const claims = await db.select().from(awardClaims)
        const claimByKey = new Map<string, string>()
        for (const claim of claims) {
            const key = `${claim.category}:${claim.userId}`
            if (!claimByKey.has(key)) claimByKey.set(key, claim.contact)
        }

        for (const winner of winners) {
            const contact = claimByKey.get(`${winner.category}:${winner.userId}`)
            if (contact) {
                winner.claimed = true
                winner.contact = contact
            }
        }

        return winners
    } catch (error) {
        console.error("Error in getRewardWinners:", error)
        return []
    }
}

export async function submitRewardClaim(category: RewardCategory, contact: string) {
    try {
        const session = await auth()
        if (!session?.user?.id) {
            return { success: false, error: "Please log in to claim your reward." }
        }
        const userId = session.user.id

        const cleanContact = contact.trim()
        if (!cleanContact) {
            return { success: false, error: "Please enter a contact number." }
        }
        if (!/^[+0-9 ()-]{7,20}$/.test(cleanContact)) {
            return { success: false, error: "Please enter a valid phone number." }
        }

        const winners = await getRewardWinners()
        const myWin = winners.find(w => w.userId === userId && w.category === category)
        if (!myWin) {
            return { success: false, error: "You are not on the winner list for this period." }
        }
        if (myWin.claimed) {
            return { success: false, error: "You have already submitted your number for this reward." }
        }

        const existing = await db.select({ id: awardClaims.id })
            .from(awardClaims)
            .where(and(
                eq(awardClaims.userId, userId),
                eq(awardClaims.category, category),
            ))
            .limit(1)

        if (existing.length > 0) {
            await db.update(awardClaims)
                .set({
                    rank: myWin.rank,
                    contact: cleanContact,
                    status: "pending",
                    updatedAt: new Date(),
                })
                .where(eq(awardClaims.id, existing[0].id))
        } else {
            await db.insert(awardClaims).values({
                id: `awc-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
                userId,
                category,
                rank: myWin.rank,
                contact: cleanContact,
                status: "pending",
                createdAt: new Date(),
                updatedAt: new Date(),
            })
        }

        return {
            success: true,
            message: `Number submitted for the ${category === "weekly" ? "This Week" : "All Time"} reward (#${myWin.rank}). Khakhatry Data Hub will reach out.`,
        }
    } catch (error: unknown) {
        console.error("Error in submitRewardClaim:", error)
        const message = error instanceof Error ? error.message : "Failed to submit your claim."
        return { success: false, error: message }
    }
}
