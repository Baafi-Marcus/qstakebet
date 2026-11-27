"use client"

import { useState } from "react"
import Link from "next/link"
import { TrophyIcon, GiftIcon, PhoneIcon, CheckCircleIcon, FireIcon, ArrowRightIcon } from "@heroicons/react/24/solid"
import { submitAwardClaim } from "@/lib/fantasy-actions"

type AwardWinner = {
    userId: string
    username: string
    points: number
    rank: number
    category: "grand_final" | "overall"
    claimed: boolean
    contact: string | null
}

export default function AwardsClient({
    winners,
    currentUserId,
}: {
    winners: AwardWinner[]
    currentUserId: string | null
}) {
    const [tab, setTab] = useState<"grand_final" | "overall">("grand_final")
    const [contact, setContact] = useState("")
    const [claiming, setClaiming] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [success, setSuccess] = useState<string | null>(null)

    const eligibleWinners = winners.filter(w => w.category === tab)
    const myWin = currentUserId ? winners.find(w => w.userId === currentUserId && w.category === tab) : null

    const isLoggedIn = currentUserId !== null
    const canClaim = isLoggedIn && !!myWin && !myWin.claimed

    const handleSubmit = async () => {
        if (!contact.trim()) {
            setError("Enter the number your reward should be sent to.")
            return
        }
        setClaiming(true)
        setError(null)
        setSuccess(null)

        const res = await submitAwardClaim(tab, contact)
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
                        Our champions — submit your number and the Khakhatry Data Hub team will reach out to deliver your prize.
                    </p>
                </div>
            </section>

            {/* Tabs */}
            <div className="flex gap-1 rounded-2xl border border-border/60 bg-card/40 p-1.5">
                <button
                    onClick={() => { setTab("grand_final"); setError(null); setSuccess(null) }}
                    className={`flex-1 py-3 rounded-xl text-xs font-black uppercase tracking-wider transition-standard flex items-center justify-center gap-2 cursor-pointer ${
                        tab === "grand_final"
                            ? "brand-gradient text-white shadow-lg shadow-primary/25"
                            : "text-muted-foreground hover:text-foreground"
                    }`}
                >
                    <TrophyIcon className="h-4 w-4 shrink-0" /> Grand Final
                </button>
                <button
                    onClick={() => { setTab("overall"); setError(null); setSuccess(null) }}
                    className={`flex-1 py-3 rounded-xl text-xs font-black uppercase tracking-wider transition-standard flex items-center justify-center gap-2 cursor-pointer ${
                        tab === "overall"
                            ? "brand-gradient text-white shadow-lg shadow-primary/25"
                            : "text-muted-foreground hover:text-foreground"
                    }`}
                >
                    <TrophyIcon className="h-4 w-4 shrink-0" /> Overall Leaderboard
                </button>
            </div>

            {/* Winner list */}
            <section className="overflow-hidden rounded-2xl border border-border/60 bg-card/40">
                <div className="px-6 py-4 bg-muted border-b border-border/50 flex items-center justify-between">
                    <span className="text-[10px] font-black uppercase text-muted-foreground tracking-wider">
                        {tab === "grand_final" ? "Grand Final Predictor · Top 3" : "Overall Standings · Top 3"}
                    </span>
                    <span className="text-[10px] font-black uppercase text-amber-500 tracking-wider">
                        {eligibleWinners.length}/3 Claimed
                    </span>
                </div>

                <div className="divide-y divide-border/50">
                    {eligibleWinners.length > 0 ? (
                        eligibleWinners.map(w => {
                            const isMe = currentUserId === w.userId
                            return (
                                <div key={`${w.category}-${w.rank}`} className="px-6 py-4 flex items-center gap-4">
                                    <span className={`shrink-0 w-9 h-9 rounded-xl flex items-center justify-center text-sm font-black ${medalStyle(w.rank)}`}>
                                        {w.rank}
                                    </span>
                                    <div className="min-w-0 flex-1">
                                        <div className="font-extrabold text-sm text-foreground truncate flex items-center gap-2">
                                            {w.username}
                                            {isMe && (
                                                <span className="text-[9px] font-black uppercase text-primary bg-primary/10 border border-primary/25 px-2 py-0.5 rounded-full">You</span>
                                            )}
                                        </div>
                                        <div className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider mt-0.5">
                                            {w.points} pts
                                        </div>
                                    </div>
                                    {w.claimed ? (
                                        <span className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase text-emerald-500 bg-emerald-500/10 border border-emerald-500/25 px-3 py-1.5 rounded-full shrink-0">
                                            <CheckCircleIcon className="h-3.5 w-3.5" /> Submitted
                                        </span>
                                    ) : isMe ? (
                                        <span className="text-[10px] font-black uppercase text-amber-500 bg-amber-500/10 border border-amber-500/25 px-3 py-1.5 rounded-full shrink-0">
                                            Your Reward
                                        </span>
                                    ) : (
                                        <span className="text-[10px] font-black uppercase text-muted-foreground px-3 py-1.5 rounded-full border border-border/50 shrink-0">
                                            Awaiting
                                        </span>
                                    )}
                                </div>
                            )
                        })
                    ) : (
                        <div className="py-14 text-center text-muted-foreground text-sm">
                            <FireIcon className="h-8 w-8 text-muted-foreground/50 mx-auto mb-2" />
                            No winners recorded yet.
                        </div>
                    )}
                </div>
            </section>

            {/* Claim form */}
            <section className="rounded-2xl border border-border/60 bg-card/40 p-5 md:p-6">
                <h2 className="text-lg font-black font-russo uppercase tracking-tight text-foreground mb-1">
                    Submit Your Number
                </h2>
                <p className="text-muted-foreground text-xs mb-5">
                    {tab === "grand_final"
                        ? "Grand Final Predictor reward — top 3 scorers each receive a prize from Khakhatry Data Hub."
                        : "Overall leaderboard reward — top 3 scorers each receive a prize from Khakhatry Data Hub."}
                </p>

                {!isLoggedIn ? (
                    <div className="bg-primary/10 border border-primary/25 rounded-2xl p-5 flex flex-col sm:flex-row items-center gap-4">
                        <div className="flex-1">
                            <p className="font-bold text-foreground text-sm">Want to claim a reward?</p>
                            <p className="text-muted-foreground text-xs mt-1">Log in so the system can verify you as a winner.</p>
                        </div>
                        <Link
                            href="/auth/login?callbackUrl=/awards"
                            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-primary hover:bg-primary/90 text-white font-black text-xs uppercase tracking-wider transition-standard shrink-0"
                        >
                            Log in <ArrowRightIcon className="h-3.5 w-3.5" />
                        </Link>
                    </div>
                ) : !myWin ? (
                    <div className="bg-muted/50 border border-border rounded-2xl p-5 flex items-center gap-3">
                        <TrophyIcon className="h-5 w-5 text-muted-foreground shrink-0" />
                        <p className="text-sm text-muted-foreground">
                            You are not on the {tab === "grand_final" ? "Grand Final" : "Overall"} top-3 winners list. Keep playing next season!
                        </p>
                    </div>
                ) : myWin.claimed ? (
                    <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-2xl p-5 flex items-start gap-3">
                        <CheckCircleIcon className="h-5 w-5 text-emerald-500 mt-0.5 shrink-0" />
                        <div>
                            <p className="font-bold text-emerald-500 text-sm">Number submitted</p>
                            <p className="text-muted-foreground text-xs mt-1">You claimed with <span className="font-bold text-foreground">{myWin.contact}</span>. Khakhatry Data Hub will reach out to deliver your reward.</p>
                        </div>
                    </div>
                ) : (
                    <div>
                        {error && (
                            <div className="bg-red-500/10 border border-red-500/50 p-4 rounded-xl text-red-400 text-sm font-semibold mb-4">
                                {error}
                            </div>
                        )}
                        {success && (
                            <div className="bg-emerald-500/10 border border-emerald-500/30 p-4 rounded-xl text-emerald-400 text-sm font-bold mb-4">
                                {success}
                            </div>
                        )}

                        <label className="block text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-2">
                            Contact Number (WhatsApp / Mobile Money)
                        </label>
                        <div className="flex flex-col sm:flex-row gap-3">
                            <div className="relative flex-1">
                                <PhoneIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                <input
                                    type="tel"
                                    value={contact}
                                    onChange={(e) => setContact(e.target.value)}
                                    placeholder="e.g. 020 000 0000"
                                    className="w-full pl-10 pr-4 py-3 rounded-xl bg-background border border-input text-sm placeholder-muted-foreground focus:outline-none focus:border-primary/60"
                                />
                            </div>
                            <button
                                onClick={handleSubmit}
                                disabled={claiming}
                                className={`px-6 py-3 rounded-xl font-black text-xs uppercase tracking-wider transition-standard inline-flex items-center justify-center gap-2 cursor-pointer ${
                                    claiming
                                        ? "bg-muted text-muted-foreground cursor-not-allowed"
                                        : "bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-lg shadow-amber-500/20 hover:-translate-y-0.5"
                                }`}
                            >
                                <GiftIcon className="h-4 w-4" />
                                {claiming ? "Submitting..." : "Claim My Reward"}
                            </button>
                        </div>
                        <p className="text-[10px] text-muted-foreground mt-3">
                            Your reward (Rank #{myWin.rank}) will be delivered by the Khakhatry Data Hub team to this number.
                        </p>
                    </div>
                )}
            </section>
        </div>
    )
}