"use client"

import { useState, useMemo, useEffect } from "react"
import { createPortal } from "react-dom"
import { Calendar, Search, X, RotateCcw, Trophy, Sparkles } from "lucide-react"
import { Match } from "@/lib/types"
import { MatchRow } from "@/components/ui/MatchRow"
import { MatchDetailsModal } from "@/components/ui/MatchDetailsModal"
import { GroupStandingsModal } from "@/components/ui/GroupStandingsModal"
import { useBetSlip } from "@/lib/store/useBetSlip"
import { cn } from "@/lib/utils"
import { haptics } from "@/lib/haptics"

interface HomeClientProps {
    initialMatches: Match[]
}

// Helper to get ordinal suffix
function getOrdinalSuffix(day: number): string {
    if (day > 3 && day < 21) return 'th';
    switch (day % 10) {
        case 1: return "st";
        case 2: return "nd";
        case 3: return "rd";
        default: return "th";
    }
}

// Helper to get date group label
function getDateGroupLabel(date: Date): string {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const matchDate = new Date(date);
    matchDate.setHours(0, 0, 0, 0);

    const isToday = matchDate.getTime() === today.getTime();

    const day = matchDate.getDate();
    const month = matchDate.toLocaleDateString('en-GB', { month: 'short' });
    const year = matchDate.getFullYear();
    const formattedDate = `${day}${getOrdinalSuffix(day)} ${month} ${year}`;

    if (isToday) {
        return `Today ${formattedDate}`;
    } else {
        const weekday = matchDate.toLocaleDateString('en-GB', { weekday: 'short' });
        return `${weekday} ${formattedDate}`;
    }
}

// "10:00 AM" -> minutes from midnight, so the earliest kick-off can be shown.
function startTimeToMinutes(value?: string): number {
    if (!value) return Number.MAX_SAFE_INTEGER;
    const match = value.match(/(\d{1,2}):(\d{2})\s*(AM|PM)?/i);
    if (!match) return Number.MAX_SAFE_INTEGER;
    let hours = parseInt(match[1], 10);
    const minutes = parseInt(match[2], 10);
    const meridiem = match[3]?.toUpperCase();
    if (meridiem === "PM" && hours !== 12) hours += 12;
    if (meridiem === "AM" && hours === 12) hours = 0;
    return hours * 60 + minutes;
}

const DATE_TABS = [
    { id: 'today', label: 'Today' },
    { id: 'tomorrow', label: 'Tomorrow' },
    { id: 'upcoming', label: 'Later' },
    { id: 'all', label: 'All' }
] as const

export function HomeClient({ initialMatches }: HomeClientProps) {
    const [activeMarket, setActiveMarket] = useState<string>('winner')
    const [activeLevel, setActiveLevel] = useState<'shs' | 'university' | 'all'>('university')

    // Automatically default to 'today' if any matches are scheduled today or live, otherwise fallback to 'all'
    const defaultDateTab = useMemo(() => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const hasTodayMatch = initialMatches.some(m => {
            if (m.isLive) return true;
            if (!m.scheduledAt) return false;
            const d = new Date(m.scheduledAt);
            d.setHours(0, 0, 0, 0);
            return d.getTime() === today.getTime();
        });
        return hasTodayMatch ? 'today' : 'all';
    }, [initialMatches]);

    const [activeDateTab, setActiveDateTab] = useState<'today' | 'tomorrow' | 'upcoming' | 'all'>(defaultDateTab)
    const [searchQuery, setSearchQuery] = useState("")
    const [isSearchOpen, setIsSearchOpen] = useState(false)
    const [selectedMatchForDetails, setSelectedMatchForDetails] = useState<Match | null>(null)
    const { addSelection, selections } = useBetSlip()

    const filteredMatches = useMemo(() => initialMatches.filter(m => {
        const matchesLevel = activeLevel === 'all' || m.level === activeLevel
        const matchesSearch = m.stage.toLowerCase().includes(searchQuery.toLowerCase()) ||
            m.participants.some(p => p.name.toLowerCase().includes(searchQuery.toLowerCase()))

        // Date Tabs Logic
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const tomorrow = new Date(today);
        tomorrow.setDate(today.getDate() + 1);
        const afterTomorrow = new Date(tomorrow);
        afterTomorrow.setDate(tomorrow.getDate() + 1);

        const matchDate = m.scheduledAt ? new Date(m.scheduledAt) : null;
        if (matchDate) {
            matchDate.setHours(0, 0, 0, 0);
        }

        let dateMatch = false;
        if (activeDateTab === 'today') {
            dateMatch = !matchDate || matchDate.getTime() === today.getTime() || m.isLive;
        } else if (activeDateTab === 'tomorrow') {
            dateMatch = matchDate?.getTime() === tomorrow.getTime();
        } else if (activeDateTab === 'upcoming') {
            dateMatch = matchDate ? matchDate.getTime() >= afterTomorrow.getTime() : false;
        } else if (activeDateTab === 'all') {
            dateMatch = true;
        }

        return matchesLevel && matchesSearch && dateMatch
    }), [initialMatches, activeLevel, searchQuery, activeDateTab])

    // Group matches by date
    const groupedMatches = useMemo(() => {
        const groups: { [key: string]: Match[] } = {};

        filteredMatches.forEach(match => {
            let groupKey = "Live & Recent";

            if (match.scheduledAt) {
                const schedDate = new Date(match.scheduledAt);
                groupKey = getDateGroupLabel(schedDate);
            } else if (match.isLive) {
                groupKey = "Live & Recent";
            }

            if (!groups[groupKey]) {
                groups[groupKey] = [];
            }
            groups[groupKey].push(match);
        });

        // Sort groups by date priority
        const sortedGroupKeys = Object.keys(groups).sort((a, b) => {
            const priority: { [key: string]: number } = {
                "Live & Recent": 0,
                "Today": 1,
                "Tomorrow": 2
            };

            const aPriority = priority[a] ?? 3;
            const bPriority = priority[b] ?? 3;

            if (aPriority !== bPriority) {
                return aPriority - bPriority;
            }

            // For other dates, sort chronologically
            return a.localeCompare(b);
        });

        return sortedGroupKeys.map(key => ({
            label: key,
            matches: groups[key]
        }));
    }, [filteredMatches]);

    // Check if a selection is in the bet slip
    const checkSelected = (selectionId: string) => {
        return selections.some(s => s.selectionId === selectionId)
    }

    // Dynamically derive popular and available markets from current matches
    const availableMarkets = useMemo(() => {
        const KNOWN_LABELS: Record<string, string> = {
            winner: 'Match Winner',
            total_points: 'Total Points',
            double_chance: 'Double Chance',
            btts: 'Both Teams to Score',
            draw_no_bet: 'Draw No Bet',
            handicap: 'Handicap',
            winning_margin: 'Winning Margin',
            round_winner: 'Round Winner',
            highest_scoring_round: 'Highest Scoring Round',
            clean_sheet: 'Clean Sheet',
            odd_even: 'Odd / Even',
            no_goal: 'No Goal (0-0)',
            comeback_win: 'Comeback Win',
            comeback_team: 'Comeback Team',
            first_bonus: 'First Bonus',
            late_surge: 'Late Surge',
            h2h: 'Head to Head',
            podium: 'Podium'
        }

        const found = new Set<string>(['winner'])
        filteredMatches.forEach(m => {
            if (!m.extendedOdds) return
            Object.keys(m.extendedOdds).forEach(rawKey => {
                const lower = rawKey.toLowerCase()
                if (lower.includes('double') && lower.includes('chance')) found.add('double_chance')
                else if (lower.includes('both') && lower.includes('score')) found.add('btts')
                else if (lower.includes('draw') && lower.includes('bet')) found.add('draw_no_bet')
                else if (lower.includes('clean') && lower.includes('sheet')) found.add('clean_sheet')
                else if (lower.includes('total') || lower.includes('over/under')) found.add('total_points')
                else if (lower.includes('handicap')) found.add('handicap')
                else if (lower.includes('margin')) found.add('winning_margin')
                else if (lower.includes('highest') && lower.includes('round')) found.add('highest_scoring_round')
                else if (lower.includes('round') && lower.includes('winner')) found.add('round_winner')
                else if (lower.includes('odd') && lower.includes('even')) found.add('odd_even')
                else if (lower.includes('no goal') || lower.includes('0-0')) found.add('no_goal')
            })
        })

        const result: Array<{ id: string; label: string }> = []
        found.forEach(id => {
            result.push({
                id,
                label: KNOWN_LABELS[id] || id.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())
            })
        })
        return result
    }, [filteredMatches])

    // Reset active market if not available in current filtered matches
    useEffect(() => {
        if (availableMarkets.length > 0 && !availableMarkets.find(m => m.id === activeMarket)) {
            setActiveMarket('winner');
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [availableMarkets]);

    // Portal target: the modal must escape PullToRefresh's transformed container,
    // otherwise position:fixed is relative to it and the sheet lands off-screen.
    const [isMounted, setIsMounted] = useState(false)
    useEffect(() => { setIsMounted(true) }, [])

    const nextKickoff = useMemo(() => {
        const upcoming = filteredMatches
            .filter(m => !m.isLive && m.status !== 'finished' && m.status !== 'pending' && m.startTime)
            .sort((a, b) => startTimeToMinutes(a.startTime) - startTimeToMinutes(b.startTime))
        return upcoming[0]?.startTime ?? null
    }, [filteredMatches])

    const liveCount = useMemo(() => filteredMatches.filter(m => m.isLive).length, [filteredMatches])

    const filtersAreDefault = activeLevel === 'university' && activeDateTab === 'all' && searchQuery === ""

    const resetFilters = () => {
        haptics.light()
        setActiveLevel('university')
        setActiveDateTab('all')
        setSearchQuery("")
        setActiveMarket('winner')
    }

    return (
        <div className="w-full">
            {/* Competition hero */}
            <section className="mx-auto w-full max-w-[1400px] px-3 pt-3 sm:px-4 sm:pt-4 md:px-6 lg:px-8">
                <div className="relative overflow-hidden rounded-3xl border border-border/60 bg-card/40 p-4 sm:p-6">
                    <div aria-hidden className="pointer-events-none absolute -right-12 -top-20 h-48 w-48 rounded-full bg-primary/20 blur-3xl" />
                    <div aria-hidden className="pointer-events-none absolute -bottom-24 left-1/4 h-40 w-40 rounded-full bg-violet-600/20 blur-3xl" />

                    <div className="relative flex items-center justify-between gap-3">
                        <div className="min-w-0">
                            <div className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-primary/25 bg-primary/10 px-2.5 py-1">
                                <span className="relative flex h-1.5 w-1.5">
                                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-75" />
                                    <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-primary" />
                                </span>
                                <span className="text-[9px] font-black uppercase tracking-[0.18em] text-primary">
                                    {liveCount > 0 ? `${liveCount} live now` : "UDL Campus · 26/27"}
                                </span>
                            </div>

                            <h1 className="font-display text-[22px] font-black leading-none tracking-tight text-foreground sm:text-3xl">
                                {activeLevel === 'university' ? 'Campus Fixtures' : 'All Fixtures'}
                            </h1>
                        </div>

                        <div className="flex items-center gap-2">
                            <GroupStandingsModal
                                tournamentName="26/27 UDL (University Departmental League)"
                                matches={initialMatches}
                                groups={['Group A', 'Group B', 'Group C', 'Group D', 'Group E', 'Group F']}
                                groupAssignments={{}}
                                allSchools={[]}
                            />
                            <div className="flex shrink-0 rounded-xl border border-border/50 bg-muted/30 p-0.5">
                                {[
                                    { id: 'university', label: 'UDL' },
                                    { id: 'all', label: 'All' }
                                ].map((level) => (
                                    <button
                                        key={level.id}
                                        onClick={() => {
                                            haptics.light();
                                            setActiveLevel(level.id as any);
                                        }}
                                        className={cn(
                                            "rounded-lg px-3 py-1.5 text-[10px] font-black uppercase tracking-wider transition-all",
                                            activeLevel === level.id
                                                ? "brand-gradient text-white shadow-lg shadow-primary/25"
                                                : "text-muted-foreground hover:text-foreground"
                                        )}
                                    >
                                        {level.label}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    <div className="relative mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] font-semibold text-muted-foreground">
                        <span className="tabular">{filteredMatches.length} fixtures</span>
                        <span className="h-1 w-1 rounded-full bg-border" />
                        <span className="tabular">{availableMarkets.length} {availableMarkets.length === 1 ? 'market' : 'markets'}</span>
                        {nextKickoff && (
                            <>
                                <span className="h-1 w-1 rounded-full bg-border" />
                                <span>Kick-off {nextKickoff}</span>
                            </>
                        )}
                    </div>
                </div>
            </section>

            {/* Sticky filter deck */}
            {initialMatches.length > 0 && (
                <div className="sticky top-14 z-30 mt-3 border-y border-border/50 bg-background/90 backdrop-blur-xl md:top-16">
                    <div className="mx-auto w-full max-w-[1400px] space-y-2 px-3 py-2.5 sm:px-4 md:px-6 lg:px-8">
                        <div className="flex items-center gap-2">
                            <div className="no-scrollbar flex flex-1 items-center gap-1 overflow-x-auto rounded-xl bg-muted/30 p-1 md:flex-none" role="tablist" aria-label="Filter fixtures by date">
                                {DATE_TABS.map((tab) => (
                                    <button
                                        key={tab.id}
                                        role="tab"
                                        aria-selected={activeDateTab === tab.id}
                                        onClick={() => {
                                            haptics.light();
                                            setActiveDateTab(tab.id as any);
                                        }}
                                        className={cn(
                                            "whitespace-nowrap rounded-lg px-4 py-1.5 text-[10px] font-black uppercase tracking-wider transition-all md:px-5",
                                            activeDateTab === tab.id
                                                ? "bg-card text-foreground shadow-sm ring-1 ring-border/70"
                                                : "text-muted-foreground hover:text-foreground"
                                        )}
                                    >
                                        {tab.label}
                                    </button>
                                ))}
                            </div>

                            <button
                                onClick={() => {
                                    haptics.light();
                                    setIsSearchOpen(open => !open)
                                }}
                                aria-label={isSearchOpen ? "Close search" : "Search fixtures"}
                                aria-expanded={isSearchOpen}
                                className={cn(
                                    "grid h-9 w-9 shrink-0 place-items-center rounded-xl border transition-colors",
                                    isSearchOpen || searchQuery
                                        ? "border-primary/40 bg-primary/10 text-primary"
                                        : "border-border/60 bg-card/50 text-muted-foreground hover:text-foreground"
                                )}
                            >
                                <Search className="h-4 w-4" />
                            </button>
                        </div>

                        {isSearchOpen && (
                            <div className="relative animate-in fade-in slide-in-from-top-1 duration-200">
                                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                                <input
                                    autoFocus
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder="Search department or stage…"
                                    className="h-10 w-full rounded-xl border border-border/60 bg-card/60 pl-9 pr-9 text-sm text-foreground placeholder:text-muted-foreground/70 focus:border-primary/50 focus:outline-none focus:ring-2 focus:ring-primary/20"
                                />
                                {searchQuery && (
                                    <button
                                        onClick={() => setSearchQuery("")}
                                        aria-label="Clear search"
                                        className="absolute right-2 top-1/2 grid h-6 w-6 -translate-y-1/2 place-items-center rounded-md text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                                    >
                                        <X className="h-3.5 w-3.5" />
                                    </button>
                                )}
                            </div>
                        )}

                        <div className={cn("no-scrollbar fade-r items-center gap-1.5 overflow-x-auto pb-0.5", availableMarkets.length > 0 ? "flex" : "hidden")} role="tablist" aria-label="Filter fixtures by market">
                            {availableMarkets.map((m) => (
                                <button
                                    key={m.id}
                                    role="tab"
                                    aria-selected={activeMarket === m.id}
                                    onClick={() => {
                                        haptics.light();
                                        setActiveMarket(m.id as any);
                                    }}
                                    className={cn(
                                        "whitespace-nowrap rounded-lg px-3.5 py-1.5 text-[10px] font-black uppercase tracking-wider transition-all",
                                        activeMarket === m.id
                                            ? "bg-card text-foreground shadow-sm ring-1 ring-border/70"
                                            : "text-muted-foreground hover:bg-muted/40 hover:text-foreground"
                                    )}
                                >
                                    {m.label}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* Fixture list */}
            <div className="mx-auto w-full max-w-[1400px] px-3 pt-4 sm:px-4 md:px-6 lg:px-8">
                {groupedMatches.length > 0 ? (
                    groupedMatches.map((group) => (
                        <section key={group.label} className="mb-5 last:mb-2">
                            <header className="mb-2 flex items-center gap-2 px-0.5">
                                <Calendar className="h-3.5 w-3.5 text-primary" />
                                <h2 className="text-[11px] font-black uppercase tracking-[0.14em] text-foreground">
                                    {group.label}
                                </h2>
                                <span className="tabular rounded-full border border-border/60 bg-muted/30 px-1.5 py-0.5 text-[9px] font-black text-muted-foreground">
                                    {group.matches.length}
                                </span>
                                <div className="h-px flex-1 bg-border/50" />
                            </header>

                            <div className="grid grid-cols-1 gap-2 md:grid-cols-2 xl:grid-cols-3">
                                {group.matches.map((match) => (
                                    <MatchRow
                                        key={match.id}
                                        match={match}
                                        activeMarket={activeMarket}
                                        onOddsClick={addSelection}
                                        checkSelected={checkSelected}
                                        onMoreClick={(m) => setSelectedMatchForDetails(m)}
                                    />
                                ))}
                            </div>
                        </section>
                    ))
                ) : (
                    <div className="mt-6 flex flex-col items-center gap-4 rounded-3xl border border-dashed border-border/70 bg-card/30 px-6 py-14 text-center">
                        <div className="grid h-14 w-14 place-items-center rounded-2xl border border-border/60 bg-muted/40">
                            <Trophy className="h-6 w-6 text-muted-foreground" />
                        </div>
                        <div className="space-y-1">
                            <p className="text-sm font-black text-foreground">No fixtures match these filters</p>
                            <p className="text-[11px] font-semibold text-muted-foreground">
                                Try another day, market or search term.
                            </p>
                        </div>
                        {!filtersAreDefault && (
                            <button
                                onClick={resetFilters}
                                className="inline-flex items-center gap-1.5 rounded-xl border border-border/70 bg-card/70 px-3.5 py-2 text-[10px] font-black uppercase tracking-wider text-foreground transition-colors hover:border-primary/40"
                            >
                                <RotateCcw className="h-3 w-3" /> Reset filters
                            </button>
                        )}
                    </div>
                )}

                {initialMatches.length === 0 && (
                    <div className="mt-6 flex flex-col items-center gap-3 rounded-3xl border border-dashed border-border/70 bg-card/30 px-6 py-14 text-center">
                        <div className="grid h-14 w-14 place-items-center rounded-2xl border border-border/60 bg-muted/40">
                            <Sparkles className="h-6 w-6 text-primary" />
                        </div>
                        <p className="text-sm font-black text-foreground">Fixtures drop soon</p>
                        <p className="max-w-xs text-[11px] font-semibold text-muted-foreground">
                            Matchday odds go live at 10:00 AM. Check back for the next campus round.
                        </p>
                    </div>
                )}
            </div>

            {selectedMatchForDetails && isMounted && createPortal(
                <MatchDetailsModal
                    match={selectedMatchForDetails}
                    onClose={() => setSelectedMatchForDetails(null)}
                    onOddsClick={addSelection}
                    checkSelected={checkSelected}
                />,
                document.body
            )}
        </div>
    )
}
