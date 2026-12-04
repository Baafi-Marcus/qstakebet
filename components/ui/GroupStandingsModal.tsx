"use client"

import { useState, useEffect } from "react"
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { ChartBarIcon as BarChart2, TrophyIcon as Trophy } from "@heroicons/react/24/solid"
import type { Match } from "@/lib/types"
import { getTournamentMatchesAction } from "@/lib/data"

// Official 26/27 UDL Group Stage grouping as confirmed by the official UMaT SRC flyer:
export const OFFICIAL_UDL_GROUPS: Record<string, Array<{ id: string, name: string }>> = {
    "Group A": [
        { id: "sch-umat-robotics-ai", name: "Robotics Engineering and A.I." },
        { id: "sch-umat-mechanical", name: "Mechanical Engineering" },
        { id: "sch-umat-natural-gas", name: "Natural Gas Engineering" },
        { id: "sch-umat-geomatic", name: "Geomatic Engineering" }
    ],
    "Group B": [
        { id: "sch-umat-mathematics", name: "Mathematics" },
        { id: "sch-umat-renewable", name: "Renewable Engineering" },
        { id: "sch-umat-pet-geosciences", name: "Petroleum Geosciences" },
        { id: "sch-umat-geological", name: "Geological Engineering" }
    ],
    "Group C": [
        { id: "sch-umat-infotech", name: "Information Systems and Tech." },
        { id: "sch-umat-land-admin", name: "Land Administration" },
        { id: "sch-umat-logistics-transport", name: "Logistics and Transport Mgmt." },
        { id: "sch-umat-cyber-sec", name: "Cyber Security" }
    ],
    "Group D": [
        { id: "sch-umat-compsci", name: "Computer Science and Engineering" },
        { id: "sch-umat-electrical", name: "Electrical and Electronic Engineering" },
        { id: "sch-umat-chemical", name: "Chemical Engineering" },
        { id: "sch-umat-mining", name: "Mining Engineering" }
    ],
    "Group E": [
        { id: "sch-umat-minerals", name: "Minerals Engineering" },
        { id: "sch-umat-environmental-safety", name: "Environmental and Safety" },
        { id: "sch-umat-petroleum", name: "Petroleum Engineering" },
        { id: "sch-umat-spatial-planning", name: "Spatial Planning" }
    ],
    "Group F": [
        { id: "sch-umat-data-science", name: "Statistical Data Science" },
        { id: "sch-umat-economics-mgmt", name: "Economics & Industrial Organization" },
        { id: "sch-umat-pet-refining", name: "Petroleum Refining & Petrochemical Engineering" },
        { id: "sch-umat-finance-data-sci", name: "Finance and Data Science" }
    ]
}

interface GroupStandingsModalProps {
    tournamentName?: string
    matches: Match[]
    groups?: string[]
}

export function GroupStandingsModal({
    tournamentName = "26/27 UDL (University Departmental League)",
    matches,
    groups = ['Group A', 'Group B', 'Group C', 'Group D', 'Group E', 'Group F'],
}: GroupStandingsModalProps) {
    const [isOpen, setIsOpen] = useState(false)
    const [allTournamentMatches, setAllTournamentMatches] = useState<Match[]>(matches)

    // When modal opens or matches update, ensure we also load all historical/finished matches for the tournament
    useEffect(() => {
        if (isOpen) {
            getTournamentMatchesAction("tourn-udl-26-27").then(res => {
                if (res && res.length > 0) {
                    setAllTournamentMatches(res)
                }
            })
        }
    }, [isOpen])

    const activeMatches = allTournamentMatches.length > 0 ? allTournamentMatches : matches

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
                <Button variant="outline" className="h-10 px-4 rounded-xl bg-card border-border/60 hover:bg-muted text-foreground transition-all gap-2 font-bold uppercase tracking-wider text-[11px] shadow-sm">
                    <BarChart2 className="h-4 w-4 text-primary" />
                    Standings
                </Button>
            </DialogTrigger>
            <DialogContent className="max-w-3xl bg-card border-border/70 p-0 flex flex-col gap-0 max-h-[85dvh] overflow-hidden rounded-[2rem] shadow-2xl">
                <DialogHeader className="shrink-0 p-5 pb-3 border-b border-border/50">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="p-2.5 rounded-xl bg-primary/10 border border-primary/20 text-primary">
                                <Trophy className="h-5 w-5" />
                            </div>
                            <div>
                                <DialogTitle className="text-lg font-black text-foreground uppercase tracking-tight">26/27 UDL Group Stage Standings</DialogTitle>
                                <p className="text-muted-foreground text-[10px] font-bold uppercase tracking-widest">{tournamentName}</p>
                            </div>
                        </div>
                    </div>
                </DialogHeader>

                <div className="flex-1 min-h-0 p-5 pt-3 pb-6 space-y-5 overflow-y-auto overscroll-contain custom-scrollbar">
                    {groups.map(group => {
                        const officialTeams = OFFICIAL_UDL_GROUPS[group] || []
                        const rows: Record<string, any> = {}

                        // 1. Initialize all 4 official departments in this group
                        officialTeams.forEach(t => {
                            rows[t.id] = {
                                id: t.id,
                                name: t.name,
                                p: 0,
                                w: 0,
                                d: 0,
                                l: 0,
                                gf: 0,
                                ga: 0,
                                pts: 0
                            }
                        })

                        // 2. Identify matches belonging to this group
                        const groupMatches = activeMatches.filter(m => (m.group === group || m.stage === group))

                        // 3. Tally completed match scores
                        const gFinished = groupMatches.filter(m => (m.status === 'finished' || m.status === 'settled'))
                        gFinished.forEach(m => {
                            if (!m.participants || m.participants.length < 2) return
                            const [p1, p2] = m.participants

                            const resObj = (m.result as any) || {}
                            const scoresMap = resObj.scores || {}

                            const getScore = (p: any) => {
                                if (scoresMap[p.schoolId] !== undefined) return Number(scoresMap[p.schoolId])
                                if (typeof p.result === 'number') return p.result
                                const parsed = parseInt(String(p.result ?? ""))
                                return Number.isNaN(parsed) ? 0 : parsed
                            }

                            const s1 = getScore(p1)
                            const s2 = getScore(p2)

                            // Ensure both rows exist
                            ;[p1, p2].forEach(p => {
                                if (!rows[p.schoolId]) {
                                    rows[p.schoolId] = { id: p.schoolId, name: p.name, p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, pts: 0 }
                                }
                            })

                            const r1 = rows[p1.schoolId]
                            const r2 = rows[p2.schoolId]
                            if (r1 && r2) {
                                r1.p++; r2.p++
                                r1.gf += s1; r1.ga += s2
                                r2.gf += s2; r2.ga += s1

                                if (s1 > s2) {
                                    r1.w++; r1.pts += 3; r2.l++
                                } else if (s2 > s1) {
                                    r2.w++; r2.pts += 3; r1.l++
                                } else {
                                    r1.d++; r1.pts++; r2.d++; r2.pts++
                                }
                            }
                        })

                        const sorted = Object.values(rows).sort((a: any, b: any) => {
                            if (b.pts !== a.pts) return b.pts - a.pts
                            const gdDiff = (b.gf - b.ga) - (a.gf - a.ga)
                            if (gdDiff !== 0) return gdDiff
                            return b.gf - a.gf
                        })

                        const hasPlayed = gFinished.length > 0

                        return (
                            <div key={group} className="border border-border/60 bg-muted/20 rounded-2xl overflow-hidden shadow-sm">
                                <div className="px-4 py-2.5 bg-muted/40 flex items-center justify-between border-b border-border/50">
                                    <div className="flex items-center gap-2">
                                        <span className="text-xs font-black text-foreground uppercase tracking-wide">{group}</span>
                                        <span className="text-[10px] text-muted-foreground font-semibold">({officialTeams.length} Teams)</span>
                                    </div>
                                    <span className={`text-[9px] font-black uppercase tracking-widest px-2.5 py-0.5 rounded-full ${hasPlayed ? 'bg-primary/10 text-primary border border-primary/25' : 'bg-muted text-muted-foreground border border-border/40'}`}>
                                        {hasPlayed ? `${gFinished.length} Match${gFinished.length > 1 ? 'es' : ''} Played` : 'Upcoming'}
                                    </span>
                                </div>
                                <div className="overflow-x-auto">
                                    <table className="w-full text-xs">
                                        <thead>
                                            <tr className="border-b border-border/50 text-muted-foreground text-[9px] uppercase tracking-wider bg-background/30">
                                                <th className="text-left px-4 py-2 font-black w-8">#</th>
                                                <th className="text-left px-0 pr-2 py-2 font-black">Department</th>
                                                <th className="text-center px-2 py-2 font-black w-10">P</th>
                                                <th className="text-center px-2 py-2 font-black w-10">W</th>
                                                <th className="text-center px-2 py-2 font-black w-10">D</th>
                                                <th className="text-center px-2 py-2 font-black w-10">L</th>
                                                <th className="text-center px-2 py-2 font-black w-12">GD</th>
                                                <th className="text-center px-3 py-2 font-black w-12 text-foreground">PTS</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {sorted.map((s: any, idx: number) => {
                                                const gd = s.gf - s.ga
                                                return (
                                                    <tr key={s.id} className="border-b last:border-0 border-border/40 hover:bg-muted/40 transition-colors">
                                                        <td className="px-4 py-2.5">
                                                            <span className={`w-5 h-5 inline-flex items-center justify-center rounded-md text-[10px] font-black ${idx === 0 ? 'bg-amber-500/15 text-amber-500 border border-amber-500/30' : (idx === 1 ? 'bg-primary/15 text-primary border border-primary/30' : 'bg-muted/60 text-muted-foreground')}`}>
                                                                {idx + 1}
                                                            </span>
                                                        </td>
                                                        <td className="py-2.5 pr-2 font-bold text-foreground text-xs truncate max-w-[220px]">
                                                            {s.name}
                                                        </td>
                                                        <td className="text-center px-2 py-2.5 text-muted-foreground font-semibold">{s.p}</td>
                                                        <td className="text-center px-2 py-2.5 text-emerald-500 font-bold">{s.w}</td>
                                                        <td className="text-center px-2 py-2.5 text-amber-500 font-bold">{s.d}</td>
                                                        <td className="text-center px-2 py-2.5 text-red-400 font-bold">{s.l}</td>
                                                        <td className="text-center px-2 py-2.5 text-muted-foreground font-semibold tabular">
                                                            {gd > 0 ? `+${gd}` : gd}
                                                        </td>
                                                        <td className="text-center px-3 py-2.5 font-black text-primary text-sm tabular">
                                                            {s.pts}
                                                        </td>
                                                    </tr>
                                                )
                                            })}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )
                    })}
                </div>
            </DialogContent>
        </Dialog>
    )
}
