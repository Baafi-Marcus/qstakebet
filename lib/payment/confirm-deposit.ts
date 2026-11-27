import { db } from "@/lib/db"
import { transactions, wallets } from "@/lib/db/schema"
import { and, eq, sql } from "drizzle-orm"
import { verifyPaystackTransaction } from "./paystack"

export type ConfirmDepositResult = {
    success: boolean
    alreadyCompleted?: boolean
    amount?: number
    error?: string
}

/**
 * Verifies a Paystack deposit reference and credits the wallet exactly once.
 * Safe to call from the return page and from the charge.success webhook.
 */
export async function confirmPaystackDeposit(reference: string): Promise<ConfirmDepositResult> {
    const verification = await verifyPaystackTransaction(reference)

    if (!verification.success || verification.amount === undefined) {
        return { success: false, error: verification.error || "Invalid verification data" }
    }

    const paidAmount = verification.amount

    try {
        return await db.transaction(async (tx): Promise<ConfirmDepositResult> => {
            // Lock the pending deposit row so a concurrent callback/webhook waits here
            // instead of crediting the same deposit twice.
            const existing = await tx
                .select()
                .from(transactions)
                .where(eq(transactions.paymentReference, reference))
                .limit(1)
                .for("update")

            if (!existing.length) {
                return { success: false, error: "Transaction not found" }
            }

            const txn = existing[0]

            if (txn.paymentStatus === "completed") {
                return { success: true, alreadyCompleted: true, amount: txn.amount }
            }

            // Guard against a mismatched or tampered amount
            if (Math.abs(paidAmount - txn.amount) > 0.01) {
                return { success: false, error: "Payment amount does not match the deposit request" }
            }

            // Lock the wallet too: two different deposits landing together must
            // not read the same starting balance.
            const walletRows = await tx
                .select()
                .from(wallets)
                .where(eq(wallets.id, txn.walletId))
                .limit(1)
                .for("update")

            if (!walletRows.length) {
                return { success: false, error: "Wallet not found" }
            }

            // Credit the live balance, not the balance captured when the deposit started
            const balanceAfter = walletRows[0].balance + paidAmount

            // Only the caller that flips the status off "pending" may credit the wallet.
            const claimed = await tx
                .update(transactions)
                .set({
                    paymentStatus: "completed",
                    balanceAfter,
                    updatedAt: new Date(),
                })
                .where(and(
                    eq(transactions.id, txn.id),
                    sql`${transactions.paymentStatus} IS DISTINCT FROM 'completed'`,
                ))
                .returning({ id: transactions.id })

            if (!claimed.length) {
                return { success: true, alreadyCompleted: true, amount: txn.amount }
            }

            await tx
                .update(wallets)
                .set({
                    balance: balanceAfter,
                    lastDepositAt: new Date(),
                    updatedAt: new Date(),
                })
                .where(eq(wallets.id, txn.walletId))

            return { success: true, amount: paidAmount }
        })
    } catch (error) {
        console.error("Deposit confirmation error:", error)
        return { success: false, error: "Failed to confirm deposit" }
    }
}
