"use client"

import { useState } from "react"
import Link from "next/link"
import {
    TrophyIcon,
    GiftIcon,
    PhoneIcon,
    CheckCircleIcon,
    FireIcon,
    ArrowRightIcon,
    BanknotesIcon,
    CalendarDaysIcon,
} from "@heroicons/react/24/solid"
import { submitRewardClaim } from "@/lib/rewards-actions"

type RewardWinner = {
    userId: string
    username: string
    winnings: number
    betsWon: number
    rank: number
    category: "weekly" | "all_time"
    claimed: boolean
    contact: string | null
}

const TAB_META = {
    weekly: {
        label: "This Week",
        listLabel: "Top 3 Winners · This Week",
        claimCopy: "Weekly payout reward — the three biggest winners this week each receive a prize from Khakhatry Data Hub.",
    },
    all_time: {
        label: "All Time",
        listLabel: "Top 3 Winners · All Time",
        claimCopy: "All-time payout reward — the three biggest QSTAKEbet winners each receive a prize from Khakhatry Data Hub.",
    },
} as const

export default function AwardsClient({
    winners,
    currentUserId,
}: {
    winners: RewardWinner[]
    currentUserId: string | null
}) {
    const [tab, setTab] = useState<"weekly" | "all_time">("weekly")
    const [contact, setContact] = useState("")
    const [claiming, setClaiming] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [success, setSuccess] = useState<string | null>(null)

    const eligibleWinners = winners.filter(w => w.category === tab)
    const myWin = currentUserId ? winners.find(w => w.userId === currentUserId && w.category === tab) : null

    const isLoggedIn = currentUserId !== null
    const meta = TAB_META[tab]

    const handleSubmit = async () => {
        if (!contact.trim()) {
            setError("Enter the number your reward should be sent to.")
            return
        }
        setClaiming(true)
        setError(null)
        setSuccess(null)

        const res = await submitRewardClaim(tab, contact)
        setClaiming(false)

        if (res.success) {
            setSuccess(res.message || "Number submitted!")
            setContact("")
        } else {
            setError(res.error || "Failed to submit your number.")
        }
    }

    const medalStyle = (rank: number) => {
        if (rank === 1) return "bg-amber-500 text-slate-950"
        if (rank === 2) return "bg-slate-300 text-slate-900"
        return "bg-amber-700 text-white"
    }

    return (
        <div className="mx-auto flex max-w-3xl flex-col gap-5 px-4 py-6 md:py-8">
            {/* Header */}
            <section className="relative overflow-hidden rounded-3xl border border-border/60 bg-card/50 p-5 md:p-7">
                <div className="pointer-events-none absolute -right-16 -top-20 h-48 w-48 rounded-full bg-primary/10 blur-3xl" />
                <div className="relative z-10">
                    <div className="mb-2 flex items-center gap-2">
                        <span className="brand-gradient grid h-8 w-8 place-items-center rounded-xl text-white shadow-lg shadow-primary/25">
                            <GiftIcon className="h-4 w-4" />
                        </span>
                        <span className="text-[10px] font-black uppercase tracking-[0.2em] brand-text">QSTAKEbet · Promotions &amp; Rewards</span>
                    </div>
                    <h1 className="font-russo text-2xl uppercase tracking-tight text-foreground md:text-3xl">Rewards Hub</h1>
                    <p className="mt-1 max-w-xl text-sm text-muted-foreground">
                        The biggest winners on the board. Submit your number and the Khakhatry Data Hub team will reach out to deliver your prize.
                    </p>
                </div>
            </section>

            {/* Tabs */}
            <div className="flex gap-1 rounded-2xl border border-border/60 bg-card/40 p-1.5">
                {(Object.keys(TAB_META) as Array<keyof typeof TAB_META>).map((key) => (
                    <button
                        key={key}
                        onClick={() => { setTab(key); setError(null); setSuccess(null) }}
                        className={`flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl py-3 text-xs font-black uppercase tracking-wider transition-standard ${
                            tab === key
                                ? "brand-gradient text-white shadow-lg shadow-primary/25"
                                : "text-muted-foreground hover:text-foreground"
                        }`}
                    >
                        {key === "weekly"
                            ? <CalendarDaysIcon className="h-4 w-4 shrink-0" />
                            : <TrophyIcon className="h-4 w-4 shrink-0" />}
                        {TAB_META[key].label}
                    </button>
                ))}
            </div>

            {/* Winner list */}
            <section className="overflow-hidden rounded-2xl border border-border/60 bg-card/40">
                <div className="flex items-center justify-between border-b border-border/50 bg-muted px-6 py-4">
                    <span className="text-[10px] font-black uppercase tracking-wider text-muted-foreground">
                        {meta.listLabel}
                    </span>
                    <span className="text-[10px] font-black uppercase tracking-wider text-amber-500">
                        {eligibleWinners.filter(w => w.claimed).length}/3 Claimed
                    </span>
                </div>

                <div className="divide-y divide-border/50">
                    {eligibleWinners.length > 0 ? (
                        eligibleWinners.map(w => {
                            const isMe = currentUserId === w.userId
                            return (
                                <div key={`${w.category}-${w.rank}`} className="flex items-center gap-4 px-6 py-4">
                                    <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm font-black ${medalStyle(w.rank)}`}>
                                        {w.rank}
                                    </span>
                                    <div className="min-w-0 flex-1">
                                        <div className="flex items-center gap-2 truncate text-sm font-extrabold text-foreground">
                                            {w.username}
                                            {isMe && (
                                                <span className="rounded-full border border-primary/25 bg-primary/10 px-2 py-0.5 text-[9px] font-black uppercase text-primary">You</span>
                                            )}
                                        </div>
                                        <div className="mt-0.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                                            {w.betsWon} winning bet{w.betsWon === 1 ? "" : "s"}
                                        </div>
                                    </div>
                                    <div className="shrink-0 text-right">
                                        <p className="tabular text-sm font-black text-emerald-600 dark:text-emerald-400">
                                            GHS {w.winnings.toFixed(2)}
                                        </p>
                                        <p className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">won</p>
                                    </div>
                                    {w.claimed ? (
                                        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1.5 text-[10px] font-black uppercase text-emerald-500">
                                            <CheckCircleIcon className="h-3.5 w-3.5" /> Submitted
                                        </span>
                                    ) : isMe ? (
                                        <span className="shrink-0 rounded-full border border-amber-500/25 bg-amber-500/10 px-3 py-1.5 text-[10px] font-black uppercase text-amber-500">
                                            Your Reward
                                        </span>
                                    ) : (
                                        <span className="shrink-0 rounded-full border border-border/50 px-3 py-1.5 text-[10px] font-black uppercase text-muted-foreground">
                                            Awaiting
                                        </span>
                                    )}
                                </div>
                            )
                        })
                    ) : (
                        <div className="py-14 text-center text-sm text-muted-foreground">
                            <FireIcon className="mx-auto mb-2 h-8 w-8 text-muted-foreground/50" />
                            No winners recorded yet. Win a bet to make the board.
                        </div>
                    )}
                </div>
            </section>

            {/* Claim form */}
            <section className="rounded-2xl border border-border/60 bg-card/40 p-5 md:p-6">
                <h2 className="mb-1 font-russo text-lg font-black uppercase tracking-tight text-foreground">
                    Submit Your Number
                </h2>
                <p className="mb-5 text-xs text-muted-foreground">{meta.claimCopy}</p>

                {!isLoggedIn ? (
                    <div className="flex flex-col items-center gap-4 rounded-2xl border border-primary/25 bg-primary/10 p-5 sm:flex-row">
                        <div className="flex-1">
                            <p className="text-sm font-bold text-foreground">Want to claim a reward?</p>
                            <p className="mt-1 text-xs text-muted-foreground">Log in so the system can verify you as a winner.</p>
                        </div>
                        <Link
                            href="/auth/login?callbackUrl=/awards"
                            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-primary px-5 py-2.5 text-xs font-black uppercase tracking-wider text-white transition-standard hover:bg-primary/90"
                        >
                            Log in <ArrowRightIcon className="h-3.5 w-3.5" />
                        </Link>
                    </div>
                ) : !myWin ? (
                    <div className="flex items-center gap-3 rounded-2xl border border-border bg-muted/50 p-5">
                        <BanknotesIcon className="h-5 w-5 shrink-0 text-muted-foreground" />
                        <p className="text-sm text-muted-foreground">
                            You are not on the {meta.label.toLowerCase()} top-3 winners list. Keep betting to climb the board.
                        </p>
                    </div>
                ) : myWin.claimed ? (
                    <div className="flex items-start gap-3 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-5">
                        <CheckCircleIcon className="mt-0.5 h-5 w-5 shrink-0 text-emerald-500" />
                        <div>
                            <p className="text-sm font-bold text-emerald-500">Number submitted</p>
                            <p className="mt-1 text-xs text-muted-foreground">
                                You claimed with <span className="font-bold text-foreground">{myWin.contact}</span>. Khakhatry Data Hub will reach out to deliver your reward.
                            </p>
                        </div>
                    </div>
                ) : (
                    <div>
                        {error && (
                            <div className="mb-4 rounded-xl border border-red-500/50 bg-red-500/10 p-4 text-sm font-semibold text-red-500">
                                {error}
                            </div>
                        )}
                        {success && (
                            <div className="mb-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm font-bold text-emerald-600 dark:text-emerald-400">
                                {success}
                            </div>
                        )}

                        <label className="mb-2 block text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                            Contact Number (WhatsApp / Mobile Money)
                        </label>
                        <div className="flex flex-col gap-3 sm:flex-row">
                            <div className="relative flex-1">
                                <PhoneIcon className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                <input
                                    type="tel"
                                    value={contact}
                                    onChange={(e) => setContact(e.target.value)}
                                    placeholder="e.g. 020 000 0000"
                                    className="w-full rounded-xl border border-input bg-background py-3 pl-10 pr-4 text-sm placeholder:text-muted-foreground focus:border-primary/60 focus:outline-none"
                                />
                            </div>
                            <button
                                onClick={handleSubmit}
                                disabled={claiming}
                                className={`inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl px-6 py-3 text-xs font-black uppercase tracking-wider transition-standard ${
                                    claiming
                                        ? "cursor-not-allowed bg-muted text-muted-foreground"
                                        : "bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/20 hover:-translate-y-0.5 hover:bg-amber-400"
                                }`}
                            >
                                <GiftIcon className="h-4 w-4" />
                                {claiming ? "Submitting..." : "Claim My Reward"}
                            </button>
                        </div>
                        <p className="mt-3 text-[10px] text-muted-foreground">
                            Your reward (Rank #{myWin.rank} · GHS {myWin.winnings.toFixed(2)} won) will be delivered by the Khakhatry Data Hub team to this number.
                        </p>
                    </div>
                )}
            </section>
        </div>
    )
}
