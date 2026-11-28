"use client"

import { useState, useEffect, useMemo } from "react"
import { BoltIcon as Zap, ChevronDownIcon as ChevronDown, LockClosedIcon as Lock, ChevronRightIcon as ChevronRight } from "@heroicons/react/24/solid";
import { OddsButton } from "./OddsButton"
import { MatchTimer } from "./MatchTimer"
import { normalizeMarketName, cn, getStageBadgeStyles } from "@/lib/utils"
import { Match } from "@/lib/types"
import { getMatchLockStatus } from "@/lib/match-utils"
import { haptics } from "@/lib/haptics"

function getInitials(name: string): string {
    return name
        .split(/[\s&]+/)
        .filter(word => word && !["and", "of", "the"].includes(word.toLowerCase()))
        .slice(0, 3)
        .map(word => word[0])
        .join("")
        .toUpperCase()
}




interface MatchRowProps {
    match: Match
    activeMarket:
    | 'winner'
    | 'total_points'
    | 'double_chance'
    | 'btts'
    | 'draw_no_bet'
    | 'clean_sheet'
    | 'odd_even'
    | 'no_goal'
    | 'handicap'
    | 'winning_margin'
    | 'highest_scoring_round'
    | 'round_winner'
    | 'perfect_round'
    | 'shutout_round'
    | 'first_bonus'
    | 'comeback_win'
    | 'comeback_team'
    | 'lead_changes'
    | 'late_surge'
    | 'h2h'
    | 'podium'
    | string
    isSimulating?: boolean
    isFinished?: boolean
    currentScores?: [number, number, number]
    currentRoundIdx?: number
    onOddsClick: (selection: any) => void
    checkSelected: (selectionId: string) => boolean
    checkIsCorrelated?: (matchId: string, marketName: string) => boolean
    onMoreClick?: (match: Match) => void
}

export function MatchRow({
    match,
    activeMarket,
    onOddsClick,
    checkSelected,
    checkIsCorrelated,
    onMoreClick,
    isSimulating,
    isFinished,
    currentScores,
    currentRoundIdx
}: MatchRowProps) {
    const participants = useMemo(() => match.participants || [], [match.participants])
    const matchLabel = participants.map(p => p.name).join(' vs ')

    // NEW: Calculate lock status
    const lockStatus = getMatchLockStatus(match)
    const isLocked = lockStatus.isLocked

    // Internal resolution of live state for Global Engine matches
    const internalIsLive = match.status === 'live' || isSimulating
    const internalIsFinished = match.status === 'finished' || isFinished
    const internalIsPending = match.status === 'pending'
    const internalScores = useMemo(() => {
        if (currentScores) return currentScores;
        if ((match.result as any)?.totalScores) return (match.result as any).totalScores;
        if (match.result?.scores) {
            // Map scores object to array based on participants order
            return participants.map(p => match.result!.scores![p.schoolId] || 0);
        }
        return null;
    }, [currentScores, match.result, participants]);
    const internalRoundIdx = currentRoundIdx ?? match.currentRound

    // AI Win Probabilities Calculation
    const winProbabilities = useMemo(() => {
        const parts = match.participants || [];
        if (!parts.length) return [];

        let probs: number[] = [];

        if (internalIsLive && internalScores) {
            // Live weighted logic: (Current Score / (Current Round + 1)) * Remaining Rounds factor
            const currentTotal = internalScores.reduce((a: number, b: number) => a + b, 0) || 1;
            probs = internalScores.map((s: number) => (s / currentTotal) * 100);
        } else {
            // Pre-match logic: Use odds (1/odd) normalized to 100
            const inverseOdds = parts.map(p => 1 / (p.odd || match.odds?.[p.schoolId] || 2));
            const totalInverse = inverseOdds.reduce((a, b) => a + b, 0);
            probs = inverseOdds.map(io => (io / totalInverse) * 100);
        }

        return probs.map(p => Math.round(p));
    }, [match.participants, internalIsLive, internalScores, match.odds]);

    // State for selectors
    const [selectedTotalLine, setSelectedTotalLine] = useState<string>("")
    const [selectedRound, setSelectedRound] = useState<string>("Round 1")
    const [isDropdownOpen, setIsDropdownOpen] = useState(false)

    // Initialize default line for total points
    useEffect(() => {
        if (activeMarket === 'total_points' && match.extendedOdds?.totalPoints && !selectedTotalLine) {
            // Find the middle line or first available
            const lines = Object.keys(match.extendedOdds.totalPoints)
                .map(k => k.split(" ")[1])
                .filter((v, i, a) => a.indexOf(v) === i)
                .sort((a, b) => parseFloat(a) - parseFloat(b));

            if (lines.length > 0) {
                setSelectedTotalLine(lines[Math.floor(lines.length / 2)]);
            }
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [activeMarket, match.extendedOdds?.totalPoints]);


    const renderSchoolOdds = (marketKey: string, marketLabel: string) => (
        <>
            {participants.map((p, idx) => (
                <div key={p.schoolId} className="flex w-[56px] items-center justify-center sm:w-[64px] md:w-[76px]">
                    <OddsButton
                        label={(idx + 1).toString()}
                        odds={match.extendedOdds?.[marketKey]?.[p.name] ?? null}
                        matchId={match.id}
                        marketName={marketLabel}
                        matchLabel={matchLabel}
                        showLabel={true}
                        onClick={onOddsClick}
                        isSelected={checkSelected(`${match.id}-${marketLabel}-${idx + 1}`)}
                        isCorrelated={checkIsCorrelated?.(match.id, marketLabel)}
                        sportType={match.sportType}
                        tournamentName={match.tournamentName || undefined}
                        stage={match.stage}
                        className="h-full w-full"
                    />
                </div>
            ))}
        </>
    );

    return (
        <div
            onClick={() => onMoreClick?.(match)}
            className={cn(
                "group relative flex cursor-pointer items-stretch overflow-hidden rounded-2xl border bg-card/40 transition-all duration-200 hover:border-primary/40 hover:bg-card/70",
                internalIsLive ? "border-red-500/30" : "border-border/60"
            )}
        >
            {internalIsLive && <span aria-hidden className="absolute inset-y-0 left-0 w-[3px] bg-red-500" />}

            {/* Left side: Teams & Info */}
            <div className="flex min-w-0 flex-1 flex-col justify-between gap-2 px-3 py-2.5">
                <div className="flex items-center gap-1.5">
                    {internalIsLive ? (
                        <MatchTimer
                            startTime={match.startTime}
                            status={match.status || 'upcoming'}
                            sportType={match.sportType}
                            metadata={match.liveMetadata}
                            isLive={internalIsLive}
                            className="text-[9px] font-bold"
                        />
                    ) : (
                        <span className={cn("px-1.5 py-0.5 rounded text-[8px] font-black uppercase tracking-wider border", getStageBadgeStyles(match.stage))}>
                            {match.stage}
                        </span>
                    )}
                    {match.isVirtual && !internalIsLive && (
                        <Zap className="h-2 w-2 text-primary" />
                    )}
                    <span className="truncate text-[9px] font-black uppercase tracking-wider text-muted-foreground">
                        {internalIsLive ? "Live" : internalIsFinished ? "Full time" : internalIsPending ? "Result pending" : match.startTime || "TBD"}
                    </span>
                    <ChevronRight className="ml-auto h-3.5 w-3.5 shrink-0 text-muted-foreground/70 sm:hidden" />
                </div>
                <div className="space-y-1">
                    {participants.map((p, idx) => (
                        <div key={p.schoolId} className="flex items-center gap-2">
                            <span className="hidden h-6 w-6 shrink-0 place-items-center rounded-md border border-border/50 bg-muted/40 text-[8px] font-black text-muted-foreground xs:grid">
                                {getInitials(p.name)}
                            </span>
                            <div className="min-w-0 flex-1">
                                <p className="text-[11px] font-bold uppercase leading-[1.2] tracking-tight text-foreground line-clamp-2 sm:text-xs">{p.name}</p>
                                {(!internalIsFinished && winProbabilities[idx] !== undefined) && (
                                    <div className="mt-1 hidden items-center gap-1.5 sm:flex">
                                        <div className="h-1 w-16 overflow-hidden rounded-full bg-muted">
                                            <div
                                                className="h-full rounded-full bg-gradient-to-r from-primary to-violet-500 transition-all duration-700"
                                                style={{ width: `${winProbabilities[idx]}%` }}
                                            />
                                        </div>
                                        <span className="tabular text-[8px] font-black text-primary">{winProbabilities[idx]}%</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>

                {/* Lock Indicator / Overdue Status */}
                {!isLocked && lockStatus.timeUntilLock !== undefined && lockStatus.timeUntilLock > 0 && lockStatus.timeUntilLock < 30 && (
                    <div className="mt-1 px-1 py-0.5 bg-orange-500/10 border border-orange-500/20 rounded text-[7px] font-bold text-orange-400 inline-flex items-center gap-1">
                        <Lock className="h-1.5 w-1.5" />
                        LOCKING IN {Math.floor(lockStatus.timeUntilLock)}m
                    </div>
                )}

                {!isLocked && lockStatus.isOverdue && (
                    <div className="mt-1 px-1 py-0.5 bg-amber-500/10 border border-amber-500/20 rounded text-[7px] font-black text-amber-400 inline-flex items-center gap-1 animate-pulse">
                        <div className="w-1 h-1 rounded-full bg-amber-500 animate-ping" />
                        ANTICIPATING START
                    </div>
                )}

            </div>

            {/* Right side: Odds Columns OR Live Scores OR Finished Results OR Pending */}
            <div className="relative flex min-h-[56px] items-stretch gap-1 py-2 pr-1 sm:gap-1.5 sm:pr-1.5">
                {(internalIsLive || internalIsFinished || internalIsPending) ? (
                                                <div className={cn(
                                "flex items-center px-4 gap-6 animate-in fade-in duration-500",
                                internalIsLive ? "bg-transparent" : internalIsPending ? "bg-amber-500/5" : "bg-transparent"
                            )}>
                        {internalIsPending ? (
                            <div className="flex flex-col items-center justify-center py-2">
                                <div className="text-[7px] font-black text-muted-foreground uppercase tracking-widest mb-1">
                                    Full Time
                                </div>
                                <div className="text-[9px] font-black text-amber-500 uppercase tracking-widest bg-amber-500/10 px-2 py-1 rounded border border-amber-500/20">
                                    Awaiting Result
                                </div>
                            </div>
                        ) : (
                            <>
                                {participants.map((p, idx) => (
                                    <div key={p.schoolId} className="flex flex-col items-center justify-center min-w-[32px]">
                                        <span className="text-[7px] font-black text-muted-foreground uppercase tracking-tighter mb-0.5">
                                            {(idx + 1)}
                                        </span>
                                        <span className={cn(
                                            "text-sm font-black font-mono tabular-nums leading-none",
                                            internalIsLive ? "text-primary" : "text-foreground/80"
                                        )}>
                                            {internalScores ? internalScores[idx] : 0}
                                        </span>
                                    </div>
                                ))}
                                {internalIsFinished && (
                                    <div className="ml-2 pl-4 border-l border-border/50 flex flex-col items-center justify-center">
                                        <div className="text-[7px] font-black text-emerald-500 uppercase tracking-widest bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20">
                                            SETTLED
                                        </div>
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                ) : (
                    <>
                        {/* Lock Overlay */}
                        {isLocked && (
                            <div className="absolute inset-0 bg-background/60 backdrop-blur-[1px] z-10 flex items-center justify-center">
                                <div className="flex flex-col items-center gap-0.5">
                                    <Lock className="h-3 w-3 text-muted-foreground" />
                                    <span className="text-[9px] font-black text-muted-foreground uppercase tracking-widest">{lockStatus.reason}</span>
                                </div>
                            </div>
                        )}
                        {activeMarket === 'winner' && (
                            <>
                                {participants.length === 2 ? (
                                    <>
                                        {/* Home (1) */}
                                        <div key={participants[0].schoolId} className="flex w-[52px] items-center justify-center sm:w-[62px] md:w-[72px]">
                                            <OddsButton
                                                label="1"
                                                odds={participants[0].odd || match.odds?.[participants[0].schoolId] || null}
                                                matchId={match.id}
                                                matchLabel={matchLabel}
                                                marketName="Match Winner"
                                                showLabel={true}
                                                onClick={onOddsClick}
                                                isSelected={checkSelected(`${match.id}-Match Winner-1`)}
                                                isCorrelated={checkIsCorrelated?.(match.id, "Match Winner")}
                                                sportType={match.sportType}
                                                tournamentName={match.tournamentName || undefined}
                                                stage={match.stage}
                                                className="h-full w-full"
                                            />
                                        </div>
                                        {/* Draw (X) */}
                                        {(match.odds?.["X"] || match.odds?.["Draw"] || match.sportType === "football" || match.sportType === "handball") && (
                                            <div key="draw" className="flex w-[52px] items-center justify-center sm:w-[62px] md:w-[72px]">
                                                <OddsButton
                                                    label="X"
                                                    odds={match.odds?.["X"] ?? match.odds?.["Draw"] ?? null}
                                                    matchId={match.id}
                                                    matchLabel={matchLabel}
                                                    marketName="Match Winner"
                                                    showLabel={true}
                                                    onClick={onOddsClick}
                                                    isSelected={checkSelected(`${match.id}-Match Winner-X`)}
                                                    isCorrelated={checkIsCorrelated?.(match.id, "Match Winner")}
                                                    sportType={match.sportType}
                                                    tournamentName={match.tournamentName || undefined}
                                                    stage={match.stage}
                                                    className="h-full w-full"
                                                />
                                            </div>
                                        )}
                                        {/* Away (2) */}
                                        <div key={participants[1].schoolId} className="flex w-[52px] items-center justify-center sm:w-[62px] md:w-[72px]">
                                            <OddsButton
                                                label="2"
                                                odds={participants[1].odd || match.odds?.[participants[1].schoolId] || null}
                                                matchId={match.id}
                                                matchLabel={matchLabel}
                                                marketName="Match Winner"
                                                showLabel={true}
                                                onClick={onOddsClick}
                                                isSelected={checkSelected(`${match.id}-Match Winner-2`)}
                                                isCorrelated={checkIsCorrelated?.(match.id, "Match Winner")}
                                                sportType={match.sportType}
                                                tournamentName={match.tournamentName || undefined}
                                                stage={match.stage}
                                                className="h-full w-full"
                                            />
                                        </div>
                                    </>
                                ) : (
                                    <>
                                        {participants.map((p, idx) => (
                                            <div key={p.schoolId} className="flex w-[52px] items-center justify-center sm:w-[62px] md:w-[72px]">
                                                <OddsButton
                                                    label={(idx + 1).toString()}
                                                    odds={p.odd || match.odds?.[p.schoolId] || null}
                                                    matchId={match.id}
                                                    matchLabel={matchLabel}
                                                    marketName="Match Winner"
                                                    showLabel={true}
                                                    onClick={onOddsClick}
                                                    isSelected={checkSelected(`${match.id}-Match Winner-${idx + 1}`)}
                                                    isCorrelated={checkIsCorrelated?.(match.id, "Match Winner")}
                                                    sportType={match.sportType}
                                                    tournamentName={match.tournamentName || undefined}
                                                    stage={match.stage}
                                                    className="h-full w-full"
                                                />
                                            </div>
                                        ))}
                                    </>
                                )}
                            </>
                        )}

                        {activeMarket === 'total_points' && (
                            <div className="flex items-center">
                                {/* Selector */}
                                <div className="relative w-[56px] shrink-0 border-r border-border/50 sm:w-[64px]">
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            haptics.light();
                                            setIsDropdownOpen(!isDropdownOpen);
                                        }}
                                        className="w-full h-full flex flex-col items-center justify-center px-1 text-[9px] font-bold text-muted-foreground hover:text-foreground hover:bg-foreground/[0.05] transition-colors"
                                    >
                                        <span className="text-[7px] uppercase opacity-50">LINE</span>
                                        <div className="flex items-center gap-0.5" >
                                            {selectedTotalLine || "---"}
                                            <ChevronDown className="h-2 w-2 opacity-50" />
                                        </div>
                                    </button>
                                    {isDropdownOpen && (
                                        <div
                                            className="absolute top-full left-0 w-full z-50 bg-popover border border-border shadow-2xl max-h-48 overflow-y-auto rounded-b-md"
                                            onClick={(e) => e.stopPropagation()}
                                        >
                                            {
                                                Object.keys(match.extendedOdds?.totalPoints || {})
                                                    .map(k => k.split(" ")[1])
                                                    .filter((v, i, a) => a.indexOf(v) === i)
                                                    .sort((a, b) => parseFloat(a) - parseFloat(b))
                                                    .map(line => (
                                                        <button
                                                            key={line}
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                haptics.light();
                                                                setSelectedTotalLine(line);
                                                                setIsDropdownOpen(false);
                                                            }}
                                                            className="w-full text-left px-2 py-2 text-[10px] text-foreground/80 hover:bg-foreground/[0.05] hover:text-foreground block border-b border-border/50 last:border-0"
                                                        >
                                                            {line}
                                                        </button>
                                                    ))
                                            }
                                        </div>
                                    )}
                                </div>

                                {/* Odds for Selected Line */}
                                {selectedTotalLine ? (
                                    <>
                                        <div className="flex w-[52px] items-center justify-center sm:w-[62px]">
                                            <OddsButton
                                                label={`O`}
                                                odds={match.extendedOdds?.totalPoints?.[`Over ${selectedTotalLine}`] ?? null}
                                                matchId={match.id}
                                                marketName="Total Points"
                                                matchLabel={matchLabel}
                                                onClick={(sel) => onOddsClick({ ...sel, label: `Over ${selectedTotalLine}` })}
                                                id={`${match.id}-Total Points-Over ${selectedTotalLine}`}
                                                isSelected={checkSelected(`${match.id}-Total Points-Over ${selectedTotalLine}`)}
                                                isCorrelated={checkIsCorrelated?.(match.id, "Total Points")}
                                                sportType={match.sportType}
                                                tournamentName={match.tournamentName || undefined}
                                                stage={match.stage}
                                                className="h-full w-full"
                                            />
                                        </div>
                                        <div className="flex w-[52px] items-center justify-center sm:w-[62px]">
                                            <OddsButton
                                                label={`U`}
                                                odds={match.extendedOdds?.totalPoints?.[`Under ${selectedTotalLine}`] ?? null}
                                                matchId={match.id}
                                                marketName="Total Points"
                                                matchLabel={matchLabel}
                                                onClick={(sel) => onOddsClick({ ...sel, label: `Under ${selectedTotalLine}` })}
                                                id={`${match.id}-Total Points-Under ${selectedTotalLine}`}
                                                isSelected={checkSelected(`${match.id}-Total Points-Under ${selectedTotalLine}`)}
                                                isCorrelated={checkIsCorrelated?.(match.id, "Total Points")}
                                                sportType={match.sportType}
                                                tournamentName={match.tournamentName || undefined}
                                                stage={match.stage}
                                                className="h-full w-full"
                                            />
                                        </div>
                                    </>
                                ) : (
                                    <>
                                        <div className="flex w-[52px] items-center justify-center sm:w-[62px]">
                                            <OddsButton label="O" odds={null} matchId={match.id} marketName="Total Points" matchLabel={matchLabel} className="h-full w-full" />
                                        </div>
                                        <div className="flex w-[52px] items-center justify-center sm:w-[62px]" >
                                            <OddsButton label="U" odds={null} matchId={match.id} marketName="Total Points" matchLabel={matchLabel} className="h-full w-full" />
                                        </div>
                                    </>
                                )}
                            </div>
                        )}

                        {activeMarket === 'handicap' && (
                            <div className="flex items-center">
                                {participants.map((p, idx) => {
                                    const spreadLine = match.extendedOdds?.handicap?.[`${p.name}`] || 0;
                                    const spreadLabel = spreadLine >= 0 ? `+${spreadLine}` : spreadLine.toString();
                                    return (
                                        <div key={p.schoolId} className="flex w-[56px] items-center justify-center sm:w-[64px] md:w-[76px] border-r border-border/50 last:border-0 h-full">
                                            <OddsButton
                                                label={spreadLabel}
                                                odds={match.extendedOdds?.handicap?.[p.name] ?? null}
                                                // Note: Usually handicap odds are separate from the line. 
                                                // If match.extendedOdds.handicap is { "Team A": 1.90 }, we need the line too.
                                                // Assuming the line is stored in a separate field or encoded in the name.
                                                // For now, let's assume the label is the line and odds are the value.
                                                matchId={match.id}
                                                marketName="Handicap"
                                                matchLabel={matchLabel}
                                                showLabel={true}
                                                onClick={onOddsClick}
                                                isSelected={checkSelected(`${match.id}-Handicap-${p.name}`)}
                                                isCorrelated={checkIsCorrelated?.(match.id, "Handicap")}
                                                sportType={match.sportType}
                                                tournamentName={match.tournamentName || undefined}
                                                stage={match.stage}
                                                className="h-full w-full"
                                            />
                                        </div>
                                    )
                                })}
                            </div>
                        )}

                        {activeMarket === 'round_winner' && match.sportType === 'quiz' && match.extendedOdds && Object.keys(match.extendedOdds).some(k => k.startsWith('round')) && (
                            <div className="flex items-center">
                                {/* Round Selector */}
                                <div className="relative w-[56px] shrink-0 border-r border-border/50 sm:w-[64px]">
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            haptics.light();
                                            setIsDropdownOpen(!isDropdownOpen);
                                        }}
                                        className="w-full h-full flex flex-col items-center justify-center px-1 text-[9px] font-bold text-muted-foreground hover:text-foreground hover:bg-foreground/[0.05] transition-colors"
                                    >
                                        <span className="text-[7px] uppercase opacity-50">ROUND</span>
                                        <div className="flex items-center gap-0.5">
                                            {selectedRound.replace("Round ", "R")}
                                            <ChevronDown className="h-2 w-2 opacity-50" />
                                        </div>
                                    </button>
                                    {isDropdownOpen && (
                                        <div
                                            className="absolute top-full left-0 w-full z-50 bg-popover border border-border shadow-2xl rounded-b-md"
                                            onClick={(e) => e.stopPropagation()}
                                        >
                                            {["Round 1", "Round 2", "Round 3", "Round 4", "Round 5"].map(r => (
                                                <button
                                                    key={r}
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        haptics.light();
                                                        setSelectedRound(r);
                                                        setIsDropdownOpen(false);
                                                    }}
                                                    className="w-full text-left px-2 py-2 text-[10px] text-foreground/80 hover:bg-foreground/[0.05] hover:text-foreground block border-b border-border/50 last:border-0"
                                                >
                                                    {r}
                                                </button>
                                            ))}
                                        </div>
                                    )}
                                </div>
                                {/* Only render odds if a round is selected */}
                                {renderSchoolOdds(selectedRound.toLowerCase().replace(" ", "") + "Winner", selectedRound + " Winner")}
                            </div>
                        )}


                        {activeMarket === 'winning_margin' && (
                            <>
                                <div className="flex w-[52px] items-center justify-center sm:w-[62px]">
                                    <OddsButton
                                        label="1-10"
                                        odds={match.extendedOdds?.winningMargin?.["1-10"] ?? null}
                                        matchId={match.id}
                                        marketName="Winning Margin"
                                        matchLabel={matchLabel}
                                        onClick={onOddsClick}
                                        isSelected={checkSelected(`${match.id}-Winning Margin-1-10`)}
                                        isCorrelated={checkIsCorrelated?.(match.id, "Winning Margin")}
                                        sportType={match.sportType}
                                        className="h-full w-full"
                                    />
                                </div>
                                <div className="flex w-[52px] items-center justify-center sm:w-[62px]">
                                    <OddsButton
                                        label="11-25"
                                        odds={match.extendedOdds?.winningMargin?.["11-25"] ?? null}
                                        matchId={match.id}
                                        marketName="Winning Margin"
                                        matchLabel={matchLabel}
                                        onClick={onOddsClick}
                                        isSelected={checkSelected(`${match.id}-Winning Margin-11-25`)}
                                        isCorrelated={checkIsCorrelated?.(match.id, "Winning Margin")}
                                        sportType={match.sportType}
                                        className="h-full w-full"
                                    />
                                </div>
                                <div className="flex w-[52px] items-center justify-center sm:w-[62px]">
                                    <OddsButton
                                        label="26+"
                                        odds={match.extendedOdds?.winningMargin?.["26+"] ?? null}
                                        matchId={match.id}
                                        marketName="Winning Margin"
                                        matchLabel={matchLabel}
                                        onClick={onOddsClick}
                                        isSelected={checkSelected(`${match.id}-Winning Margin-26+`)}
                                        isCorrelated={checkIsCorrelated?.(match.id, "Winning Margin")}
                                        sportType={match.sportType}
                                        className="h-full w-full"
                                    />
                                </div>
                            </>
                        )}

                        {/* Generic or Football/UDL Prop Rendering */}
                        {[
                            'double_chance', 'btts', 'draw_no_bet', 'clean_sheet', 'odd_even', 'no_goal',
                            'highest_scoring_round', 'perfect_round', 'shutout_round', 'comeback_win', 'lead_changes', 'h2h', 'podium'
                        ].includes(activeMarket) && match.extendedOdds && (
                                activeMarket === 'highest_scoring_round' && match.extendedOdds.highestScoringRound ? (
                                    <>
                                        <div className="flex w-[52px] items-center justify-center sm:w-[62px] md:w-[72px]">
                                            <OddsButton label="R1" odds={match.extendedOdds?.highestScoringRound?.["Round 1"] ?? null} matchId={match.id} marketName="Highest Scoring Round" matchLabel={matchLabel} showLabel onClick={onOddsClick} isSelected={checkSelected(`${match.id}-Highest Scoring Round-Round 1`)} isCorrelated={checkIsCorrelated?.(match.id, "Highest Scoring Round")} sportType={match.sportType} className="h-full w-full" />
                                        </div>
                                        <div className="flex w-[52px] items-center justify-center sm:w-[62px] md:w-[72px]">
                                            <OddsButton label="R2&3" odds={match.extendedOdds?.highestScoringRound?.["Rounds 2 & 3"] ?? null} matchId={match.id} marketName="Highest Scoring Round" matchLabel={matchLabel} showLabel onClick={onOddsClick} isSelected={checkSelected(`${match.id}-Highest Scoring Round-Rounds 2 & 3`)} isCorrelated={checkIsCorrelated?.(match.id, "Highest Scoring Round")} sportType={match.sportType} className="h-full w-full" />
                                        </div>
                                        <div className="flex w-[52px] items-center justify-center sm:w-[62px] md:w-[72px]">
                                            <OddsButton label="R4&5" odds={match.extendedOdds?.highestScoringRound?.["Rounds 4 & 5"] ?? null} matchId={match.id} marketName="Highest Scoring Round" matchLabel={matchLabel} showLabel onClick={onOddsClick} isSelected={checkSelected(`${match.id}-Highest Scoring Round-Rounds 4 & 5`)} isCorrelated={checkIsCorrelated?.(match.id, "Highest Scoring Round")} sportType={match.sportType} className="h-full w-full" />
                                        </div>
                                    </>
                                ) : (() => {
                                    // Search extendedOdds matching activeMarket in either camelCase or direct key
                                    const marketKeys = Object.keys(match.extendedOdds || {});
                                    const matchingKey = marketKeys.find(k => {
                                        const lower = k.toLowerCase();
                                        if (activeMarket === 'double_chance' && lower.includes('double') && lower.includes('chance')) return true;
                                        if (activeMarket === 'btts' && lower.includes('both') && lower.includes('score')) return true;
                                        if (activeMarket === 'draw_no_bet' && lower.includes('draw') && lower.includes('bet')) return true;
                                        if (activeMarket === 'clean_sheet' && lower.includes('clean') && lower.includes('sheet')) return true;
                                        if (activeMarket === 'odd_even' && lower.includes('odd') && lower.includes('even')) return true;
                                        if (activeMarket === 'no_goal' && (lower.includes('no goal') || lower.includes('0-0'))) return true;
                                        return k === activeMarket.replace(/_([a-z])/g, (_, g) => g.toUpperCase());
                                    });

                                    const oddsData = matchingKey ? (match.extendedOdds[matchingKey] as Record<string, number>) : null;
                                    if (!oddsData || Object.keys(oddsData).length === 0) return null;

                                    return Object.entries(oddsData).slice(0, 3).map(([key, odd]) => (
                                        <div key={key} className="flex w-[52px] items-center justify-center sm:w-[62px] md:w-[72px]">
                                            <OddsButton
                                                label={key}
                                                displayLabel={key.length > 6 ? key.slice(0, 5) + '.' : key}
                                                odds={odd as number}
                                                matchId={match.id}
                                                marketName={matchingKey || normalizeMarketName(activeMarket)}
                                                matchLabel={matchLabel}
                                                showLabel={true}
                                                onClick={onOddsClick}
                                                isSelected={checkSelected(`${match.id}-${matchingKey || normalizeMarketName(activeMarket)}-${key}`)}
                                                isCorrelated={checkIsCorrelated?.(match.id, matchingKey || normalizeMarketName(activeMarket))}
                                                sportType={match.sportType}
                                                tournamentName={match.tournamentName || undefined}
                                                stage={match.stage}
                                                className="h-full w-full"
                                            />
                                        </div>
                                    ));
                                })()
                            )}

                        {/* School-based props */}
                        {['first_bonus', 'late_surge', 'comeback_team'].includes(activeMarket) &&
                            renderSchoolOdds(activeMarket.replace(/_([a-z])/g, (g) => g[1].toUpperCase()), activeMarket.replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase()))
                        }
                    </>
                )}

                {/* More Button */}
                <button
                    onClick={(e) => {
                        e.stopPropagation();
                        haptics.light();
                        onMoreClick?.(match);
                    }}
                    className="hidden w-9 flex-col items-center justify-center border-l border-border/50 transition-colors hover:bg-foreground/[0.05] cursor-pointer group/more sm:flex"
                >
                    <ChevronRight className="h-4 w-4 text-muted-foreground group-hover/more:text-primary group-hover/more:translate-x-0.5 transition-all" />
                    <span className="text-[7px] text-muted-foreground font-black group-hover/more:text-foreground transition-colors mt-0.5">MORE</span>
                </button>
            </div>
        </div>
    )
}
