"use client"

import { useState, useEffect, useMemo } from "react"
import { History, Loader2, ArrowLeft, Layers } from "lucide-react"
import { getUserBetsWithDetails } from "@/lib/user-actions"
import { cn } from "@/lib/utils"
import Link from "next/link"
import { BetTicket } from "@/components/account/BetTicket"

export default function BetsPage() {
    const [loading, setLoading] = useState(true)
    const [bets, setBets] = useState<any[]>([])
    const [activeTab, setActiveTab] = useState<'open' | 'history'>('open')
    const [filter, setFilter] = useState<'all' | 'live'>('all')

    useEffect(() => {
        const fetchBets = async () => {
            const res = await getUserBetsWithDetails()
            if (res.success) setBets(res.bets || [])
            setLoading(false)
        }
        fetchBets()
    }, [])

    const counts = useMemo(() => {
        return {
            open: bets.filter(b => b.status === 'pending').length,
            history: bets.filter(b => ['won', 'lost', 'void'].includes(b.status)).length
        }
    }, [bets])

    const filteredBets = useMemo(() => {
        const base = bets.filter(b => {
            if (activeTab === 'open') return b.status === 'pending'
            return ['won', 'lost', 'void'].includes(b.status)
        })

        if (activeTab === 'open' && filter === 'live') {
            return base.filter(b => (b.selections as any[]).some(s => s.currentMatch?.isLive))
        }

        return base
    }, [bets, activeTab, filter])

    if (loading) return (
        <div className="flex min-h-[400px] flex-col items-center justify-center space-y-4">
            <div className="relative">
                <div className="h-12 w-12 animate-spin rounded-full border-4 border-primary/20 border-t-primary" />
                <Layers className="absolute left-1/2 top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 text-primary" />
            </div>
            <p className="animate-pulse text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Syncing your tickets...</p>
        </div>
    )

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
                    <h1 className="font-russo text-2xl uppercase leading-tight tracking-tight text-foreground md:text-3xl">My Bets</h1>
                    <p className="text-xs text-muted-foreground md:text-sm">Track open tickets and settled results</p>
                </div>
            </div>

            {/* Tabs */}
            <div className="flex w-full gap-1 rounded-2xl border border-border/60 bg-card/40 p-1.5 sm:max-w-md">
                <button
                    onClick={() => setActiveTab('open')}
                    className={cn(
                        "flex flex-1 items-center justify-center gap-2 rounded-xl py-2.5 text-[10px] font-black uppercase tracking-wider transition-all",
                        activeTab === 'open'
                            ? "brand-gradient text-white shadow-lg shadow-primary/25"
                            : "text-muted-foreground hover:text-foreground"
                    )}
                >
                    <span>Open Bets</span>
                    <span className={cn(
                        "tabular rounded-md px-1.5 py-0.5 text-[9px]",
                        activeTab === 'open' ? "bg-white/20 text-white" : "bg-muted text-muted-foreground"
                    )}>
                        {counts.open}
                    </span>
                </button>
                <button
                    onClick={() => setActiveTab('history')}
                    className={cn(
                        "flex flex-1 items-center justify-center gap-2 rounded-xl py-2.5 text-[10px] font-black uppercase tracking-wider transition-all",
                        activeTab === 'history'
                            ? "brand-gradient text-white shadow-lg shadow-primary/25"
                            : "text-muted-foreground hover:text-foreground"
                    )}
                >
                    <span>Bet History</span>
                    <span className={cn(
                        "tabular rounded-md px-1.5 py-0.5 text-[9px]",
                        activeTab === 'history' ? "bg-white/20 text-white" : "bg-muted text-muted-foreground"
                    )}>
                        {counts.history}
                    </span>
                </button>
            </div>

            {/* Live filter */}
            {activeTab === 'open' && (
                <div className="flex items-center gap-2">
                    {([
                        { id: 'all', label: 'All Bets' },
                        { id: 'live', label: 'Live Only' }
                    ] as const).map((option) => (
                        <button
                            key={option.id}
                            onClick={() => setFilter(option.id)}
                            className={cn(
                                "rounded-full border px-3.5 py-1.5 text-[10px] font-black uppercase tracking-widest transition-standard",
                                filter === option.id
                                    ? "border-primary/40 bg-primary/10 text-primary"
                                    : "border-border/60 bg-card/40 text-muted-foreground hover:text-foreground"
                            )}
                        >
                            {option.label}
                        </button>
                    ))}
                </div>
            )}

            {/* Tickets */}
            {filteredBets.length > 0 ? (
                <div className="space-y-4">
                    {filteredBets.map((bet) => (
                        <BetTicket
                            key={bet.id}
                            bet={bet}
                            isHistory={activeTab === 'history'}
                        />
                    ))}
                </div>
            ) : (
                <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-border/60 bg-card/30 px-6 py-20 text-center">
                    <div className="mb-5 grid h-14 w-14 place-items-center rounded-2xl border border-border/60 bg-card">
                        <History className="h-7 w-7 text-muted-foreground/60" />
                    </div>
                    <h3 className="mb-1 text-lg font-black uppercase tracking-tight text-foreground">No tickets found</h3>
                    <p className="max-w-[240px] text-[10px] font-bold uppercase leading-relaxed tracking-widest text-muted-foreground">
                        {activeTab === 'open'
                            ? 'You have no active bets. Start playing to see your tickets here.'
                            : 'Your betting history is currently empty.'}
                    </p>
                    <Link
                        href="/"
                        className="brand-gradient mt-6 rounded-xl px-5 py-3 text-[10px] font-black uppercase tracking-widest text-white shadow-lg shadow-primary/25 transition-standard hover:-translate-y-0.5"
                    >
                        Explore Markets
                    </Link>
                </div>
            )}

            <p className="text-center text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60">
                All times are in local time (GMT)
            </p>
        </div>
    )
}
