"use server"

import { db } from "@/lib/db"
import { users, wallets, withdrawalRequests, transactions } from "@/lib/db/schema"
import { eq, and } from "drizzle-orm"
import { auth } from "@/lib/auth"
import { paystackClient } from "@/lib/paystack-client"
import { detectPaymentMethod, formatPhoneNumber } from "@/lib/phone-utils"

const MIN_WITHDRAWAL = 1; // 1 GHS
const MAX_WITHDRAWAL = 1000; // 1000 GHS

type WithdrawalOutcome = "processing" | "manual_review" | "failed";

/**
 * Paystack error codes that mean the business account itself cannot make
 * payouts. These are the only cases that should wait for manual processing.
 */
const MANUAL_REVIEW_CODES = new Set([
    "starter_business",
    "starter_account",
    "transfer_not_allowed",
    "payout_not_allowed",
    "account_not_activated",
    "business_not_verified",
    "third_party_payout_not_allowed",
]);

/**
 * True only when Paystack says the account is not allowed to send payouts at
 * all. Everything else (insufficient balance, invalid recipient, network error,
 * declined transfer) is a real failure that must be refunded.
 */
function needsManualReview(result: { message?: string | null; code?: string | null; type?: string | null }) {
    const code = (result.code || result.type || "").toLowerCase();
    if (code && MANUAL_REVIEW_CODES.has(code)) return true;

    const message = (result.message || "").toLowerCase();
    if (!message) return false;

    return [
        /starter (business|account)/,
        /third[- ]party (payout|transfer)/,
        /(payouts?|transfers?) (is |are )?not (enabled|activated|allowed)/,
        /not (enabled|activated|allowed) to (make|initiate|send) (payouts?|transfers?)/,
        /(enable|activate) (your )?(payouts?|transfers?)/,
        /business (verification|approval) (is )?required/,
        /complete your business (verification|profile)/,
    ].some((pattern) => pattern.test(message));
}

type WithdrawalResult =
    | { success: false; error: string }
    | { success: true; outcome: WithdrawalOutcome; message: string; withdrawalId: string };

/**
 * Initiates a withdrawal request with Paystack automated transfer
 */
export async function requestWithdrawal(amount: number): Promise<WithdrawalResult> {
    const session = await auth();
    if (!session?.user?.id) {
        return { success: false, error: "Unauthorized" };
    }

    try {
        const userId = session.user.id;

        // Validate amount
        if (amount < MIN_WITHDRAWAL) {
            return { success: false, error: `Minimum withdrawal is ${MIN_WITHDRAWAL} GHS` };
        }

        if (amount > MAX_WITHDRAWAL) {
            return { success: false, error: `Maximum withdrawal is ${MAX_WITHDRAWAL} GHS` };
        }

        // Get user and wallet
        const user = await db.query.users.findFirst({
            where: eq(users.id, userId)
        });

        if (!user) {
            return { success: false, error: "User not found" };
        }

        if (!user.phoneVerified) {
            return { success: false, error: "Please verify your phone number first" };
        }

        const wallet = await db.query.wallets.findFirst({
            where: eq(wallets.userId, userId)
        });

        if (!wallet) {
            return { success: false, error: "Wallet not found" };
        }

        // Check if user has sufficient balance
        if (wallet.balance < amount) {
            return { success: false, error: "Insufficient balance" };
        }

        // Check for pending withdrawals
        const pendingWithdrawals = await db.query.withdrawalRequests.findMany({
            where: and(
                eq(withdrawalRequests.userId, userId),
                eq(withdrawalRequests.status, "pending")
            )
        });

        if (pendingWithdrawals.length > 0) {
            return { success: false, error: "You have a pending withdrawal. Please wait for it to complete." };
        }

        // Detect payment method from phone
        const paymentMethod = detectPaymentMethod(user.phone);
        if (!paymentMethod) {
            return { success: false, error: "Could not detect mobile money provider from your phone number" };
        }

        const formattedPhone = formatPhoneNumber(user.phone);

        // Lock funds immediately
        await db.update(wallets)
            .set({
                balance: wallet.balance - amount,
                lockedBalance: wallet.lockedBalance + amount,
                updatedAt: new Date()
            })
            .where(eq(wallets.id, wallet.id));

        // Create withdrawal request
        const withdrawalId = `wrq-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
        await db.insert(withdrawalRequests).values({
            id: withdrawalId,
            userId: userId,
            amount: amount,
            status: "pending",
            paymentMethod: paymentMethod,
            accountNumber: formattedPhone,
            accountName: user.name || "User"
        });

        // Create transaction record
        const txnId = `txn-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
        await db.insert(transactions).values({
            id: txnId,
            userId: userId,
            walletId: wallet.id,
            type: "withdrawal",
            amount: -amount,
            balanceBefore: wallet.balance,
            balanceAfter: wallet.balance - amount,
            reference: withdrawalId,
            description: `Withdrawal to ${paymentMethod}`,
            paymentProvider: "paystack",
            paymentStatus: "pending"
        });

        // Send the payout through Paystack now and report what happened
        const payoutStatus = await processPaystackWithdrawal(
            withdrawalId,
            user.name || "User",
            formattedPhone,
            paymentMethod,
            amount
        );

        const message = payoutStatus === "processing"
            ? "Paystack accepted the payout. Your MoMo account will be credited shortly."
            : payoutStatus === "manual_review"
                ? "Paystack did not pay this automatically, so it is queued for our team to complete. Your funds stay locked until the payout is done."
                : "Paystack could not send this payout, so the full amount has been returned to your wallet balance.";

        return {
            success: true,
            outcome: payoutStatus,
            message,
            withdrawalId
        };

    } catch (error) {
        console.error("Withdrawal request error:", error);
        return { success: false, error: "Failed to process withdrawal" };
    }
}

/**
 * Processes withdrawal with Paystack (runs in background)
 */
async function processPaystackWithdrawal(
    withdrawalId: string,
    userName: string,
    phone: string,
    provider: string,
    amount: number
): Promise<"processing" | "manual_review" | "failed"> {
    try {
        // Step 1: Create transfer recipient
        const recipientResult = await paystackClient.createRecipient(userName, phone, provider);

        if (!recipientResult.success || !recipientResult.recipientCode) {
            await handleWithdrawalFailure(withdrawalId, recipientResult.error || "Failed to create recipient");
            return "failed";
        }

        // Step 2: Initiate transfer
        const transferResult = await paystackClient.initiateTransfer(
            recipientResult.recipientCode,
            amount,
            withdrawalId,
            "Withdrawal from QSTAKEbet"
        );

        if (!transferResult.status) {
            // Only an account-level payout restriction is worth queueing for
            // manual review; every other error refunds the user.
            if (needsManualReview(transferResult)) {
                await db.update(withdrawalRequests)
                    .set({
                        adminNotes: `Manual processing required: ${transferResult.message}`,
                        updatedAt: new Date()
                    })
                    .where(eq(withdrawalRequests.id, withdrawalId));
                return "manual_review";
            }

            await handleWithdrawalFailure(withdrawalId, transferResult.message || "Paystack declined the payout");
            return "failed";
        }

        // Step 3: Update status to processing
        await db.update(withdrawalRequests)
            .set({
                status: "approved", // Approved by Paystack
                updatedAt: new Date()
            })
            .where(eq(withdrawalRequests.id, withdrawalId));

        // Note: Webhook will handle final completion
        return "processing";

    } catch (error) {
        console.error("Paystack processing error:", error);
        await handleWithdrawalFailure(withdrawalId, "Processing error");
        return "failed";
    }
}

/**
 * Handles withdrawal failure by refunding user
 */
async function handleWithdrawalFailure(withdrawalId: string, reason: string) {
    try {
        const withdrawal = await db.query.withdrawalRequests.findFirst({
            where: eq(withdrawalRequests.id, withdrawalId)
        });

        if (!withdrawal) return;

        // Refund locked balance
        const wallet = await db.query.wallets.findFirst({
            where: eq(wallets.userId, withdrawal.userId)
        });

        if (wallet) {
            await db.update(wallets)
                .set({
                    balance: wallet.balance + withdrawal.amount,
                    lockedBalance: wallet.lockedBalance - withdrawal.amount,
                    updatedAt: new Date()
                })
                .where(eq(wallets.id, wallet.id));
        }

        // Update withdrawal status
        await db.update(withdrawalRequests)
            .set({
                status: "rejected",
                adminNotes: reason,
                updatedAt: new Date()
            })
            .where(eq(withdrawalRequests.id, withdrawalId));

        // Update transaction status
        await db.update(transactions)
            .set({
                paymentStatus: "failed",
                updatedAt: new Date()
            })
            .where(eq(transactions.reference, withdrawalId));

    } catch (error) {
        console.error("Refund error:", error);
    }
}
