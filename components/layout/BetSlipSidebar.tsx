"use client"

import React from "react"
import { cn, getSelectionDisplay } from "@/lib/utils"
import { BetSlipContext } from "@/lib/store/context"
import { X, Loader2, Trash2, ChevronDown, Trophy, Target, Timer, Lightbulb, Activity, Gift } from "lucide-react"
import { BookingSuccessModal } from "@/components/ui/BookingSuccessModal"
import { useSession } from "next-auth/react"
import Link from "next/link"
import { bets } from "@/lib/db/schema"
import { GiftSelectionModal } from "@/components/ui/GiftSelectionModal"
import { placeBet, bookBet, loadBookedBet } from "@/lib/bet-actions"
import { FINANCE_LIMITS, MULTI_BONUS } from "@/lib/constants"

export function BetSlipSidebar() {
    const [isProcessing, setIsProcessing] = React.useState(false)
    const [bookingCode, setBookingCode] = React.useState("")
    const [isBooking, setIsBooking] = React.useState(false)
    const [bookedCodeResult, setBookedCodeResult] = React.useState<string | null>(null)
    const [error, setError] = React.useState("")
    const [wallet, setWallet] = React.useState<{ balance: number, bonusBalance: number } | null>(null)
    const [gifts, setGifts] = React.useState<any[]>([])
    const [betMode, setBetMode] = React.useState<'single' | 'multiple' | 'system'>('single')
    const [userBets, setUserBets] = React.useState<typeof bets.$inferSelect[]>([])
    const [showGiftModal, setShowGiftModal] = React.useState(false)
    const [isSuccess, setIsSuccess] = React.useState(false)
    const [lastBetId, setLastBetId] = React.useState<string | null>(null)
    const { status } = useSession()
    const context = React.useContext(BetSlipContext)
    const bookingInputRef = React.useRef<HTMLInputElement>(null)

    const selections = React.useMemo(() => context?.selections || [], [context?.selections])
    const removeSelection = context?.removeSelection || (() => { })
    const clearSlip = context?.clearSlip || (() => { })
    const stake = context?.stake || 1
    const setStake = context?.setStake || (() => { })
    const updateSelectionStake = context?.updateSelectionStake || (() => { })
    const isOpen = context?.isOpen || false
    const closeSlip = context?.closeSlip || (() => { })
    const useBonus = context?.useBonus || false
    const setUseBonus = context?.setUseBonus || (() => { })
    const bonusId = context?.bonusId
    const setBonusId = context?.setBonusId || (() => { })
    const bonusAmount = context?.bonusAmount || 0
    const setBonusAmount = context?.setBonusAmount || (() => { })
    const addSelection = context?.addSelection || (() => { })

    // Helper for sport icons
    const getSportIcon = (sport?: string) => {
        switch (sport?.toLowerCase()) {
            case 'football': return <Trophy className="h-4 w-4 text-white" />
            case 'basketball': return <Target className="h-4 w-4 text-white" />
            case 'volleyball': return <Trophy className="h-4 w-4 text-white" />
            case 'athletics': return <Timer className="h-4 w-4 text-white" />
            case 'quiz': return <Lightbulb className="h-4 w-4 text-white" />
            default: return <Activity className="h-4 w-4 text-white" />
        }
    }

    // Fetch wallet, gifts and bets
    React.useEffect(() => {
        if (isOpen) {
            import("@/lib/wallet-actions").then(m => {
                m.getUserWalletBalance().then(w => setWallet(w))
            })
            import("@/lib/user-actions").then(m => {
                m.getUserGifts().then(res => {
                    if (res.success) setGifts(res.gifts)
                })
            })
            fetch("/api/user/bets").then(res => res.json()).then(data => {
                if (data.success) setUserBets(data.bets)
            }).catch(_err => console.error("Failed to fetch bets"))

            // Focus booking input if empty
            if (selections.length === 0) {
                setTimeout(() => {
                    bookingInputRef.current?.focus()
                }, 400)
            }
        }
    }, [isOpen, selections.length])

    const hasOutright = selections.some(s => s.marketName === "Tournament Winner" || s.marketName === "Outright Winner")

    React.useEffect(() => {
        if (hasOutright && betMode !== 'single') {
            setBetMode('single')
        }
    }, [hasOutright, betMode])

    // Listen for global open-betslip event
    React.useEffect(() => {
        const toggleSlip = context?.toggleSlip;
        const currentIsOpen = context?.isOpen;
        const handleOpen = () => {
            if (toggleSlip && !currentIsOpen) {
                toggleSlip();
            }
        };
        window.addEventListener('open-betslip', handleOpen);
        return () => window.removeEventListener('open-betslip', handleOpen);
    }, [context?.toggleSlip, context?.isOpen]);

    // Sync bonusAmount with totalStake to ensure we don't try to use more bonus than stake
    React.useEffect(() => {
        if (useBonus && bonusId) {
            const gift = gifts.find(g => g.id === bonusId)
            const currentTotalStake = betMode === 'single'
                ? selections.reduce((acc, s) => acc + (s.stake || stake), 0)
                : stake
            if (gift && context?.setBonusAmount) {
                context.setBonusAmount(Math.min(gift.amount, currentTotalStake))
            }
        }
    }, [selections, stake, useBonus, bonusId, gifts, betMode, context?.setBonusAmount])

    const handleLoadBooking = async () => {
        if (!bookingCode) return
        setIsProcessing(true)
        setError("")
        try {
            const res = await loadBookedBet(bookingCode)
            if (res.success && res.selections) {
                const now = Math.floor(Date.now() / 60000);
                const validSelections = res.selections.filter((sel: any) => {
                    // Check if finished
                    if (sel.matchStatus === 'finished' || sel.matchStatus === 'cancelled') return false;

                    // Check virtual expiration
                    if (sel.matchId.startsWith('vmt-') || sel.matchId.startsWith('vr-')) {
                        const roundId = parseInt(sel.matchId.split('-')[1]);
                        if (roundId < now) return false;
                    }
                    return true;
                });

                if (validSelections.length === 0) {
                    setError("All matches in this code have already finished or expired.")
                } else {
                    if (validSelections.length < res.selections.length) {
                        setError(`Loaded ${validSelections.length} active selections. ${res.selections.length - validSelections.length} finished games were skipped.`)
                    }
                    // Add selections to context
                    validSelections.forEach((sel: any) => {
                        addSelection(sel)
                    })
                    setBookingCode("")
                }
            } else {
                setError(res.error || "Invalid code")
            }
        } catch (_err) {
            setError("Failed to load code")
        } finally {
            setIsProcessing(false)
        }
    }

    const handleBookBet = async () => {
        if (!selections.length) return
        setIsBooking(true)
        setError("")
        try {
            const res = await bookBet(selections as any)
            if (res.success && res.code) {
                setBookedCodeResult(res.code)
                closeSlip() // Close the sidebar so modal is centered visible
            } else {
                setError(res.error || "Failed to book")
            }
        } catch (_err) {
            setError("System error booking bet")
        } finally {
            setIsBooking(false)
        }
    }

    const totalOdds = selections.reduce((acc, curr) => {
        // Only include active games in odds
        if ((curr as any).matchStatus === 'finished') return acc
        return acc * curr.odds
    }, 1)

    const calculatePotentialWin = () => {
        if (betMode === 'single') {
            return selections.reduce((acc, s) => {
                // Don't count finished selections in win
                if ((s as any).matchStatus === 'finished') return acc
                const sStake = s.stake || stake
                return acc + (sStake * s.odds)
            }, 0)
        }

        // Multiples: only if all games are active (checked in buttons later)
        return stake * totalOdds
    }

    const totalStake = betMode === 'single'
        ? selections.reduce((acc, s) => acc + (s.stake || stake), 0)
        : stake

    const potentialWin = calculatePotentialWin()

    // NEW: Bonus Calculation logic
    const getBonusDetails = () => {
        if (betMode !== 'multiple' || selections.length < MULTI_BONUS.MIN_SELECTIONS) {
            return { bonusPct: 0, bonusAmount: 0, cappedBonus: 0 };
        }

        const count = selections.length;
        let bonusPct = 0;

        Object.entries(MULTI_BONUS.SCALING)
            .sort((a, b) => Number(b[0]) - Number(a[0]))
            .some(([threshold, percent]) => {
                if (count >= Number(threshold)) {
                    bonusPct = Number(percent);
                    return true;
                }
                return false;
            });

        const baseWin = potentialWin;
        const bonusAmount = baseWin * (bonusPct / 100);
        const cappedBonus = Math.min(bonusAmount, MULTI_BONUS.MAX_BONUS_AMOUNT_CAP);

        return { bonusPct, bonusAmount, cappedBonus };
    };

    const { cappedBonus } = getBonusDetails();
    const totalPotential = potentialWin + cappedBonus;

    // Conditional balance logic: Real only by default, includes bonus if useBonus is true
    const relevantBalance = wallet ? (useBonus ? wallet.balance + bonusAmount : wallet.balance) : 0
    const isInsufficient = totalStake > relevantBalance

    // GIFT RULE: If using a gift, winnings = (Stake * Odds) - Stake (Profit Only)
    const finalPotentialWin = useBonus
        ? Math.max(0, totalPotential - totalStake)
        : totalPotential;

    return (
        <>
            {/* Overlay */}
            <div
                className={cn(
                    "fixed inset-0 bg-black/60 backdrop-blur-sm z-[80] transition-opacity duration-300",
                    isOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
                )}
                onClick={closeSlip}
            />

            {/* Betslip Sidebar */}
            <div
                className={cn(
                    "fixed z-[150] flex flex-col overflow-hidden border-border/60 bg-background shadow-2xl transition-all duration-500 ease-[cubic-bezier(0.23,1,0.32,1)]",
                    // Mobile: Bottom sheet
                    "bottom-0 left-0 right-0 h-[94dvh] rounded-t-3xl border-t",
                    isOpen ? "translate-y-0" : "translate-y-full",
                    // Desktop: Right sidebar
                    "lg:top-0 lg:bottom-0 lg:right-0 lg:left-auto lg:h-screen lg:w-[420px] lg:rounded-none lg:translate-y-0",
                    isOpen ? "lg:translate-x-0" : "lg:translate-x-full"
                )}
                onClick={(e) => e.stopPropagation()}
            >
                {/* Collapse Handle (Mobile) */}
                <div className="flex justify-center pb-1 pt-2.5 lg:hidden">
                    <div className="h-1 w-10 rounded-full bg-border" />
                </div>

                {/* Header with Badge */}
                <div className="border-b border-border/60 bg-background/95 px-4 pb-3 pt-1">
                    <div className="mb-2 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            {/* Selection Count Badge */}
                            <div className="brand-gradient grid h-8 min-w-8 place-items-center rounded-lg px-2 shadow-lg shadow-primary/25">
                                <span className="text-sm font-black text-white">{selections.length}</span>
                            </div>

                            {/* REAL Badge (no toggle) */}
                            <div className="flex h-8 items-center overflow-hidden rounded-lg border border-border/60 bg-muted/40">
                                <span className="px-3 text-[11px] font-black uppercase tracking-wider text-foreground">Bet slip</span>
                                {status === "authenticated" && (
                                    <Link
                                        href="/account/wallet"
                                        onClick={closeSlip}
                                        className="flex h-full items-center border-l border-border/60 bg-primary/10 px-3 text-[10px] font-black uppercase text-primary transition-colors hover:bg-primary/20"
                                    >
                                        Deposit
                                    </Link>
                                )}
                            </div>
                        </div>

                        {/* Close Button */}
                        <button
                            onClick={closeSlip}
                            aria-label="Close bet slip"
                            className="grid h-8 w-8 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground"
                        >
                            <ChevronDown className="h-5 w-5" />
                        </button>
                    </div>

                    {/* Remove All Button */}
                    <div className="flex items-center">
                        <button
                            onClick={clearSlip}
                            className="flex items-center gap-1.5 text-[11px] font-bold text-muted-foreground transition-colors hover:text-red-500"
                        >
                            <Trash2 className="h-3.5 w-3.5" />
                            Remove all
                        </button>
                    </div>
                </div>

                {/* Bet Mode Tabs (Single/Multiple) */}
                <div className="grid grid-cols-2 gap-0 border-b border-border/60 bg-muted/30">
                    {(['single', 'multiple'] as const).map((mode) => (
                        <button
                            key={mode}
                            onClick={() => !(mode === 'multiple' && hasOutright) && setBetMode(mode)}
                            disabled={mode === 'multiple' && hasOutright}
                            className={cn(
                                "border-b-2 py-3 text-[11px] font-black uppercase tracking-wider transition-all",
                                betMode === mode
                                    ? "border-primary bg-card text-foreground"
                                    : "border-transparent text-muted-foreground hover:text-foreground",
                                mode === 'multiple' && hasOutright && "opacity-30 cursor-not-allowed"
                            )}
                        >
                            {mode}
                            {mode === 'multiple' && hasOutright && (
                                <span className="block text-[7px] font-black text-red-500">Singles Only</span>
                            )}
                        </button>
                    ))}
                </div>

                {/* Booking Code Section - Hide if selections are present */}
                {selections.length === 0 && (
                    <div className="bg-slate-800/30 px-4 py-4 border-b border-slate-800">
                        <div className="flex items-center gap-2 mb-2 text-slate-300">
                            <span className="text-sm font-bold">Please insert booking code</span>
                            <Activity className="h-3 w-3 opacity-50" />
                        </div>
                        <div className="flex gap-0 rounded-lg overflow-hidden border border-slate-700 focus-within:border-green-500 transition-all">
                            <input
                                ref={bookingInputRef}
                                type="text"
                                placeholder="Booking Code"
                                value={bookingCode}
                                onChange={(e) => setBookingCode(e.target.value.toUpperCase())}
                                onKeyPress={(e) => e.key === 'Enter' && handleLoadBooking()}
                                className="flex-1 bg-slate-800/50 px-3 py-2 text-sm text-white placeholder:text-slate-600 outline-none uppercase font-mono tracking-wider"
                            />
                            <button
                                onClick={handleLoadBooking}
                                disabled={isProcessing || !bookingCode}
                                className="bg-slate-700 hover:bg-slate-600 px-6 py-2 text-sm font-bold text-slate-300 transition-all disabled:opacity-50 flex items-center justify-center min-w-[80px]"
                            >
                                {isProcessing ? <Loader2 className="h-4 w-4 animate-spin" /> : "Load"}
                            </button>
                        </div>
                    </div>
                )}


                {/* Stake All Input for Singles */}
                {betMode === 'single' && selections.length > 0 && (
                    <div className="flex items-center justify-between border-b border-border/60 bg-muted/20 px-4 py-3">
                        <span className="text-[11px] font-black uppercase tracking-wider text-muted-foreground">Stake all</span>
                                                                <div className="flex w-32 items-center gap-2 rounded-lg border border-border/60 bg-background px-3 py-1.5 focus-within:border-primary/50">
                            <span className="text-slate-500 text-xs font-bold">GHS</span>
                            <input
                                type="number"
                                placeholder={FINANCE_LIMITS.BET.MIN_STAKE.toString()}
                                className="bg-transparent text-right font-bold text-sm text-white focus:outline-none w-full"
                                onChange={(e) => {
                                    const val = parseFloat(e.target.value);
                                    if (!isNaN(val)) {
                                        selections.forEach(s => updateSelectionStake(s.selectionId, val));
                                    }
                                }}
                            />
                        </div>
                    </div>
                )}

                {/* Selections List */}
                {selections.length === 0 ? (
                    <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
                        <div className="mb-4 grid h-14 w-14 place-items-center rounded-2xl border border-border/60 bg-muted/40">
                            <X className="h-6 w-6 text-muted-foreground" />
                        </div>
                        <p className="text-sm font-black text-foreground">Your slip is empty</p>
                        <p className="mt-1.5 text-[11px] font-semibold text-muted-foreground">Tap any price to add a selection.</p>
                    </div>
                ) : (
                    <>
                        <div className="flex-1 space-y-1 overflow-y-auto p-3 relative">

                            {selections.map((item) => {
                                const display = getSelectionDisplay(item.label, item.marketName, item.matchLabel);
                                return (
                                <div
                                    key={item.selectionId}
                                    onClick={() => context?.setSelectedMatchId(item.matchId)}
                                    className="group relative cursor-pointer rounded-xl border border-border/50 bg-card/40 px-3 py-2 transition-colors hover:border-primary/30 hover:bg-card/70"
                                >
                                    <div className="flex items-start gap-2">
                                        {/* Dynamic Sport Icon - Smaller */}
                                        <div className="mt-0.5 grid h-6 w-6 flex-shrink-0 place-items-center rounded-lg border border-border/60 bg-muted/40 text-muted-foreground">
                                            {getSportIcon(item.sportType)}
                                        </div>

                                        <div className="flex-1 min-w-0">
                                            <div className="flex justify-between items-start gap-2">
                                                {/* Selection Name */}
                                                <div className="truncate text-xs font-bold text-foreground">
                                                    <span>{display.label}</span>
                                                    {(item as any).matchStatus === 'finished' && (
                                                        <span className="ml-1.5 text-[8px] bg-red-500/20 text-red-500 px-1 py-0.5 rounded uppercase font-bold">Finished</span>
                                                    )}
                                                </div>

                                                {/* Odds & Remove */}
                                                <div className="flex items-center gap-1.5 flex-shrink-0">
                                                    <div className={cn(
                                                        "text-white font-bold text-sm tabular-nums",
                                                        (item as any).matchStatus === 'finished' && "opacity-30 line-through"
                                                    )}>
                                                        {item.odds.toFixed(2)}
                                                    </div>
                                                    <button
                                                        onClick={(e) => {
                                                             e.stopPropagation();
                                                             removeSelection(item.selectionId);
                                                        }}
                                                        className="p-1 text-slate-500 hover:text-red-400 hover:bg-red-400/10 rounded transition-all"
                                                    >
                                                        <X className="h-3.5 w-3.5" />
                                                    </button>
                                                </div>
                                            </div>

                                            {/* Combined Match & Market Name - clean, controlled font size */}
                                            <div className="mt-0.5 flex items-center gap-1.5 text-[10px] leading-tight">
                                                <span className="truncate max-w-[140px] font-medium text-muted-foreground">{item.matchLabel}</span>
                                                <span className="text-border">•</span>
                                                <span className="truncate font-semibold uppercase tracking-wider text-primary">{item.marketName}</span>
                                            </div>

                                            {/* Match Result Display - Compact */}
                                            {(item as any).matchStatus === 'finished' && (item as any).matchResult && (
                                                <div className="mt-1 py-0.5 px-2 bg-slate-800/50 rounded flex items-center gap-1.5 border border-white/5">
                                                    <span className="text-[8px] text-slate-500 uppercase font-bold">Result</span>
                                                    <span className="text-[10px] text-white font-bold">
                                                        {Object.entries((item as any).matchResult.scores || {}).map(([id, score], idx, arr) => (
                                                            <React.Fragment key={id}>
                                                                {score as number}{idx < arr.length - 1 ? ' - ' : ''}
                                                            </React.Fragment>
                                                        ))}
                                                    </span>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* Single Stake Input - Compact */}
                                    {betMode === 'single' && (
                                        <div className="mt-2.5 flex items-center justify-between gap-4">
                                            <span className="text-[10px] font-black text-slate-500 uppercase">Stake</span>
                                            <div className="flex items-center gap-1.5 rounded-lg border border-border/60 bg-background px-2 py-1 focus-within:border-primary/50">
                                                <span className="text-[10px] font-bold text-muted-foreground">GHS</span>
                                                <input
                                                    type="number"
                                                    value={item.stake || stake}
                                                    onChange={(e) => updateSelectionStake(item.selectionId, Math.max(0, Number(e.target.value)))}
                                                    className="w-14 bg-transparent text-right font-black text-xs text-white focus:outline-none"
                                                />
                                            </div>
                                        </div>
                                    )}
                                </div>
                                );
                            })}
                        </div>

                        {/* Unified Compact Summary Card - Pinned to bottom */}
                        <div className="sticky bottom-0 z-10 mt-auto space-y-2 border-t border-border/60 bg-background/95 p-2.5 safe-b shadow-[0_-10px_30px_rgba(0,0,0,0.25)] backdrop-blur-md">
                            {/* Summary Grid */}
                            <div className="grid grid-cols-2 gap-2 rounded-xl border border-border/60 bg-card/60 p-2.5">
                                <div>
                                    <span className="text-[9px] uppercase font-bold text-slate-500 block mb-0.5">Total Stake</span>
                                    <div className="flex items-center gap-1">
                                        <span className="text-[10px] font-bold text-slate-500">GHS</span>
                                        {betMode === 'single' ? (
                                            <span className="text-sm font-black text-white">{(totalStake - (useBonus ? bonusAmount : 0)).toFixed(2)}</span>
                                        ) : (
                                            <div className="flex items-center gap-1">
                                                <input
                                                    type="number"
                                                    value={stake}
                                                    disabled={useBonus && bonusAmount >= stake}
                                                    onChange={(e) => setStake(Math.max(0, Number(e.target.value)))}
                                                    className="bg-transparent text-sm font-black text-white w-14 focus:outline-none border-b border-dashed border-slate-600 focus:border-green-500 transition-colors disabled:opacity-50"
                                                />
                                                {useBonus && (
                                                    <span className="text-[10px] font-bold text-slate-500 line-through">
                                                        {stake.toFixed(2)}
                                                    </span>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                    {useBonus && (
                                        <div className="mt-0.5 flex items-center gap-1 text-[8px] font-black text-purple-400 uppercase">
                                            <Gift className="h-2 w-2" />
                                            -{bonusAmount.toFixed(2)} Gift Applied
                                        </div>
                                    )}
                                </div>
                                <div className="text-right flex flex-col items-end">
                                    <div className="flex items-center gap-1.5 mb-0.5">
                                        {gifts.length > 0 && (
                                            <button
                                                onClick={() => setShowGiftModal(true)}
                                                className={cn(
                                                    "p-1 rounded transition-all border",
                                                    useBonus ? "bg-purple-600 border-purple-500 text-white" : "bg-slate-900 border-white/5 text-purple-400 hover:bg-slate-800"
                                                )}
                                            >
                                                <Gift className="h-3 w-3" />
                                            </button>
                                        )}
                                        <span className="text-[9px] uppercase font-bold text-slate-500">Total Odds</span>
                                    </div>
                                    <span className="text-sm font-black text-white">{totalOdds.toFixed(2)}</span>
                                </div>
                                <div className="col-span-1">
                                    <span className="text-[9px] uppercase font-bold text-slate-500 block mb-0.5">Max Bonus</span>
                                    <span className="text-sm font-black text-green-500">
                                        {cappedBonus.toFixed(2)}
                                    </span>
                                </div>
                                <div className="text-right">
                                    <span className="text-[9px] uppercase font-bold text-slate-400 mb-0.5">Potential Win</span>
                                    <div className="text-base font-black text-white tracking-tight leading-none">
                                        GHS {finalPotentialWin.toFixed(2)}
                                    </div>
                                    {useBonus && (
                                        <div className="text-[7px] text-purple-400 font-bold uppercase tracking-tighter mt-1">
                                            Profit only credited (Stake deducted)
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Reactive Balance Warning */}
                            {isInsufficient && status === "authenticated" && (
                                <div className="px-3 py-2 bg-red-500/10 border border-red-500/20 rounded-xl animate-in fade-in slide-in-from-top-1 duration-300">
                                    <div className="flex items-center justify-between gap-3">
                                        <div className="flex items-center gap-2">
                                            <Activity className="h-3.5 w-3.5 text-red-500 animate-pulse" />
                                            <span className="text-[10px] font-black text-red-500 uppercase tracking-tighter">
                                                Insufficient Balance
                                            </span>
                                        </div>
                                        <Link
                                            href="/account/wallet"
                                            onClick={closeSlip}
                                            className="text-[9px] font-black text-white bg-red-600 px-3 py-1 rounded-lg hover:bg-red-500 transition-colors uppercase tracking-widest"
                                        >
                                            Deposit Now
                                        </Link>
                                    </div>
                                    <p className="text-[8px] text-red-400/60 font-bold uppercase mt-1">
                                        You need GHS {(totalStake - relevantBalance).toFixed(2)} more to place this bet.
                                    </p>
                                </div>
                            )}

                            {/* Action Buttons */}
                            <div className="grid grid-cols-2 gap-0 rounded-lg overflow-hidden">
                                {status === "unauthenticated" ? (
                                    <>
                                        <Link
                                            href="/auth/login"
                                            className="flex items-center justify-center border border-border/70 bg-muted/40 py-3 text-xs font-black uppercase text-foreground transition-colors hover:bg-muted md:text-sm"
                                        >
                                            Login
                                        </Link>
                                        <Link
                                            href="/auth/register"
                                            className="brand-gradient flex items-center justify-center py-3 text-xs font-black uppercase text-white transition-standard hover:brightness-110 md:text-sm"
                                        >
                                            Register
                                        </Link>
                                    </>
                                ) : (
                                    <>
                                        <button
                                            onClick={handleBookBet}
                                            disabled={isBooking || selections.length === 0}
                                            className="flex items-center justify-center gap-2 border-r border-border/60 bg-muted/40 py-3 text-xs font-black uppercase text-foreground transition-colors hover:bg-muted md:text-sm"
                                        >
                                            {isBooking ? <Loader2 className="h-4 w-4 animate-spin" /> : "Book Bet"}
                                        </button>
                                        <button
                                            onClick={async () => {
                                                if (selections.some((s: any) => s.matchStatus === 'finished')) {
                                                    setError("Please remove finished games")
                                                    return
                                                }
                                                if (totalStake < FINANCE_LIMITS.BET.MIN_STAKE) {
                                                    setError(`Min stake is GHS ${FINANCE_LIMITS.BET.MIN_STAKE}`)
                                                    return
                                                }

                                                if (isProcessing) return
                                                setIsProcessing(true)
                                                setError("")
                                                try {
                                                    if (betMode === 'single') {
                                                        let placedCount = 0
                                                        for (const sel of selections) {
                                                            const currentStake = sel.stake || stake
                                                            if (currentStake >= FINANCE_LIMITS.BET.MIN_STAKE) {
                                                                const legBonus = useBonus ? (bonusAmount / selections.length) : 0
                                                                const finalLegBonus = Math.min(legBonus, currentStake)

                                                                const res = await placeBet(currentStake, [sel], bonusId, finalLegBonus, 'single')
                                                                if (res.success) placedCount++

                                                                if (wallet) {
                                                                    setWallet(prev => prev ? ({
                                                                        ...prev,
                                                                        balance: prev.balance - Math.max(0, currentStake - finalLegBonus),
                                                                        bonusBalance: prev.bonusBalance - finalLegBonus
                                                                    }) : null)
                                                                }
                                                            }
                                                        }

                                                        if (placedCount > 0) {
                                                            setLastBetId(`B-${Math.random().toString(36).substr(2, 6).toUpperCase()}`)
                                                            setIsSuccess(true)
                                                            clearSlip()
                                                            if (typeof window !== "undefined") {
                                                                window.dispatchEvent(new Event("wallet-updated"))
                                                            }
                                                        }
                                                    } else {
                                                        const finalBonus = useBonus ? Math.min(bonusAmount, stake) : 0
                                                        const result = await placeBet(stake, selections, bonusId, finalBonus)
                                                        if (result.success) {
                                                            if (wallet) {
                                                                setWallet(prev => prev ? ({
                                                                    ...prev,
                                                                    balance: prev.balance - (stake - finalBonus),
                                                                    bonusBalance: prev.bonusBalance - finalBonus
                                                                }) : null)
                                                            }
                                                            const successResult = result as { success: true; betId: string }
                                                            setLastBetId(successResult.betId || "B-" + Math.random().toString(36).substr(2, 6).toUpperCase())
                                                            setIsSuccess(true)
                                                            clearSlip()
                                                            if (typeof window !== "undefined") {
                                                                window.dispatchEvent(new Event("wallet-updated"))
                                                            }
                                                        } else {
                                                            const resultWithError = result as { success: false; error: string }
                                                            setError(resultWithError.error || "Failed to place bet")
                                                        }
                                                    }
                                                } catch (_err) {
                                                    setError("A system error occurred")
                                                } finally {
                                                    setIsProcessing(false)
                                                }
                                            }}
                                            disabled={isProcessing || totalStake < FINANCE_LIMITS.BET.MIN_STAKE || isInsufficient}
                                            className="flex flex-col items-center justify-center bg-emerald-600 py-3 text-xs font-black uppercase text-white transition-all hover:bg-emerald-500 disabled:bg-muted disabled:text-muted-foreground md:text-sm"
                                        >
                                            {isProcessing ? (
                                                <Loader2 className="h-4 w-4 animate-spin" />
                                            ) : (
                                                "Place Bet"
                                            )}
                                        </button>
                                    </>
                                )}
                            </div>

                            {error && (
                                <p className="text-xs text-red-500 text-center font-bold animate-pulse">
                                    {error}
                                </p>
                            )}
                        </div>
                    </>
                )}
            </div>

            {/* Success Overlay */}
            {isSuccess && (
                <div className="absolute inset-0 z-[300] flex flex-col items-center justify-center bg-background/95 p-8 text-center backdrop-blur-xl animate-in fade-in duration-300">
                    <div className="mb-6 grid h-20 w-20 place-items-center rounded-3xl bg-emerald-500 shadow-2xl shadow-emerald-500/25">
                        <Activity className="h-9 w-9 text-white" />
                    </div>
                    <h2 className="mb-2 text-2xl font-black uppercase tracking-tight text-foreground">Bet placed</h2>
                    <p className="mb-8 text-sm font-semibold text-muted-foreground">
                        Good luck! Your bet has been successfully recorded.
                        {lastBetId && <span className="block mt-2 text-green-500 font-mono text-xs">ID: {lastBetId}</span>}
                    </p>
                    <button
                        onClick={() => {
                            setIsSuccess(false)
                            closeSlip()
                        }}
                        className="w-full py-4 bg-green-600 hover:bg-green-500 text-white font-black uppercase tracking-widest rounded-2xl transition-all shadow-lg"
                    >
                        Done
                    </button>
                </div>
            )}

            {/* Booking Success Modal (Outside Sidebar to ignore transforms) */}
            {bookedCodeResult && (
                <BookingSuccessModal
                    code={bookedCodeResult}
                    selections={selections}
                    totalOdds={totalOdds}
                    onClose={() => setBookedCodeResult(null)}
                    onLoadCode={(code) => {
                        setBookingCode(code)
                        handleLoadBooking()
                        setBookedCodeResult(null)
                        if (!isOpen) closeSlip() // Just to be safe, should be open though
                        // We need to ensure the sidebar is open to show the loaded selections
                        if (context?.openSlip) context.openSlip()
                    }}
                />
            )}

            {/* Gift Selection Modal */}
            <GiftSelectionModal
                isOpen={showGiftModal}
                onClose={() => setShowGiftModal(false)}
                gifts={gifts}
                bonusId={bonusId}
                totalOdds={totalOdds}
                selectionsCount={selections.length}
                totalStake={totalStake}
                onApply={(gid, amt) => {
                    setBonusId(gid)
                    setBonusAmount(amt)
                    setUseBonus(!!gid)

                    // Auto-adjust stake if bonus is higher than current stake
                    if (gid && amt > totalStake) {
                        if (betMode === 'single') {
                            selections.forEach(s => updateSelectionStake(s.selectionId, amt / selections.length))
                        } else {
                            setStake(amt)
                        }
                    }
                }}
            />
        </>
    )
}
