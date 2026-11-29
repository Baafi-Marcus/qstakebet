"use client"

import { useState } from "react"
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

interface GroupStandingsModalProps {
    tournamentName?: string
    matches: Match[]
    groups?: string[]
    groupAssignments?: Record<string, string>
    allSchools?: Array<{ id: string, name: string }>
}

export function GroupStandingsModal({
    tournamentName = "26/27 UDL (University Departmental League)",
    matches,
    groups = ['Group A', 'Group B', 'Group C', 'Group D', 'Group E', 'Group F'],
    groupAssignments = {},
    allSchools = []
}: GroupStandingsModalProps) {
    const [isOpen, setIsOpen] = useState(false)

    // Deduce active groups from matches if not provided
    const effectiveGroups = groups && groups.length > 0 ? groups : Array.from(
        new Set(matches.map(m => m.group || (m.stage?.startsWith('Group ') ? m.stage : null)).filter(Boolean))
    ) as string[]

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
                <Button variant="outline" className="h-10 px-4 rounded-xl bg-card border-border/60 hover:bg-muted text-foreground transition-all gap-2 font-bold uppercase tracking-wider text-[11px] shadow-sm">
                    <BarChart2 className="h-4 w-4 text-primary" />
                    Standings
                </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl bg-card border-border/70 p-0 overflow-hidden rounded-[2rem] shadow-2xl">
                <DialogHeader className="p-5 pb-3 border-b border-border/50">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="p-2.5 rounded-xl bg-primary/10 border border-primary/20 text-primary">
                                <Trophy className="h-5 w-5" />
                            </div>
                            <div>
                                <DialogTitle className="text-lg font-black text-foreground uppercase tracking-tight">UDL League Standings</DialogTitle>
                                <p className="text-muted-foreground text-[10px] font-bold uppercase tracking-widest">{tournamentName}</p>
                            </div>
                        </div>
                    </div>
                </DialogHeader>

                <div className="p-5 pt-3 space-y-5 max-h-[75vh] overflow-y-auto custom-scrollbar">
                    {effectiveGroups.map(group => {
                        // Match either m.group === group OR m.stage === group
                        const groupMatches = matches.filter(m => (m.group === group || m.stage === group))
                        const rows: Record<string, any> = {}

                        // First, pre-populate all teams known to belong to this group from the matches
                        groupMatches.forEach(m => {
                            m.participants?.forEach(p => {
                                if (p.schoolId && !rows[p.schoolId]) {
                                    rows[p.schoolId] = { id: p.schoolId, name: p.name, p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, pts: 0 }
                                }
                            })
                        })

                        // Also include any assigned schools
                        allSchools.filter(s => groupAssignments[s.id] === group).forEach(s => {
                            if (!rows[s.id]) {
                                rows[s.id] = { id: s.id, name: s.name, p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, pts: 0 }
                            }
                        })

                        // Now tally completed/finished match scores
                        const gFinished = groupMatches.filter(m => (m.status === 'finished' || m.status === 'settled'))
                        gFinished.forEach(m => {
                            if (!m.participants || m.participants.length < 2) return
                            const [p1, p2] = m.participants

                            // Retrieve score from participant.result or match.result.scores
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

                            ;[p1, p2].forEach(p => {
                                if (!rows[p.schoolId]) rows[p.schoolId] = { id: p.schoolId, name: p.name, p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, pts: 0 }
                            })

                            const r1 = rows[p1.schoolId], r2 = rows[p2.schoolId]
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
                        })

                        const sorted = Object.values(rows).sort((a: any, b: any) => b.pts - a.pts || (b.gf - b.ga) - (a.gf - a.ga) || b.gf - a.gf)
                        if (sorted.length === 0) return null

                        const hasPlayed = gFinished.length > 0

                        return (
                            <div key={group} className="border border-border/60 bg-muted/20 rounded-2xl overflow-hidden shadow-sm">
                                <div className="px-4 py-2.5 bg-muted/40 flex items-center justify-between border-b border-border/50">
                                    <span className="text-xs font-black text-foreground uppercase tracking-wide">{group}</span>
                                    <span className={`text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full ${hasPlayed ? 'bg-primary/10 text-primary border border-primary/20' : 'bg-muted text-muted-foreground'}`}>
                                        {hasPlayed ? `${gFinished.length} Played` : 'Upcoming'}
                                    </span>
                                </div>
                                <div className="overflow-x-auto">
                                    <table className="w-full text-xs">
                                        <thead>
                                            <tr className="border-b border-border/50 text-muted-foreground text-[9px] uppercase tracking-wider bg-background/30">
                                                <th className="text-left px-4 py-2 font-black">#</th>
                                                <th className="text-left px-0 pr-2 py-2 font-black">Department</th>
                                                <th className="text-center px-2 py-2 font-black">P</th>
                                                <th className="text-center px-2 py-2 font-black">W</th>
                                                <th className="text-center px-2 py-2 font-black">D</th>
                                                <th className="text-center px-2 py-2 font-black">L</th>
                                                <th className="text-center px-2 py-2 font-black">GD</th>
                                                <th className="text-center px-3 py-2 font-black text-foreground">PTS</th>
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
                                                        <td className="py-2.5 pr-2 font-bold text-foreground text-xs truncate max-w-[180px]">{s.name}</td>
                                                        <td className="text-center px-2 py-2.5 text-muted-foreground font-semibold">{s.p}</td>
                                                        <td className="text-center px-2 py-2.5 text-emerald-500 font-bold">{s.w}</td>
                                                        <td className="text-center px-2 py-2.5 text-amber-500 font-bold">{s.d}</td>
                                                        <td className="text-center px-2 py-2.5 text-red-400 font-bold">{s.l}</td>
                                                        <td className="text-center px-2 py-2.5 text-muted-foreground font-semibold tabular">{gd > 0 ? `+${gd}` : gd}</td>
                                                        <td className="text-center px-3 py-2.5 font-black text-primary text-sm tabular">{s.pts}</td>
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
