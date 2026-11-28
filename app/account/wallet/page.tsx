"use client"

import { useState, useEffect } from "react"
import {
    Wallet as WalletIcon,
    ArrowUpRight,
    Clock,
    Loader2,
    CreditCard,
    ArrowLeft,
    Trophy
} from "lucide-react"
import { getUserWalletDetails } from "@/lib/user-actions"
import Link from "next/link"
import { cn } from "@/lib/utils"

export default function WalletPage() {
    const [loading, setLoading] = useState(true)
    const [data, setData] = useState<any>(null)

    useEffect(() => {
        getUserWalletDetails().then((res: any) => {
            if (res.success) setData(res)
            setLoading(false)
        })
    }, [])

    if (loading) return (
        <div className="flex min-h-[400px] items-center justify-center">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
        </div>
    )

    if (!data) return <div className="p-8 text-center text-muted-foreground">Failed to load wallet.</div>

    const { wallet, transactions } = data

    return (
        <div className="mx-auto max-w-4xl space-y-6 py-2">
            {/* Header */}
            <div className="flex items-center gap-3">
                <Link
                    href="/account"
                    aria-label="Back to account"
                    className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-border/60 bg-card/50 text-muted-foreground transition-colors hover:text-foreground"
                >
                    <ArrowLeft className="h-5 w-5" />
                </Link>
                <div className="min-w-0">
                    <p className="text-[10px] font-black uppercase tracking-[0.2em] brand-text">Account</p>
                    <h1 className="font-russo text-2xl uppercase leading-tight tracking-tight text-foreground md:text-3xl">My Wallet</h1>
                    <p className="text-xs text-muted-foreground md:text-sm">Manage funds and track transactions</p>
                </div>
            </div>

            {/* Balance cards */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="surface-card rounded-2xl p-5 border border-primary/20 bg-primary/[0.03]">
                    <div className="mb-3 flex items-center justify-between gap-2">
                        <span className="grid h-9 w-9 place-items-center rounded-xl bg-primary/10 text-primary">
                            <WalletIcon className="h-4.5 w-4.5" />
                        </span>
                        <span className="rounded-full border border-primary/30 bg-primary/10 px-2 py-0.5 text-[8px] font-black uppercase tracking-widest text-primary">
                            Available Cash
                        </span>
                    </div>
                    <p className="text-[10px] font-black uppercase tracking-[0.18em] text-muted-foreground">Available Balance</p>
                    <p className="tabular mt-1 text-3xl font-black tracking-tight text-foreground">
                        GHS {wallet.balance.toFixed(2)}
                    </p>
                    <p className="mt-2 text-[10px] font-bold uppercase tracking-wider text-muted-foreground/70">
                        Funds ready to bet or withdraw
                    </p>
                </div>

                <div className="surface-card rounded-2xl p-5">
                    <div className="mb-3 flex items-center justify-between gap-2">
                        <span className="grid h-9 w-9 place-items-center rounded-xl bg-amber-500/10 text-amber-500">
                            <WalletIcon className="h-4.5 w-4.5" />
                        </span>
                        <span className="rounded-full border border-amber-500/25 bg-amber-500/10 px-2 py-0.5 text-[8px] font-black uppercase tracking-widest text-amber-600 dark:text-amber-400">
                            Non-Withdrawable
                        </span>
                    </div>
                    <p className="text-[10px] font-black uppercase tracking-[0.18em] text-muted-foreground">Bonus Balance</p>
                    <p className="tabular mt-1 text-3xl font-black tracking-tight text-foreground">
                        GHS {wallet.bonusBalance.toFixed(2)}
                    </p>
                    <p className="mt-2 text-[10px] font-bold uppercase tracking-wider text-muted-foreground/70">
                        Wager bonus funds to convert to cash
                    </p>
                </div>

                <div className="surface-card rounded-2xl p-5">
                    <div className="mb-3 flex items-center justify-between gap-2">
                        <span className="grid h-9 w-9 place-items-center rounded-xl bg-muted text-muted-foreground">
                            <Clock className="h-4.5 w-4.5" />
                        </span>
                        <span className="rounded-full border border-border/60 bg-muted/40 px-2 py-0.5 text-[8px] font-black uppercase tracking-widest text-muted-foreground">
                            In-Transit
                        </span>
                    </div>
                    <p className="text-[10px] font-black uppercase tracking-[0.18em] text-muted-foreground">Locked Balance</p>
                    <p className="tabular mt-1 text-3xl font-black tracking-tight text-foreground">
                        GHS {wallet.lockedBalance.toFixed(2)}
                    </p>
                    <p className="mt-2 text-[10px] font-bold uppercase tracking-wider text-muted-foreground/70">
                        Funds pending withdrawal payout
                    </p>
                </div>
            </div>

            {/* Ledger */}
            <section className="overflow-hidden rounded-2xl border border-border/60 bg-card/40">
                <div className="flex items-center justify-between border-b border-border/50 px-4 py-3">
                    <h2 className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">
                        <Clock className="h-3.5 w-3.5" /> Recent Transactions
                    </h2>
                    <span className="tabular text-[10px] font-black text-muted-foreground/70">{transactions.length}</span>
                </div>

                {transactions.length > 0 ? (
                    <div className="divide-y divide-border/50">
                        {transactions.map((txn: any) => {
                            const isCredit = txn.type === 'deposit' || txn.type === 'bet_payout'
                            return (
                                <div key={txn.id} className="flex items-center justify-between gap-3 px-4 py-3.5">
                                    <div className="flex min-w-0 items-center gap-3">
                                        <div className={cn(
                                            "grid h-9 w-9 shrink-0 place-items-center rounded-xl",
                                            isCredit ? 'bg-emerald-500/10 text-emerald-500' : 'bg-red-500/10 text-red-500'
                                        )}>
                                            {txn.type === 'deposit' ? <ArrowUpRight className="h-4 w-4" /> :
                                                txn.type === 'bet_payout' ? <Trophy className="h-4 w-4" /> :
                                                    <CreditCard className="h-4 w-4" />}
                                        </div>
                                        <div className="min-w-0">
                                            <div className="flex items-center gap-2">
                                                <p className="truncate text-sm font-bold capitalize text-foreground">{txn.type.replace('_', ' ')}</p>
                                                <span className={cn(
                                                    "shrink-0 rounded border px-1.5 py-0.5 text-[8px] font-black uppercase",
                                                    txn.paymentStatus === 'completed' ? 'border-emerald-500/20 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' :
                                                        txn.paymentStatus === 'pending' ? 'border-amber-500/20 bg-amber-500/10 text-amber-600 dark:text-amber-400' :
                                                            'border-red-500/20 bg-red-500/10 text-red-500'
                                                )}>
                                                    {txn.paymentStatus || 'Pending'}
                                                </span>
                                            </div>
                                            <p className="mt-0.5 truncate text-[10px] font-bold uppercase tracking-tight text-muted-foreground/70">
                                                {new Date(txn.createdAt).toLocaleDateString('en-GB')} • Ref: {txn.id.slice(-6).toUpperCase()}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="shrink-0 text-right">
                                        <p className={cn(
                                            "tabular text-sm font-black",
                                            isCredit ? 'text-emerald-600 dark:text-emerald-400' : 'text-foreground'
                                        )}>
                                            {isCredit ? '+' : '-'} GHS {txn.amount.toFixed(2)}
                                        </p>
                                        <p className="tabular text-[10px] font-bold uppercase tracking-tighter text-muted-foreground/70">
                                            Bal: {txn.balanceAfter.toFixed(2)}
                                        </p>
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                ) : (
                    <div className="py-14 text-center">
                        <WalletIcon className="mx-auto mb-3 h-8 w-8 text-muted-foreground/40" />
                        <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">No transaction history available.</p>
                    </div>
                )}
            </section>
        </div>
    )
}
