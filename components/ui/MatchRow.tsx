"use client"

import { useState, useEffect, useMemo } from "react"
import { BoltIcon as Zap, ChevronDownIcon as ChevronDown, LockClosedIcon as Lock, ChevronRightIcon as ChevronRight, CalendarIcon as Calendar } from "@heroicons/react/24/solid";
import { OddsButton } from "./OddsButton"
import { MatchTimer } from "./MatchTimer"
import { normalizeMarketName, cn, getStageBadgeStyles } from "@/lib/utils"
import { Match } from "@/lib/types"
import { getMatchLockStatus } from "@/lib/match-utils"
import { haptics } from "@/lib/haptics"
import { UDL_TEAMS } from "@/lib/udl-teams-data"



interface MatchRowProps {
    match: Match
    activeMarket:
    'winner' |
    'total_points' |
    'handicap' |
    'winning_margin' |
    'highest_scoring_round' |
    'round_winner' |
    'perfect_round' |
    'shutout_round' |
    'first_bonus' |
    'comeback_win' |
    'comeback_team' |
    'lead_changes' |
    'late_surge' |
    'h2h' |
    'podium'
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
                <div key={p.schoolId} className="w-16 sm:w-20 md:w-24 flex items-center justify-center">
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
                        className="h-full w-full rounded-none bg-transparent hover:bg-accent border-0"
                    />
                </div>
            ))}
        </>
    );

    return (
        <div
            onClick={() => onMoreClick?.(match)}
            className="flex items-center border-b border-border/50 hover:bg-accent transition-colors group cursor-pointer"
        >
            {/* Left side: Teams & Info */}
            <div className="flex-1 py-1.5 px-3 min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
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
                </div>
                <div className="flex flex-col gap-0.5">
                    {participants.map((p, idx) => {
                        const udlInfo = UDL_TEAMS[p.schoolId];
                        return (
                        <div key={p.schoolId} className="flex items-center justify-between group-hover:translate-x-0.5 transition-transform" style={{ transitionDelay: `${idx * 50}ms` }}>
                            <div className="flex items-center gap-1.5 flex-1 min-w-0">
                                {udlInfo?.badge && (
                                    <span className="text-[10px] shrink-0" title={udlInfo.title}>{udlInfo.badge}</span>
                                )}
                                <span className="text-[9px] sm:text-[10px] font-bold text-foreground truncate uppercase tracking-tighter">{p.name}</span>
                                {udlInfo?.overallRating && (
                                    <span className="text-[7.5px] font-black px-1 py-0.5 rounded bg-primary/10 text-primary border border-primary/20 shrink-0" title={`Overall Rating: ${udlInfo.overallRating}/100`}>
                                        {udlInfo.overallRating}
                                    </span>
                                )}
                                {(!internalIsFinished && winProbabilities[idx] !== undefined) && (
                                    <div className="flex items-center gap-1 shrink-0 ml-auto mr-1">
                                        <div className="w-8 h-1 bg-muted rounded-full overflow-hidden">
                                            <div
                                                className="h-full bg-primary  transition-all duration-1000"
                                                style={{ width: `${winProbabilities[idx]}%` }}
                                            />
                                        </div>
                                        <span className="text-[7px] font-black text-primary opacity-80">{winProbabilities[idx]}%</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    );})}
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

                {/* Start Time / TBD Info */}
                {!internalIsLive && !internalIsFinished && (
                    <div className="mt-1 flex items-center gap-2">
                        <Calendar className="h-2 w-2 text-muted-foreground" />
                        <span className="text-[8px] font-black text-muted-foreground uppercase tracking-widest">
                            {match.startTime || "TBD"}
                        </span>
                    </div>
                )}
            </div>

            {/* Right side: Odds Columns OR Live Scores OR Finished Results OR Pending */}
            <div className="relative flex items-stretch divide-x divide-border bg-background/10 min-h-[48px]">
                {(internalIsLive || internalIsFinished || internalIsPending) ? (
                    <div className={cn(
                        "flex items-center px-4 gap-6 animate-in fade-in duration-500",
                        internalIsLive ? "bg-primary/5" : internalIsPending ? "bg-amber-500/5" : "bg-card/50"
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
                                    <span className="text-[8px] font-black text-muted-foreground uppercase tracking-widest">{lockStatus.reason}</span>
                                </div>
                            </div>
                        )}
                        {activeMarket === 'winner' && (
                            <>
                                {participants.map((p, idx) => (
                                    <div key={p.schoolId} className="w-12 sm:w-14 md:w-16 flex items-center justify-center">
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
                                            className="h-full w-full rounded-none bg-transparent hover:bg-accent border-0"
                                        />
                                    </div>
                                ))}
                                {(match.sportType === "football" || match.sportType === "handball") && (
                                    <div key="draw" className="w-12 sm:w-14 md:w-16 flex items-center justify-center">
                                        <OddsButton
                                            label="X"
                                            odds={match.odds?.["X"] || null}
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
                                            className="h-full w-full rounded-none bg-transparent hover:bg-accent border-0"
                                        />
                                    </div>
                                )}
                            </>
                        )}

                        {activeMarket === 'total_points' && (
                            <div className="flex items-center">
                                {/* Selector */}
                                <div className="relative w-16 sm:w-20 border-r border-border/50 h-full">
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            haptics.light();
                                            setIsDropdownOpen(!isDropdownOpen);
                                        }}
                                        className="w-full h-full flex flex-col items-center justify-center px-1 text-[9px] font-bold text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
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
                                                            className="w-full text-left px-2 py-2 text-[10px] text-foreground/80 hover:bg-accent hover:text-foreground block border-b border-border/50 last:border-0"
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
                                        <div className="w-12 sm:w-14 flex items-center justify-center">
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
                                                className="h-full w-full rounded-none bg-transparent hover:bg-accent border-0"
                                            />
                                        </div>
                                        <div className="w-12 sm:w-14 flex items-center justify-center border-r border-border/50">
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
                                                className="h-full w-full rounded-none bg-transparent hover:bg-accent border-0"
                                            />
                                        </div>
                                    </>
                                ) : (
                                    <>
                                        <div className="w-12 sm:w-14 flex items-center justify-center">
                                            <OddsButton label="O" odds={null} matchId={match.id} marketName="Total Points" matchLabel={matchLabel} className="h-full w-full border-0" />
                                        </div>
                                        <div className="w-12 sm:w-14 flex items-center justify-center border-r border-border/50" >
                                            <OddsButton label="U" odds={null} matchId={match.id} marketName="Total Points" matchLabel={matchLabel} className="h-full w-full border-0" />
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
                                        <div key={p.schoolId} className="w-16 sm:w-20 md:w-24 flex items-center justify-center border-r border-border/50 last:border-0 h-full">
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
                                                className="h-full w-full rounded-none bg-transparent hover:bg-accent border-0"
                                            />
                                        </div>
                                    )
                                })}
                            </div>
                        )}

                        {activeMarket === 'round_winner' && match.sportType === 'quiz' && match.extendedOdds && Object.keys(match.extendedOdds).some(k => k.startsWith('round')) && (
                            <div className="flex items-center">
                                {/* Round Selector */}
                                <div className="relative w-16 sm:w-20 border-r border-border/50 h-full">
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            haptics.light();
                                            setIsDropdownOpen(!isDropdownOpen);
                                        }}
                                        className="w-full h-full flex flex-col items-center justify-center px-1 text-[9px] font-bold text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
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
                                                    className="w-full text-left px-2 py-2 text-[10px] text-foreground/80 hover:bg-accent hover:text-foreground block border-b border-border/50 last:border-0"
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
                                <div className="w-12 sm:w-14 flex items-center justify-center">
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
                                        className="h-full w-full rounded-none bg-transparent hover:bg-accent border-0"
                                    />
                                </div>
                                <div className="w-12 sm:w-14 flex items-center justify-center">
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
                                        className="h-full w-full rounded-none bg-transparent hover:bg-accent border-0"
                                    />
                                </div>
                                <div className="w-12 sm:w-14 flex items-center justify-center">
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
                                        className="h-full w-full rounded-none bg-transparent hover:bg-accent border-0"
                                    />
                                </div>
                            </>
                        )}

                        {/* Generic Prop Rendering for simple Yes/No or 3-way */}
                        {[
                            'highest_scoring_round', 'perfect_round', 'shutout_round', 'comeback_win', 'lead_changes', 'h2h', 'podium'
                        ].includes(activeMarket) && match.extendedOdds && (
                                activeMarket === 'highest_scoring_round' && match.extendedOdds.highestScoringRound ? (
                                    <>
                                        <div className="w-12 sm:w-14 md:w-16 flex items-center justify-center">
                                            <OddsButton label="R1" odds={match.extendedOdds?.highestScoringRound?.["Round 1"] ?? null} matchId={match.id} marketName="Highest Scoring Round" matchLabel={matchLabel} showLabel onClick={onOddsClick} isSelected={checkSelected(`${match.id}-Highest Scoring Round-Round 1`)} isCorrelated={checkIsCorrelated?.(match.id, "Highest Scoring Round")} sportType={match.sportType} className="h-full w-full bg-transparent border-0" />
                                        </div>
                                        <div className="w-12 sm:w-14 md:w-16 flex items-center justify-center">
                                            <OddsButton label="R2&3" odds={match.extendedOdds?.highestScoringRound?.["Rounds 2 & 3"] ?? null} matchId={match.id} marketName="Highest Scoring Round" matchLabel={matchLabel} showLabel onClick={onOddsClick} isSelected={checkSelected(`${match.id}-Highest Scoring Round-Rounds 2 & 3`)} isCorrelated={checkIsCorrelated?.(match.id, "Highest Scoring Round")} sportType={match.sportType} className="h-full w-full bg-transparent border-0" />
                                        </div>
                                        <div className="w-12 sm:w-14 md:w-16 flex items-center justify-center">
                                            <OddsButton label="R4&5" odds={match.extendedOdds?.highestScoringRound?.["Rounds 4 & 5"] ?? null} matchId={match.id} marketName="Highest Scoring Round" matchLabel={matchLabel} showLabel onClick={onOddsClick} isSelected={checkSelected(`${match.id}-Highest Scoring Round-Rounds 4 & 5`)} isCorrelated={checkIsCorrelated?.(match.id, "Highest Scoring Round")} sportType={match.sportType} className="h-full w-full bg-transparent border-0" />
                                        </div>
                                    </>
                                ) : (
                                    // Default fallback for Yes/No props or generic single-row make sure data exists
                                    match.extendedOdds?.[activeMarket.replace(/_([a-z])/g, (g) => g[1].toUpperCase())] && (
                                        Object.entries(match.extendedOdds?.[activeMarket.replace(/_([a-z])/g, (g) => g[1].toUpperCase())] || {}).length > 0 ? (
                                            Object.entries(match.extendedOdds?.[activeMarket.replace(/_([a-z])/g, (g) => g[1].toUpperCase())] || {}).map(([key, odd]) => (
                                                <div key={key} className="w-12 sm:w-14 md:w-16 flex items-center justify-center">
                                                    <OddsButton
                                                        label={key}
                                                        odds={odd as number}
                                                        matchId={match.id}
                                                        marketName={normalizeMarketName(activeMarket)} // Safe Title Case
                                                        matchLabel={matchLabel}
                                                        showLabel={true}
                                                        onClick={onOddsClick}
                                                        isSelected={checkSelected(`${match.id}-${normalizeMarketName(activeMarket)}-${key}`)} // Consistent ID
                                                        isCorrelated={checkIsCorrelated?.(match.id, normalizeMarketName(activeMarket))}
                                                        sportType={match.sportType}
                                                        tournamentName={match.tournamentName || undefined}
                                                        stage={match.stage}
                                                        className="h-full w-full rounded-none bg-transparent hover:bg-accent border-0"
                                                    />
                                                </div>
                                            ))
                                        ) : null
                                    )
                                )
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
                    className="w-10 sm:w-12 flex flex-col items-center justify-center border-l border-border/50 hover:bg-accent transition-colors cursor-pointer self-stretch group/more"
                >
                    <ChevronRight className="h-4 w-4 text-muted-foreground group-hover/more:text-primary group-hover/more:translate-x-0.5 transition-all" />
                    <span className="text-[7px] text-muted-foreground font-black group-hover/more:text-foreground transition-colors mt-0.5">MORE</span>
                </button>
            </div>
        </div>
    )
}
