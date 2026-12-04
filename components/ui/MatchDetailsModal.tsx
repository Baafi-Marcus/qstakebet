import React, { useState, useEffect, useCallback } from "react"
import { Match } from "@/lib/types"
import { X, Trophy, Zap, Target, BarChart3, HelpCircle, Lock, Sparkles, Shield, Award, ChevronDown, ChevronUp, TrendingUp, History, Swords, RefreshCw } from "lucide-react"
import { OddsButton } from "./OddsButton"
import { cn, normalizeMarketName } from "@/lib/utils"
import { Selection } from "@/lib/store/context"
import { getMatchLockStatus } from "@/lib/match-utils"
import { UDL_TEAMS } from "@/lib/udl-teams-data"
import { getMatchInsightsAction } from "@/lib/data"
import type { MatchInsightsData } from "@/lib/match-insights"

function getInitials(name: string): string {
    return name
        .split(/[\s&]+/)
        .filter(word => word && !["and", "of", "the"].includes(word.toLowerCase()))
        .slice(0, 3)
        .map(word => word[0])
        .join("")
        .toUpperCase()
}

export function MatchDetailsModal({ match, onClose, onOddsClick, checkSelected, checkIsCorrelated }: MatchDetailsModalProps) {
    const [expandedInfo, setExpandedInfo] = useState<string | null>(null);
    const [activeTab, setActiveTab] = useState<"markets" | "stats">("markets");
    const [insights, setInsights] = useState<MatchInsightsData | null>(null);
    const [loadingInsights, setLoadingInsights] = useState(true);
    const participants = React.useMemo(() => match.participants || [], [match.participants]);
    const matchLabel = participants.map(p => p.name).join(' vs ')

    const refreshInsights = useCallback(async () => {
        try {
            const data = await getMatchInsightsAction(match.id);
            if (data) setInsights(data);
        } finally {
            setLoadingInsights(false);
        }
    }, [match.id]);

    useEffect(() => {
        setLoadingInsights(true);
        refreshInsights();
        // Keep form, H2H, and standings updated periodically while modal is open
        const interval = setInterval(refreshInsights, 30000);
        return () => clearInterval(interval);
    }, [refreshInsights]);

    useEffect(() => {
        const prevBodyOverflow = document.body.style.overflow;
        const prevHtmlOverscroll = document.documentElement.style.overscrollBehavior;
        document.body.style.overflow = "hidden";
        document.documentElement.style.overscrollBehavior = "none";
        return () => {
            document.body.style.overflow = prevBodyOverflow;
            document.documentElement.style.overscrollBehavior = prevHtmlOverscroll;
        };
    }, []);

    const { isLocked } = getMatchLockStatus(match)
    // Feeds key the draw as "Draw"; older/UI payloads use "X". Accept both.
    const drawOdds = match.odds?.["X"] ?? match.odds?.["Draw"] ?? null

    // Department names are long ("Petroleum Refining & Petrochemical Engineering"),
    // so market faces use the short form while the odds payload keeps the full
    // name that settlement matches against.
    const compactLabel = React.useMemo(() => {
        const aliases = participants
            .map(p => ({ full: p.name, short: UDL_TEAMS[p.schoolId]?.shortName }))
            .filter((alias): alias is { full: string, short: string } =>
                Boolean(alias.short) && alias.short !== alias.full
            )
        return (label: string) =>
            aliases.reduce((text, alias) => text.split(alias.full).join(alias.short), label)
    }, [participants])

    // The dedicated result section below already covers this market, so the
    // catch-all renderer must not print a second copy of it.
    const marketCount = React.useMemo(() => {
        const extra = Object.keys(match.extendedOdds || {})
            .filter(key => !MAIN_RESULT_MARKET_KEYS.includes(normalizeMarketKey(key)))
        return 1 + extra.length
    }, [match.extendedOdds])

    const toggleInfo = (market: string) => {
        if (expandedInfo === market) setExpandedInfo(null);
        else setExpandedInfo(market);
    }

    // AI Win Probabilities Calculation (Synced with MatchRow)
    const winProbabilities = React.useMemo(() => {
        const parts = match.participants || [];
        if (!parts.length) return [];
        let probs: number[] = [];
        const internalScores = (match.result as any)?.totalScores;
        const isLive = match.status === 'live';

        if (isLive && internalScores) {
            const currentTotal = internalScores.reduce((a: number, b: number) => a + b, 0) || 1;
            probs = internalScores.map((s: number) => (s / currentTotal) * 100);
        } else {
            const inverseOdds = parts.map(p => 1 / (p.odd || match.odds?.[p.schoolId] || 2));
            const totalInverse = inverseOdds.reduce((a, b) => a + b, 0);
            probs = inverseOdds.map(io => (io / totalInverse) * 100);
        }
        return probs.map(p => Math.round(p));
    }, [match.participants, match.status, match.result, match.odds]);

    const renderMarketSection = (title: string, icon: React.ReactNode, content: React.ReactNode, descriptionKey?: string, customKey?: string) => {
        const infoKey = customKey ?? descriptionKey ?? title
        const isInfoOpen = expandedInfo === infoKey
        return (
            <div key={customKey ?? title} className="mb-4 break-inside-avoid animate-in fade-in slide-in-from-bottom-2 duration-500">
                <div className="flex items-center justify-between gap-3 mb-3 px-1">
                    <div className="flex items-center gap-2.5 min-w-0">
                        <div className="grid h-7 w-7 shrink-0 place-items-center rounded-lg border border-border/60 bg-muted/40 text-primary">
                            {icon}
                        </div>
                        <h3 className="truncate text-[11px] font-black uppercase tracking-[0.15em] text-foreground">
                            {title}
                        </h3>
                    </div>
                    <button
                        onClick={() => toggleInfo(infoKey)}
                        aria-expanded={isInfoOpen}
                        aria-label={`What does ${title} mean?`}
                        title="What does this market mean?"
                        className={cn(
                            "p-1.5 rounded-lg transition-all shrink-0",
                            isInfoOpen ? "brand-gradient text-white" : "border border-border/60 bg-muted/40 text-muted-foreground hover:text-foreground"
                        )}
                    >
                        <HelpCircle className="h-3.5 w-3.5" />
                    </button>
                </div>

                {isInfoOpen && (
                    <div className="mb-3 animate-in zoom-in-95 rounded-xl border border-primary/25 bg-primary/10 px-4 py-3 duration-200">
                        <p className="text-[10px] font-medium leading-relaxed text-foreground/80">
                            {getMarketDescription(descriptionKey ?? title)}
                        </p>
                    </div>
                )}

                <div className="overflow-hidden rounded-xl border border-border/60 bg-card/40">
                    {content}
                </div>
            </div>
        )
    }

    const getRoundWinnerOdds = (roundNum: number) => {
        const roundKey = `round${roundNum}Winner`;
        return match.extendedOdds?.[roundKey];
    }

    return (
        <div className="fixed inset-0 z-[200] flex items-end sm:items-center justify-center p-0 sm:p-4 overscroll-none">
            <div className="absolute inset-0 bg-black/60 backdrop-blur-md touch-none" onClick={onClose} />

            <div className="relative flex h-[92dvh] w-full max-w-3xl flex-col overflow-hidden rounded-t-3xl border-t border-border/60 bg-background shadow-[0_-10px_50px_rgba(0,0,0,0.5)] animate-in slide-in-from-bottom-full duration-400 sm:h-auto sm:max-h-[92vh] sm:rounded-3xl sm:border lg:max-w-5xl">

                {/* Drag handle (mobile sheet) */}
                <div aria-hidden className="mx-auto mt-2 h-1 w-10 shrink-0 rounded-full bg-white/20 sm:hidden" />

                {/* Visual Header Enhancement */}
                <div className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-primary/10 to-transparent" />

                {/* Sticky Header */}
                <div className="relative z-10 flex items-start gap-3 border-b border-border/60 bg-background px-4 py-3.5 sm:px-6 sm:py-4">
                    <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                            <span className="rounded bg-red-600 px-1.5 py-0.5 text-[8px] font-black uppercase tracking-widest text-white">{match.stage}</span>
                            {match.status === 'live' && (
                                <span className="flex items-center gap-1 rounded border border-red-500/25 bg-red-500/10 px-1.5 py-0.5 text-[8px] font-black uppercase tracking-widest text-red-500">
                                    <span className="h-1 w-1 animate-pulse rounded-full bg-red-500" />
                                    {match.sportType === 'quiz' ? `ROUND ${match.currentRound !== undefined ? match.currentRound + 1 : 1}` : 'LIVE'}
                                </span>
                            )}
                            <span className="text-[8px] font-black uppercase tracking-widest text-muted-foreground">
                                {match.status === 'live' ? 'Live updates' : match.status === 'finished' ? 'Finished' : 'Upcoming'}
                            </span>
                            {isLocked && (
                                <span className="flex items-center gap-1 rounded border border-amber-500/25 bg-amber-500/10 px-1.5 py-0.5 text-[8px] font-black uppercase tracking-widest text-amber-500">
                                    <Lock className="h-2 w-2" /> Bets locked
                                </span>
                            )}
                        </div>

                        <div className="mt-2.5 space-y-1.5">
                            {participants.map((p, idx) => (
                                <div key={p.schoolId} className="flex items-center gap-2.5">
                                    <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg border border-border/60 bg-muted/40 text-[9px] font-black text-muted-foreground">
                                        {getInitials(p.name)}
                                    </span>
                                    <span className="min-w-0 flex-1 text-[13px] font-black uppercase leading-tight tracking-tight text-foreground sm:text-sm">
                                        {p.name}
                                    </span>
                                    {(match.status === 'live' || match.status === 'finished') && (
                                        <span className="tabular shrink-0 text-lg font-black text-primary sm:text-xl">
                                            {(match.result as any)?.totalScores?.[idx] ?? (match.result as any)?.scores?.[p.schoolId] ?? p.result ?? 0}
                                        </span>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>

                    <button
                        onClick={onClose}
                        aria-label="Close markets"
                        className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-border/60 bg-muted/40 text-muted-foreground transition-all hover:bg-muted hover:text-foreground"
                    >
                        <X className="h-4 w-4" />
                    </button>
                </div>

                {/* Markets / Stats subtabs */}
                <div className="relative z-10 flex items-center gap-1 overflow-x-auto border-b border-border/60 bg-background px-4 sm:px-6 custom-scrollbar">
                    {([
                        { id: "markets" as const, label: "Markets", icon: <Target className="h-3.5 w-3.5" /> },
                        { id: "stats" as const, label: "Stats", icon: <BarChart3 className="h-3.5 w-3.5" /> },
                    ]).map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => {
                                setActiveTab(tab.id);
                                setExpandedInfo(null);
                            }}
                            aria-pressed={activeTab === tab.id}
                            className={cn(
                                "flex items-center gap-2 px-4 py-3 text-[10px] font-black uppercase tracking-widest border-b-2 -mb-px transition-colors shrink-0",
                                activeTab === tab.id
                                    ? "text-foreground border-primary"
                                    : "text-muted-foreground border-transparent hover:text-foreground"
                            )}
                        >
                            {tab.icon}
                            {tab.label}
                        </button>
                    ))}
                    <span className="tabular ml-auto shrink-0 pl-4 text-[9px] font-black uppercase tracking-widest text-muted-foreground">
                        {activeTab === "markets" ? `${marketCount} markets` : "Form & ranking"}
                    </span>
                </div>

                {/* Content Overlay grid */}
                <div className="relative z-10 flex flex-1 flex-col gap-5 overflow-y-auto overscroll-contain p-4 pb-24 sm:gap-6 sm:p-6 custom-scrollbar">

                    {/* AI insight is a stat, so it lives on the Stats tab. */}
                    <div className={cn("rounded-2xl border border-border/60 bg-card/40 p-4 sm:p-5", activeTab !== "stats" && "hidden")}>
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-xs font-black text-white uppercase tracking-widest flex items-center gap-2">
                                <BarChart3 className="h-4 w-4 text-primary" />
                                AI WIN PROBABILITY
                            </h3>
                            <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Live Prediction</span>
                        </div>
                        <div className="flex h-3 w-full bg-white/5 rounded-full overflow-hidden mb-6 shadow-inner">
                            {participants.map((p, idx) => (
                                <div
                                    key={p.schoolId}
                                    className={cn(
                                        "h-full transition-all duration-1000",
                                        idx === 0 ? "bg-gradient-to-r from-primary to-blue-400" :
                                            idx === 1 ? "bg-gradient-to-r from-violet-600 to-violet-400" :
                                                "bg-gradient-to-r from-amber-500 to-amber-300"
                                    )}
                                    style={{ width: `${winProbabilities[idx]}%` }}
                                />
                            ))}
                        </div>
                        <div className="grid grid-cols-3 gap-4">
                            {participants.map((p, idx) => (
                                <div key={p.schoolId} className="space-y-1 text-center">
                                    <div className="text-[10px] font-black text-slate-500 uppercase tracking-tighter leading-tight px-1">{compactLabel(p.name)}</div>
                                    <div className="text-xl font-black text-white">{winProbabilities[idx]}%</div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Head-to-Head (H2H) */}
                    {activeTab === "stats" && (
                        <div className="rounded-2xl border border-border/60 bg-card/40 p-4 sm:p-5">
                            <div className="flex items-center justify-between gap-3 mb-4">
                                <h3 className="text-xs font-black text-white uppercase tracking-widest flex items-center gap-2">
                                    <Swords className="h-4 w-4 text-primary" /> Head to Head (H2H)
                                </h3>
                                <button
                                    type="button"
                                    onClick={refreshInsights}
                                    className="inline-flex items-center gap-1.5 text-[9px] font-black text-slate-400 hover:text-white uppercase tracking-widest transition-colors"
                                    title="Refresh live stats"
                                >
                                    <RefreshCw className={cn("h-3 w-3", loadingInsights && "animate-spin")} />
                                    {insights ? "Live" : "Loading"}
                                </button>
                            </div>

                            {loadingInsights && !insights ? (
                                <p className="text-[11px] text-slate-400">Loading head-to-head record...</p>
                            ) : !insights?.h2h || insights.h2h.totalMatches === 0 ? (
                                <div className="rounded-xl border border-dashed border-white/10 bg-background/30 p-4 text-center">
                                    <p className="text-xs font-bold text-slate-300">There is no H2H history between these teams yet.</p>
                                    <p className="text-[10px] text-slate-500 mt-1">
                                        Head-to-head results will appear here automatically once they play each other.
                                    </p>
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    <div className="grid grid-cols-3 gap-2 rounded-xl border border-border/60 bg-background/40 p-3 text-center">
                                        <div>
                                            <div className="text-[9px] font-bold text-slate-400 uppercase truncate">{compactLabel(participants[0]?.name || "Home")}</div>
                                            <div className="text-lg font-black text-emerald-400">{insights.h2h.teamAWins}</div>
                                            <div className="text-[9px] text-slate-500">{insights.h2h.teamAGoals} goals</div>
                                        </div>
                                        <div>
                                            <div className="text-[9px] font-bold text-slate-400 uppercase">Draws</div>
                                            <div className="text-lg font-black text-amber-400">{insights.h2h.draws}</div>
                                            <div className="text-[9px] text-slate-500">{insights.h2h.totalMatches} played</div>
                                        </div>
                                        <div>
                                            <div className="text-[9px] font-bold text-slate-400 uppercase truncate">{compactLabel(participants[1]?.name || "Away")}</div>
                                            <div className="text-lg font-black text-blue-400">{insights.h2h.teamBWins}</div>
                                            <div className="text-[9px] text-slate-500">{insights.h2h.teamBGoals} goals</div>
                                        </div>
                                    </div>
                                    <div className="space-y-1.5">
                                        {insights.h2h.matches.slice(0, 5).map(hm => (
                                            <div key={hm.matchId} className="flex items-center justify-between gap-2 rounded-xl border border-border/40 bg-background/30 px-3 py-2 text-[11px]">
                                                <span className="text-[9px] font-bold text-slate-500 uppercase shrink-0">
                                                    {hm.matchday || hm.stage}
                                                </span>
                                                <div className="flex items-center gap-2 font-bold text-white min-w-0">
                                                    <span className="truncate">{compactLabel(participants[0]?.name || "Home")}</span>
                                                    <span className="tabular px-2 py-0.5 rounded bg-white/5 font-black text-primary shrink-0">
                                                        {hm.teamAScore} - {hm.teamBScore}
                                                    </span>
                                                    <span className="truncate">{compactLabel(participants[1]?.name || "Away")}</span>
                                                </div>
                                                <span className="text-[9px] text-slate-500 shrink-0">
                                                    {hm.date ? new Date(hm.date).toLocaleDateString("en-GB", { day: "2-digit", month: "short" }) : ""}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Previous 5 Matches (Recent Form) */}
                    {activeTab === "stats" && (
                        <div className="rounded-2xl border border-border/60 bg-card/40 p-4 sm:p-5">
                            <div className="flex items-center justify-between gap-3 mb-4">
                                <h3 className="text-xs font-black text-white uppercase tracking-widest flex items-center gap-2">
                                    <History className="h-4 w-4 text-sky-400" /> Previous 5 Matches
                                </h3>
                                <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Recent Form</span>
                            </div>

                            {loadingInsights && !insights ? (
                                <p className="text-[11px] text-slate-400">Loading recent match form...</p>
                            ) : (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                    {participants.map(p => {
                                        const recent = insights?.previousFive?.[p.schoolId] || [];
                                        return (
                                            <div key={p.schoolId} className="rounded-2xl border border-border/60 bg-background/40 p-3.5 space-y-3">
                                                <div className="flex items-center justify-between gap-2">
                                                    <span className="text-[11px] font-black text-white uppercase truncate">{compactLabel(p.name)}</span>
                                                    <div className="flex items-center gap-1 shrink-0">
                                                        {recent.length > 0 ? recent.map(rm => (
                                                            <span
                                                                key={rm.matchId}
                                                                title={`${rm.teamScore}-${rm.opponentScore} vs ${rm.opponentName}`}
                                                                className={cn(
                                                                    "h-5 w-5 rounded-md text-[9px] font-black inline-flex items-center justify-center",
                                                                    rm.outcome === "W"
                                                                        ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                                                                        : rm.outcome === "D"
                                                                            ? "bg-amber-500/20 text-amber-400 border border-amber-500/30"
                                                                            : "bg-red-500/20 text-red-400 border border-red-500/30"
                                                                )}
                                                            >
                                                                {rm.outcome}
                                                            </span>
                                                        )) : (
                                                            <span className="text-[9px] font-bold text-slate-500 uppercase">No form</span>
                                                        )}
                                                    </div>
                                                </div>

                                                {recent.length === 0 ? (
                                                    <p className="text-[11px] text-slate-500 italic">No previous matches recorded yet.</p>
                                                ) : (
                                                    <div className="space-y-1.5">
                                                        {recent.map(rm => (
                                                            <div key={rm.matchId} className="flex items-center justify-between gap-2 rounded-lg bg-white/[0.02] border border-white/5 px-2.5 py-1.5 text-[10px]">
                                                                <div className="flex items-center gap-2 min-w-0">
                                                                    <span className={cn(
                                                                        "w-4 h-4 rounded text-[8px] font-black inline-flex items-center justify-center shrink-0",
                                                                        rm.outcome === "W"
                                                                            ? "bg-emerald-500/20 text-emerald-400"
                                                                            : rm.outcome === "D"
                                                                                ? "bg-amber-500/20 text-amber-400"
                                                                                : "bg-red-500/20 text-red-400"
                                                                    )}>
                                                                        {rm.outcome}
                                                                    </span>
                                                                    <span className="text-slate-300 font-semibold truncate">vs {compactLabel(rm.opponentName)}</span>
                                                                </div>
                                                                <span className="tabular font-black text-white shrink-0">
                                                                    {rm.teamScore} - {rm.opponentScore}
                                                                </span>
                                                            </div>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    )}

                    {/* Current Tournament / Group Standing */}
                    {activeTab === "stats" && insights && insights.standings.length > 0 && (
                        <div className="rounded-2xl border border-border/60 bg-card/40 p-4 sm:p-5">
                            <div className="flex items-center justify-between gap-3 mb-3">
                                <h3 className="text-xs font-black text-white uppercase tracking-widest flex items-center gap-2">
                                    <Trophy className="h-4 w-4 text-amber-400" />
                                    {insights.groupName ? `${insights.groupName} Standing` : "League Standing"}
                                </h3>
                                <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest truncate">
                                    {insights.tournamentName || match.stage}
                                </span>
                            </div>
                            <div className="overflow-x-auto rounded-xl border border-border/50 bg-background/30">
                                <table className="w-full text-[11px]">
                                    <thead>
                                        <tr className="border-b border-border/50 text-slate-500 text-[9px] uppercase tracking-wider">
                                            <th className="text-left px-3 py-2 font-black w-7">#</th>
                                            <th className="text-left px-1 py-2 font-black">Team</th>
                                            <th className="text-center px-1.5 py-2 font-black">P</th>
                                            <th className="text-center px-1.5 py-2 font-black">W</th>
                                            <th className="text-center px-1.5 py-2 font-black">D</th>
                                            <th className="text-center px-1.5 py-2 font-black">L</th>
                                            <th className="text-center px-1.5 py-2 font-black">GD</th>
                                            <th className="text-center px-2.5 py-2 font-black text-white">PTS</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {insights.standings.map(row => {
                                            const isInMatch = participants.some(p => p.schoolId === row.schoolId);
                                            return (
                                                <tr
                                                    key={row.schoolId}
                                                    className={cn(
                                                        "border-b last:border-0 border-border/40",
                                                        isInMatch && "bg-primary/10"
                                                    )}
                                                >
                                                    <td className="px-3 py-2 font-black text-slate-400">{row.rank}</td>
                                                    <td className={cn("px-1 py-2 font-bold truncate max-w-[160px]", isInMatch ? "text-primary" : "text-slate-200")}>
                                                        {compactLabel(row.schoolName)}
                                                    </td>
                                                    <td className="text-center px-1.5 py-2 text-slate-400">{row.played}</td>
                                                    <td className="text-center px-1.5 py-2 text-emerald-400 font-bold">{row.won}</td>
                                                    <td className="text-center px-1.5 py-2 text-amber-400 font-bold">{row.drawn}</td>
                                                    <td className="text-center px-1.5 py-2 text-red-400 font-bold">{row.lost}</td>
                                                    <td className="text-center px-1.5 py-2 text-slate-400 tabular">
                                                        {row.gd > 0 ? `+${row.gd}` : row.gd}
                                                    </td>
                                                    <td className="text-center px-2.5 py-2 font-black text-white tabular">{row.points}</td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {/* Power ranking sits above the comparison/history card */}
                    {activeTab === "stats" && (
                        <div className="rounded-2xl border border-border/60 bg-card/40 p-4 sm:p-5">
                            <div className="flex items-center justify-between gap-3 mb-4">
                                <h3 className="text-xs font-black text-white uppercase tracking-widest flex items-center gap-2">
                                    <TrendingUp className="h-4 w-4 text-emerald-400" /> Power Ranking
                                </h3>
                                <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">UDL 26/27</span>
                            </div>
                            {participants.some(p => UDL_TEAMS[p.schoolId]) ? (
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    {participants.map(p => {
                                        const team = UDL_TEAMS[p.schoolId]
                                        if (!team) {
                                            return (
                                                <div key={p.schoolId} className="rounded-2xl border border-dashed border-white/10 p-4 flex items-center">
                                                    <p className="text-[11px] font-semibold text-slate-500">{p.name} has no UDL power ranking yet.</p>
                                                </div>
                                            )
                                        }
                                        const rank = UDL_POWER_RANKS[team.id] ?? 0
                                        return (
                                            <div key={p.schoolId} className="rounded-2xl border border-border/60 bg-background/40 p-4">
                                                <div className="flex items-center gap-3">
                                                    <div className={cn(
                                                        "h-11 w-11 shrink-0 rounded-xl border flex flex-col items-center justify-center",
                                                        rank <= 3 ? "bg-amber-500/10 border-amber-500/30 text-amber-500" : "border-border/60 bg-muted/40 text-foreground"
                                                    )}>
                                                        <span className="text-[7px] font-black uppercase tracking-wider leading-none">Rank</span>
                                                        <span className="text-sm font-black leading-tight">#{rank}</span>
                                                    </div>
                                                    <div className="min-w-0 flex-1">
                                                        <div className="flex items-center gap-1.5">
                                                            {team.badge && <span>{team.badge}</span>}
                                                            <h4 title={team.name} className="text-[11px] font-black text-white uppercase tracking-tight leading-tight line-clamp-2">{team.shortName}</h4>
                                                        </div>
                                                        <p className="text-[8px] font-black text-emerald-400 uppercase tracking-widest truncate">{team.title} · Tier {team.tier}</p>
                                                    </div>
                                                    <div className="text-right shrink-0">
                                                        <div className="text-lg font-black text-white leading-none">{team.overallRating}</div>
                                                        <div className="text-[8px] font-bold text-slate-500 uppercase">of 100</div>
                                                    </div>
                                                </div>
                                                <div className="mt-3 h-1.5 w-full rounded-full bg-white/5 overflow-hidden">
                                                    <div className="h-full rounded-full bg-gradient-to-r from-emerald-600 to-emerald-400" style={{ width: `${team.overallRating}%` }} />
                                                </div>
                                            </div>
                                        )
                                    })}
                                </div>
                            ) : (
                                <p className="text-[11px] text-slate-400 leading-relaxed">
                                    Power rankings are built from last semester&apos;s UDL performances and only apply to UDL fixtures.
                                </p>
                            )}
                            <p className="mt-3 text-[9px] font-medium text-slate-500">
                                Ranked by overall squad rating across all 24 UDL departments.
                            </p>
                        </div>
                    )}

                    {/* UDL Case Study & Historical Analysis Card */}
                    {activeTab === "stats" && participants.some(p => UDL_TEAMS[p.schoolId]) && (
                        <div className="relative shrink-0 overflow-hidden rounded-2xl border border-emerald-500/20 bg-card/40 p-4 backdrop-blur-md sm:p-5">
                            <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />
                            
                            <div className="flex items-start justify-between gap-3 mb-4 border-b border-white/5 pb-3">
                                <div className="flex items-center gap-2.5">
                                    <div className="p-2 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-400">
                                        <Trophy className="h-4 w-4" />
                                    </div>
                                    <div>
                                        <div className="flex flex-wrap items-center gap-2">
                                            <h3 className="text-xs font-black text-white uppercase tracking-widest leading-tight">
                                                UDL Historical Case Study & Form
                                            </h3>
                                            <span className="shrink-0 px-1.5 py-0.5 rounded text-[8px] font-black bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 uppercase tracking-wider">
                                                Last Semester Benchmark
                                            </span>
                                        </div>
                                        <p className="text-[10px] text-slate-400 font-medium mt-0.5">
                                            Odds and win probabilities are scientifically weighted using last tournament&apos;s performances and final rankings.
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {participants.map((p) => {
                                    const team = UDL_TEAMS[p.schoolId];
                                    if (!team) return null;
                                    return (
                                        <div 
                                            key={p.schoolId} 
                                            className="flex flex-col justify-between rounded-2xl border border-border/60 bg-background/40 p-4 transition-colors hover:border-emerald-500/30"
                                        >
                                            <div>
                                                <div className="flex items-start justify-between gap-2 mb-2">
                                                    <div className="min-w-0">
                                                        <div className="flex items-start gap-1.5">
                                                            {team.badge && <span className="text-base leading-none">{team.badge}</span>}
                                                            <h4 title={team.name} className="text-xs font-black text-white uppercase tracking-tight leading-tight break-words">{team.name}</h4>
                                                        </div>
                                                        <span className="text-[9px] font-bold text-emerald-400 uppercase tracking-widest">{team.title}</span>
                                                    </div>
                                                    <div className="text-right shrink-0">
                                                        <span className="text-lg font-black text-emerald-400 leading-none">{team.overallRating}</span>
                                                        <span className="text-[9px] text-slate-500 block font-bold">/ 100</span>
                                                    </div>
                                                </div>

                                                <div className="grid grid-cols-3 gap-2 mb-3 bg-white/[0.02] p-2 rounded-xl border border-white/5 text-center">
                                                    <div>
                                                        <span className="text-[8px] font-bold text-slate-500 uppercase block">Attack</span>
                                                        <span className="text-[11px] font-black text-white">{team.attack}</span>
                                                    </div>
                                                    <div>
                                                        <span className="text-[8px] font-bold text-slate-500 uppercase block">Midfield</span>
                                                        <span className="text-[11px] font-black text-white">{team.midfield}</span>
                                                    </div>
                                                    <div>
                                                        <span className="text-[8px] font-bold text-slate-500 uppercase block">Defense</span>
                                                        <span className="text-[11px] font-black text-white">{team.defense}</span>
                                                    </div>
                                                </div>

                                                <div className="mb-2 text-[10px]">
                                                    <span className="text-slate-500 font-bold uppercase text-[8px] block mb-0.5">Last Semester Finish:</span>
                                                    <span className="inline-block rounded bg-muted/50 px-2 py-0.5 font-semibold text-foreground">
                                                        {team.lastSemesterFinish}
                                                    </span>
                                                </div>

                                                <p className="text-[10px] text-slate-400 leading-relaxed italic">
                                                    &ldquo;{team.caseStudyNotes}&rdquo;
                                                </p>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>

                            {/* Special Highlight for Last Semester Grand Finalists */}
                            {participants.some(p => p.schoolId === 'sch-umat-mining' || p.schoolId === 'sch-umat-geological') && (
                                <div className="mt-4 p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl flex items-center gap-3">
                                    <span className="text-lg">⭐</span>
                                    <div className="text-[10px] text-amber-200">
                                        <strong className="text-white font-black uppercase tracking-wider block">Grand Final Case Study Context</strong>
                                        In the last UDL tournament, the Grand Final ended in a legendary clash between <strong>Mining Engineering</strong> and <strong>Geological Engineering</strong>, with Mining prevailing in a nail-biting penalty shootout. Both teams enter as the highest-rated favorites of this tournament.
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Markets flow into two balanced columns on desktop */}
                    <div className={cn("lg:columns-2 lg:gap-6", activeTab !== "markets" && "hidden")}>
                    {/* Left Column: Main Markets */}
                    <div className="space-y-2 lg:contents">

                        {/* 1X2 Market */}
                        {renderMarketSection(match.sportType === 'football' ? "Full Time Result (1X2)" : "Match Winner (1X2)", <Target className="h-3.5 w-3.5" />, (
                            <div className="flex divide-x divide-white/5 h-20 overflow-x-auto custom-scrollbar">
                                {/* 1: Home Team */}
                                {participants[0] && (
                                    <div key={participants[0].schoolId} className="h-full min-w-[80px] flex-1">
                                        <OddsButton
                                            label="1"
                                            odds={participants[0].odd || match.odds[participants[0].schoolId] || null}
                                            matchId={match.id}
                                            matchLabel={matchLabel}
                                            marketName="Match Winner"
                                            showLabel={true}
                                            onClick={onOddsClick}
                                            isSelected={checkSelected(`${match.id}-Match Winner-1`)}
                                            isCorrelated={checkIsCorrelated?.(match.id, "Match Winner")}
                                            isLocked={isLocked}
                                            tournamentName={match.tournamentName || undefined}
                                            stage={match.stage}
                                            className="h-full w-full rounded-none bg-transparent hover:bg-white/[0.03] border-0 pt-2"
                                        />
                                    </div>
                                )}
                                {/* X: Draw (if 2 participants and sport allows draw) */}
                                {(match.sportType === "football" || match.sportType === "handball" || drawOdds !== null) && participants.length === 2 && (
                                    <div className="h-full min-w-[80px] flex-1">
                                        <OddsButton
                                            label="X"
                                            odds={drawOdds}
                                            matchId={match.id}
                                            matchLabel={matchLabel}
                                            marketName="Match Winner"
                                            showLabel={true}
                                            onClick={onOddsClick}
                                            isSelected={checkSelected(`${match.id}-Match Winner-X`)}
                                            isCorrelated={checkIsCorrelated?.(match.id, "Match Winner")}
                                            isLocked={isLocked}
                                            tournamentName={match.tournamentName || undefined}
                                            stage={match.stage}
                                            className="h-full w-full rounded-none bg-transparent hover:bg-white/[0.03] border-0 pt-2"
                                        />
                                    </div>
                                )}
                                {/* 2: Away Team */}
                                {participants[1] && (
                                    <div key={participants[1].schoolId} className="h-full min-w-[80px] flex-1">
                                        <OddsButton
                                            label="2"
                                            odds={participants[1].odd || match.odds[participants[1].schoolId] || null}
                                            matchId={match.id}
                                            matchLabel={matchLabel}
                                            marketName="Match Winner"
                                            showLabel={true}
                                            onClick={onOddsClick}
                                            isSelected={checkSelected(`${match.id}-Match Winner-2`)}
                                            isCorrelated={checkIsCorrelated?.(match.id, "Match Winner")}
                                            isLocked={isLocked}
                                            tournamentName={match.tournamentName || undefined}
                                            stage={match.stage}
                                            className="h-full w-full rounded-none bg-transparent hover:bg-white/[0.03] border-0 pt-2"
                                        />
                                    </div>
                                )}
                                {/* Fallback for matches with > 2 participants (e.g. 3-way contest) */}
                                {participants.length > 2 && participants.slice(2).map((p, idx) => (
                                    <div key={p.schoolId} className="h-full min-w-[80px] flex-1">
                                        <OddsButton
                                            label={(idx + 3).toString()}
                                            odds={p.odd || match.odds[p.schoolId] || null}
                                            matchId={match.id}
                                            matchLabel={matchLabel}
                                            marketName="Match Winner"
                                            showLabel={true}
                                            onClick={onOddsClick}
                                            isSelected={checkSelected(`${match.id}-Match Winner-${idx + 3}`)}
                                            isCorrelated={checkIsCorrelated?.(match.id, "Match Winner")}
                                            isLocked={isLocked}
                                            tournamentName={match.tournamentName || undefined}
                                            stage={match.stage}
                                            className="h-full w-full rounded-none bg-transparent hover:bg-white/[0.03] border-0 pt-2"
                                        />
                                    </div>
                                ))}
                            </div>
                        ), "Match Winner")}

                        {/* Point Spread / Handicap */}
                        {match.extendedOdds?.handicap && renderMarketSection("Point Spread / Handicap", <Target className="h-3.5 w-3.5" />, (
                            <div className="grid grid-cols-2 divide-x divide-white/5 h-20">
                                {participants.slice(0, 2).map((p, idx) => {
                                    const spread = match.extendedOdds?.handicap?.[p.name] || 0;
                                    const spreadLabel = spread >= 0 ? `+${spread}` : spread.toString();
                                    return (
                                        <div key={p.schoolId} className="min-w-[120px] h-full relative group">
                                            <div className="absolute top-2 left-4 text-[8px] font-black text-slate-500 uppercase tracking-widest">{p.name}</div>
                                            <OddsButton
                                                label={spreadLabel}
                                                odds={1.90} // Placeholder: In real scenario, this would come from the market logic
                                                matchId={match.id}
                                                matchLabel={matchLabel}
                                                marketName="Handicap"
                                                showLabel={true}
                                                onClick={onOddsClick}
                                                isSelected={checkSelected(`${match.id}-Handicap-${p.name}`)}
                                                isCorrelated={checkIsCorrelated?.(match.id, "Handicap")}
                                                isLocked={isLocked}
                                                tournamentName={match.tournamentName || undefined}
                                                stage={match.stage}
                                                className="h-full w-full rounded-none bg-transparent hover:bg-white/[0.03] border-0 pt-2 text-lg"
                                            />
                                        </div>
                                    )
                                })}
                            </div>
                        ), "Handicap")}

                        {/* Totals & Dynamic Lines */}
                        {Object.keys(match.extendedOdds?.totalPoints || {}).length > 0 && renderMarketSection("Total Match Points", <BarChart3 className="h-3.5 w-3.5" />, (
                            <div className="flex flex-col">
                                {Object.entries(match.extendedOdds?.totalPoints || {})
                                    .sort((a, b) => parseFloat(a[0].split(" ")[1]) - parseFloat(b[0].split(" ")[1]))
                                    .reduce((acc: { line: string, over: [string, number | null], under: [string, number | null] }[], [key], _index, array) => {
                                        const line = key.split(" ")[1];
                                        if (!acc.find(g => g.line === line)) {
                                            const over = array.find(k => k[0] === `Over ${line}`);
                                            const under = array.find(k => k[0] === `Under ${line}`);
                                            if (over && under) acc.push({ line, over: over as [string, number | null], under: under as [string, number | null] });
                                        }
                                        return acc;
                                    }, [])
                                    .map((group) => (
                                        <div key={group.line} className="flex items-center h-14 border-b border-white/5 last:border-0 hover:bg-white/[0.01] transition-colors">
                                            <div className="w-24 px-6 text-[11px] font-black text-slate-500 border-r border-white/5 flex items-center h-full bg-white/[0.02]">
                                                {group.line}
                                            </div>
                                            <div className="flex-1 flex divide-x divide-white/5 h-full">
                                                <div className="flex-1">
                                                    <OddsButton
                                                        label={`Over`}
                                                        odds={group.over[1]}
                                                        matchId={match.id}
                                                        marketName="Total Points"
                                                        matchLabel={matchLabel}
                                                        onClick={(sel: Selection) => onOddsClick({ ...sel, label: `Over ${group.line}` })}
                                                        id={`${match.id}-Total Points-Over ${group.line}`}
                                                        isSelected={checkSelected(`${match.id}-Total Points-Over ${group.line}`)}
                                                        isCorrelated={checkIsCorrelated?.(match.id, "Total Points")}
                                                        isLocked={isLocked}
                                                        tournamentName={match.tournamentName || undefined}
                                                        stage={match.stage}
                                                        className="h-full w-full rounded-none bg-transparent hover:bg-white/[0.03] border-0"
                                                    />
                                                </div>
                                                <div className="flex-1">
                                                    <OddsButton
                                                        label={`Under`}
                                                        odds={group.under[1]}
                                                        matchId={match.id}
                                                        marketName="Total Points"
                                                        matchLabel={matchLabel}
                                                        onClick={(sel: Selection) => onOddsClick({ ...sel, label: `Under ${group.line}` })}
                                                        id={`${match.id}-Total Points-Under ${group.line}`}
                                                        isSelected={checkSelected(`${match.id}-Total Points-Under ${group.line}`)}
                                                        isCorrelated={checkIsCorrelated?.(match.id, "Total Points")}
                                                        isLocked={isLocked}
                                                        tournamentName={match.tournamentName || undefined}
                                                        stage={match.stage}
                                                        className="h-full w-full rounded-none bg-transparent hover:bg-white/[0.03] border-0"
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    ))
                                }
                            </div>
                        ), "Total Points")}

                        {/* Round Winners - Categorized View */}
                        {match.sportType === 'quiz' && (
                            <div className="grid grid-cols-1 gap-1">
                                {["Round 1", "Round 2", "Round 3", "Round 4", "Round 5"].map((round, idx) => {
                                    const odds = getRoundWinnerOdds(idx + 1);
                                    if (!odds) return null;
                                    return renderMarketSection(`${round} Winner`, <Zap className="h-3.5 w-3.5" />, (
                                        <div className="flex divide-x divide-white/5 h-16 overflow-x-auto custom-scrollbar">
                                            {participants.map((p, sIdx) => (
                                                <div key={p.schoolId} className="flex-1 min-w-[60px] h-full">
                                                    <OddsButton
                                                        label={(sIdx + 1).toString()}
                                                        odds={odds[p.name] as number}
                                                        matchId={match.id}
                                                        marketName={`${round} Winner`}
                                                        matchLabel={matchLabel}
                                                        showLabel={true}
                                                        onClick={onOddsClick}
                                                        isSelected={checkSelected(`${match.id}-${normalizeMarketName(`${round} Winner`)}-${sIdx + 1}`)}
                                                        isCorrelated={checkIsCorrelated?.(match.id, `${round} Winner`)}
                                                        isLocked={isLocked}
                                                        tournamentName={match.tournamentName || undefined}
                                                        stage={match.stage}
                                                        className="h-full w-full rounded-none bg-transparent hover:bg-white/[0.03] border-0 flex flex-col justify-center items-center"
                                                    />
                                                </div>
                                            ))}
                                        </div>
                                    ), "Round Winner", round)
                                })}
                            </div>
                        )}
                    </div>

                    {/* Right Column: Props & Exotic Markets */}
                    <div className="space-y-2 lg:contents">

                        {/* Winning Margin */}
                        {Object.keys(match.extendedOdds?.winningMargin || {}).length > 0 && renderMarketSection("Winning Margin", <BarChart3 className="h-3.5 w-3.5" />, (
                            <div className="flex divide-x divide-white/5 h-16">
                                {[
                                    { label: "1-10", odds: match.extendedOdds?.winningMargin?.["1-10"] },
                                    { label: "11-25", odds: match.extendedOdds?.winningMargin?.["11-25"] },
                                    { label: "26+", odds: match.extendedOdds?.winningMargin?.["26+"] }
                                ].map((opt) => (
                                    <div key={opt.label} className="flex-1 h-full">
                                        <OddsButton
                                            label={opt.label}
                                            odds={opt.odds ?? 0}
                                            matchId={match.id}
                                            marketName="Winning Margin"
                                            matchLabel={matchLabel}
                                            showLabel={true}
                                            onClick={onOddsClick}
                                            isSelected={checkSelected(`${match.id}-${normalizeMarketName("Winning Margin")}-${opt.label}`)}
                                            isCorrelated={checkIsCorrelated?.(match.id, "Winning Margin")}
                                            isLocked={isLocked}
                                            tournamentName={match.tournamentName || undefined}
                                            stage={match.stage}
                                            className="h-full w-full rounded-none bg-transparent hover:bg-white/[0.03] border-0"
                                        />
                                    </div>
                                ))}
                            </div>
                        ), "Winning Margin")}

                        {/* Comeback Markets - Expanded */}
                        <div className="grid grid-cols-1 gap-4">
                            {Object.keys(match.extendedOdds?.comebackWin || {}).length > 0 && renderMarketSection("Comeback Win", <Zap className="h-3.5 w-3.5" />, (
                                <div className="flex divide-x divide-white/5 h-16">
                                    {["Yes", "No"].map(val => (
                                        <div key={val} className="flex-1 h-full">
                                            <OddsButton
                                                label={val}
                                                odds={match.extendedOdds?.comebackWin?.[val] ?? 0}
                                                matchId={match.id}
                                                marketName="Comeback Win"
                                                matchLabel={matchLabel}
                                                showLabel={true}
                                                onClick={onOddsClick}
                                                isSelected={checkSelected(`${match.id}-${normalizeMarketName("Comeback Win")}-${val}`)}
                                                isCorrelated={checkIsCorrelated?.(match.id, "Comeback Win")}
                                                isLocked={isLocked}
                                                tournamentName={match.tournamentName || undefined}
                                                stage={match.stage}
                                                className="h-full w-full rounded-none bg-transparent hover:bg-white/[0.03] border-0"
                                            />
                                        </div>
                                    ))}
                                </div>
                            ), "Comeback Win")}

                            {match.sportType === 'quiz' && match.extendedOdds?.comebackTeam && renderMarketSection("Comeback Team", <Trophy className="h-3.5 w-3.5" />, (
                                <div className="flex divide-x divide-white/5 h-16 overflow-x-auto custom-scrollbar">
                                    {participants.map((p, sIdx) => (
                                        <div key={p.schoolId} className="flex-1 min-w-[60px] h-full">
                                            <OddsButton
                                                label={(sIdx + 1).toString()}
                                                odds={match.extendedOdds?.comebackTeam?.[p.name] ?? 0}
                                                matchId={match.id}
                                                marketName="Comeback Team"
                                                matchLabel={matchLabel}
                                                showLabel={true}
                                                onClick={onOddsClick}
                                                isSelected={checkSelected(`${match.id}-${normalizeMarketName("Comeback Team")}-${sIdx + 1}`)}
                                                isCorrelated={checkIsCorrelated?.(match.id, "Comeback Team")}
                                                isLocked={isLocked}
                                                tournamentName={match.tournamentName || undefined}
                                                stage={match.stage}
                                                className="h-full w-full rounded-none bg-transparent hover:bg-white/[0.03] border-0"
                                            />
                                        </div>
                                    ))}
                                </div>
                            ), "Comeback Team")}
                        </div>


                        {/* High Randomness Props */}
                        <div className="grid grid-cols-2 gap-4">
                            {[
                                { key: 'perfectRound', name: 'Perfect Round', options: ['Yes', 'No'] },
                                { key: 'shutoutRound', name: 'Shutout Round', options: ['Yes', 'No'] },
                                { key: 'leadChanges', name: 'Lead Changes', options: ['Under 2.5', 'Over 2.5'] }
                            ].filter(prop => match.extendedOdds?.[prop.key]).map(prop => (
                                <div key={prop.key} className="w-full">
                                    {renderMarketSection(prop.name, <HelpCircle className="h-3.5 w-3.5" />, (
                                        <div className="flex divide-x divide-white/5 h-16">
                                            {prop.options.map(opt => (
                                                <div key={opt} className="flex-1 h-full">
                                                    <OddsButton
                                                        label={opt}
                                                        odds={match.extendedOdds?.[prop.key]?.[opt] ?? 0}
                                                        matchId={match.id}
                                                        marketName={prop.name}
                                                        matchLabel={matchLabel}
                                                        showLabel={true}
                                                        onClick={onOddsClick}
                                                        isSelected={checkSelected(`${match.id}-${normalizeMarketName(prop.name)}-${opt}`)}
                                                        isCorrelated={checkIsCorrelated?.(match.id, prop.name)}
                                                        isLocked={isLocked}
                                                        tournamentName={match.tournamentName || undefined}
                                                        stage={match.stage}
                                                        className="h-full w-full rounded-none bg-transparent hover:bg-white/[0.03] border-0"
                                                    />
                                                </div>
                                            ))}
                                        </div>
                                    ), prop.name)}
                                </div>
                            ))}
                        </div>

                        {/* Generic / AI-Generated Markets (Catch-All) */}
                        <div className="space-y-4">
                            {Object.entries(match.extendedOdds || {})
                                .filter(([key, odds]) => {
                                    if (!odds || typeof odds !== 'object') return false;
                                    // List of already handled market keys (case-insensitive or normalized)
                                    const handled = [
                                        'winningMargin', 'totalPoints', 'perfectRound', 'perfectRound1',
                                        'perfectRound2', 'perfectRound3', 'perfectRound4', 'perfectRound5',
                                        'shutoutRound', 'leaderAfterRound1', 'firstBonus', 'fastestBuzz',
                                        'lateSurge', 'strongStart', 'highestPoints', 'comebackWin',
                                        'comebackTeam', 'leadChanges', 'handicap', 'podium', 'h2h'
                                    ];
                                    const isRoundWinner = key.toLowerCase().includes('round') && key.toLowerCase().includes('winner');
                                    const isDuplicateResult = MAIN_RESULT_MARKET_KEYS.includes(normalizeMarketKey(key));
                                    return !handled.includes(key) && !isRoundWinner && !isDuplicateResult;
                                })
                                .sort(([a], [b]) => getMarketSortIndex(a) - getMarketSortIndex(b))
                                .map(([key, odds]) => {
                                    const marketTitle = getMarketTitle(key);

                                    return renderMarketSection(marketTitle, <Sparkles className="h-3.5 w-3.5 text-yellow-500" />, (
                                        <div className={cn(
                                            "grid gap-px bg-border/50",
                                            Object.keys(odds).length <= 2 ? "grid-cols-2" : "grid-cols-3"
                                        )}>
                                            {Object.entries(odds as Record<string, number>).map(([label, value]) => (
                                                <div key={label} className="bg-card/40">
                                                    <OddsButton
                                                        label={label}
                                                        displayLabel={compactLabel(label)}
                                                        odds={value}
                                                        matchId={match.id}
                                                        marketName={marketTitle}
                                                        matchLabel={matchLabel}
                                                        showLabel
                                                        onClick={onOddsClick}
                                                        isSelected={checkSelected(`${match.id}-${normalizeMarketName(marketTitle)}-${label}`)}
                                                        isCorrelated={checkIsCorrelated?.(match.id, marketTitle)}
                                                        isLocked={isLocked}
                                                        tournamentName={match.tournamentName || undefined}
                                                        stage={match.stage}
                                                        className="h-16 w-full"
                                                    />
                                                </div>
                                            ))}
                                        </div>
                                    ), marketTitle);
                                })
                            }
                        </div>
                    </div>
                    </div>
                </div>

                {/* Info Footer */}
                <div className="flex items-center justify-between border-t border-border/60 bg-background/80 px-4 py-3 text-[9px] font-black uppercase tracking-widest text-muted-foreground backdrop-blur-md sm:px-6">
                    <div className="flex items-center gap-4">
                                                    <span className="flex items-center gap-1.5"><Zap className="h-3 w-3 fill-current text-amber-400" /> Instant settlement</span>
                    </div>
                    <span>Virtual Sports © 2026</span>
                </div>
            </div>
        </div>
    )
}

interface MatchDetailsModalProps {
    match: Match;
    onClose: () => void;
    onOddsClick: (selection: Selection) => void;
    checkSelected: (selectionId: string) => boolean;
    checkIsCorrelated?: (matchId: string, marketName: string) => boolean;
}

/**
 * Normalizes a market label so the dedicated result section and the extended
 * odds payload can be compared regardless of casing, spacing or punctuation.
 */
function normalizeMarketKey(name: string): string {
    return name
        .toLowerCase()
        .replace(/[^a-z0-9.]+/g, " ")
        .replace(/\s+/g, " ")
        .trim()
}

/** Keeps already-formatted labels (Over/Under, Half-Time / Full-Time) intact. */
function getMarketTitle(key: string): string {
    return key
        .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
        .replace(/_/g, " ")
        .replace(/\s+/g, " ")
        .trim()
        .replace(/^./, char => char.toUpperCase())
}

// The main result section renders these itself, so they must not be repeated
// by the extended-markets catch-all.
const MAIN_RESULT_MARKET_KEYS = [
    "match winner",
    "full time result",
    "match result",
    "match result 1x2",
    "1x2",
]

// Human-friendly ordering instead of Postgres' jsonb key order.
const MARKET_ORDER = [
    "double chance",
    "draw no bet",
    "both teams to score",
    "clean sheet",
    "handicap betting",
    "no goal",
    "odd even goals",
    "over under 0.5 goals",
    "over under 1.5 goals",
    "over under 2.5 goals",
    "over under 3.5 goals",
    "team over under goals",
    "half time full time",
]

function getMarketSortIndex(key: string): number {
    const index = MARKET_ORDER.indexOf(normalizeMarketKey(key))
    return index === -1 ? MARKET_ORDER.length : index
}

const OVER_UNDER_DESCRIPTION = "Bet on the combined number of goals in the match. Over 2.5 wins with 3 or more goals; Under 2.5 wins with 2 or fewer. 0-0 counts as under every line."
const TEAM_OVER_UNDER_DESCRIPTION = "An over/under line for one team only. Back that team to score more (Over) or fewer (Under) than the stated number of goals."

const MARKET_DESCRIPTIONS: Record<string, string> = {
    "match winner": "Pick the winner of the contest. For football, 1 = first team, X = draw, 2 = second team.",
    "full time result": "Predict the result after normal time: 1 (first team win), X (draw) or 2 (second team win). UDL fixtures are 10-15 minutes, so prices expect few goals and plenty of draws.",
    "match result 1x2": "Predict the result after normal time: 1 (first team win), X (draw) or 2 (second team win). Same market as Full Time Result.",
    "handicap": "A virtual head start is applied to one side. The bet settles on the score after the handicap is added, so a team can win the bet without winning the match.",
    "point spread handicap": "A virtual head start is applied to one side. The bet settles on the score after the spread is added.",
    "handicap betting": "One team starts -1 goal and the other +1. Back the team you expect to cover the handicap, or the handicap draw after the adjustment.",
    "total points": "Bet Over or Under on the combined score of both teams against the stated line.",
    "total match points": "Bet Over or Under on the combined score of both teams against the stated line.",
    "winning margin": "Predict how many points/goals the winner will win by: a narrow 1-10, a clear 11-25, or a blowout of 26+.",
    "double chance": "Covers two of the three possible results in one bet: 1X (first team wins or draws), 12 (either team wins) or X2 (draw or second team wins).",
    "both teams to score": "Yes wins if both teams score at least once. No wins if at least one team fails to score.",
    "draw no bet": "Back a team to win, but if the match ends level your stake is refunded instead of losing.",
    "clean sheet": "Back a team to concede nothing: the opponent must not score for the bet to win.",
    "odd even goals": "Will the total number of goals be odd or even? A 0-0 score counts as even.",
    "team over under goals": TEAM_OVER_UNDER_DESCRIPTION,
    "half time full time": "Predict the leader at half-time and the final winner. 1/1 means the first team leads at the break and wins; X/2 means a half-time draw with the second team winning, and so on.",
    "no goal": "0-0 wins if the match ends goalless. Any Goal wins once at least one goal is scored.",
    "comeback win": "Will a team win after trailing at some point in the match? Yes or No.",
    "comeback team": "Pick which competitor will come from behind to win.",
    "perfect round": "Will a competitor complete a round without registering a single error?",
    "shutout round": "Will at least one competitor fail to score any points in a round?",
    "lead changes": "Bet on how often the lead changes hands during the match. Under 2.5 means two or fewer changes; Over 2.5 means three or more.",
    "first bonus": "Predict which competitor will claim the first bonus points or advantage of the match.",
    "late surge": "Back the competitor who scores the most in the closing stages of the match.",
    "highest scoring round": "Pick the round that produces the highest combined score.",
    "podium finish": "Back a competitor to finish in the top three (Gold, Silver or Bronze).",
    "head to head": "Which of these two competitors comes out on top in their direct matchup?",
    "round winner": "Back the competitor who wins that individual round of the contest.",
}

function getMarketDescription(name: string): string {
    const key = normalizeMarketKey(name)
    const exact = MARKET_DESCRIPTIONS[key]
    if (exact) return exact
    if (/^over under \d/.test(key)) return OVER_UNDER_DESCRIPTION
    if (/^team over under/.test(key)) return TEAM_OVER_UNDER_DESCRIPTION
    if (/round \d+ winner/.test(key)) return MARKET_DESCRIPTIONS["round winner"]
    return `Bet on "${name}". The selection settles on the official result once the fixture is completed.`
}

// Power ranking across every UDL department, derived from overall rating.
const UDL_POWER_RANKS: Record<string, number> = Object.values(UDL_TEAMS)
    .sort((a, b) => b.overallRating - a.overallRating)
    .reduce((ranks, team, index) => {
        ranks[team.id] = index + 1
        return ranks
    }, {} as Record<string, number>)
