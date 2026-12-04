import type { Match } from "./types"

export type MatchOutcome = "W" | "D" | "L"

export interface TeamFormMatch {
    matchId: string
    date: string | null
    stage: string
    matchday: string | null
    tournamentName?: string | null
    teamScore: number
    opponentId: string
    opponentName: string
    opponentScore: number
    outcome: MatchOutcome
}

export interface HeadToHeadMatch {
    matchId: string
    date: string | null
    stage: string
    matchday: string | null
    tournamentName?: string | null
    teamAScore: number
    teamBScore: number
    winnerId: string | "X" | null
}

export interface HeadToHeadSummary {
    totalMatches: number
    teamAWins: number
    draws: number
    teamBWins: number
    teamAGoals: number
    teamBGoals: number
    matches: HeadToHeadMatch[]
}

export interface StandingEntry {
    rank: number
    schoolId: string
    schoolName: string
    played: number
    won: number
    drawn: number
    lost: number
    gf: number
    ga: number
    gd: number
    points: number
    form: MatchOutcome[]
}

export interface MatchInsightsData {
    matchId: string
    tournamentId: string | null
    tournamentName: string | null
    groupName: string | null
    standings: StandingEntry[]
    previousFive: Record<string, TeamFormMatch[]>
    h2h: HeadToHeadSummary | null
    updatedAt: string
}

export function isMatchCompleted(match: Pick<Match, "status">): boolean {
    return match.status === "finished" || match.status === "settled"
}

export function getMatchTimestamp(match: Pick<Match, "lastTickAt" | "scheduledAt" | "createdAt">): number {
    const raw = match.scheduledAt ?? match.lastTickAt ?? match.createdAt
    if (!raw) return 0
    const ts = new Date(raw).getTime()
    return Number.isNaN(ts) ? 0 : ts
}

export function getParticipantScore(
    match: Pick<Match, "result" | "participants">,
    schoolId: string
): number {
    const scoresMap = match.result?.scores
    if (scoresMap && scoresMap[schoolId] !== undefined) {
        const val = Number(scoresMap[schoolId])
        if (!Number.isNaN(val)) return val
    }
    const participant = (match.participants || []).find(p => p.schoolId === schoolId)
    if (participant && participant.result !== undefined && participant.result !== null) {
        const parsed = typeof participant.result === "number"
            ? participant.result
            : parseInt(String(participant.result), 10)
        if (!Number.isNaN(parsed)) return parsed
    }
    return 0
}

function resolveOutcome(match: Match, schoolId: string, myScore: number, oppScore: number): MatchOutcome {
    const winner = match.result?.winner
    if (winner === "X" || winner === "draw") return "D"
    if (winner && winner === schoolId) return "W"
    if (winner && winner !== schoolId) return "L"
    if (myScore > oppScore) return "W"
    if (myScore < oppScore) return "L"
    return "D"
}

export function getTeamPreviousMatches(
    schoolId: string,
    allMatches: Match[],
    limit?: number
): TeamFormMatch[] {
    const sorted = allMatches
        .filter(m => isMatchCompleted(m) && (m.participants || []).some(p => p.schoolId === schoolId))
        .sort((a, b) => getMatchTimestamp(b) - getMatchTimestamp(a))

    const completed = typeof limit === "number" ? sorted.slice(0, limit) : sorted

    return completed.map(m => {
        const parts = m.participants || []
        const others = parts.filter(p => p.schoolId !== schoolId)
        const myScore = getParticipantScore(m, schoolId)

        let opponentId = others[0]?.schoolId || ""
        let opponentName = others.map(o => o.name).join(" / ") || "Opponent"
        let opponentScore = 0

        if (others.length === 1) {
            opponentScore = getParticipantScore(m, others[0].schoolId)
        } else if (others.length > 1) {
            // Multi-team contest (e.g. 3-school quiz): compare against highest other scorer
            let topOpp = others[0]
            let topScore = getParticipantScore(m, topOpp.schoolId)
            for (const o of others.slice(1)) {
                const sc = getParticipantScore(m, o.schoolId)
                if (sc > topScore) {
                    topScore = sc
                    topOpp = o
                }
            }
            opponentId = topOpp.schoolId
            opponentName = others.map(o => o.name).join(" & ")
            opponentScore = topScore
        }

        const dateRaw = m.scheduledAt ?? m.lastTickAt ?? m.createdAt ?? null
        const date = dateRaw ? new Date(dateRaw).toISOString() : null

        return {
            matchId: m.id,
            date,
            stage: m.stage,
            matchday: m.matchday ?? null,
            tournamentName: m.tournamentName ?? null,
            teamScore: myScore,
            opponentId,
            opponentName,
            opponentScore,
            outcome: resolveOutcome(m, schoolId, myScore, opponentScore),
        }
    })
}

export function computeHeadToHead(
    teamAId: string,
    teamBId: string,
    allMatches: Match[]
): HeadToHeadSummary {
    const h2hMatches = allMatches
        .filter(m => {
            if (!isMatchCompleted(m)) return false
            const ids = (m.participants || []).map(p => p.schoolId)
            return ids.includes(teamAId) && ids.includes(teamBId)
        })
        .sort((a, b) => getMatchTimestamp(b) - getMatchTimestamp(a))

    let teamAWins = 0
    let draws = 0
    let teamBWins = 0
    let teamAGoals = 0
    let teamBGoals = 0

    const mapped: HeadToHeadMatch[] = h2hMatches.map(m => {
        const sA = getParticipantScore(m, teamAId)
        const sB = getParticipantScore(m, teamBId)
        teamAGoals += sA
        teamBGoals += sB

        const winner = m.result?.winner
        let resolvedWinner: string | "X" | null = null
        if (winner === teamAId || (!winner && sA > sB)) {
            teamAWins++
            resolvedWinner = teamAId
        } else if (winner === teamBId || (!winner && sB > sA)) {
            teamBWins++
            resolvedWinner = teamBId
        } else {
            draws++
            resolvedWinner = "X"
        }

        const dateRaw = m.scheduledAt ?? m.lastTickAt ?? m.createdAt ?? null
        return {
            matchId: m.id,
            date: dateRaw ? new Date(dateRaw).toISOString() : null,
            stage: m.stage,
            matchday: m.matchday ?? null,
            tournamentName: m.tournamentName ?? null,
            teamAScore: sA,
            teamBScore: sB,
            winnerId: resolvedWinner,
        }
    })

    return {
        totalMatches: mapped.length,
        teamAWins,
        draws,
        teamBWins,
        teamAGoals,
        teamBGoals,
        matches: mapped,
    }
}

export function computeTournamentStandings(
    tournamentMatches: Match[],
    options?: {
        groupName?: string | null
        seededTeams?: Array<{ id: string; name: string }>
    }
): StandingEntry[] {
    const rows: Record<string, Omit<StandingEntry, "rank" | "gd">> = {}

    for (const t of options?.seededTeams || []) {
        rows[t.id] = {
            schoolId: t.id,
            schoolName: t.name,
            played: 0,
            won: 0,
            drawn: 0,
            lost: 0,
            gf: 0,
            ga: 0,
            points: 0,
            form: [],
        }
    }

    const groupName = options?.groupName || null
    const relevantMatches = tournamentMatches
        .filter(m => {
            if (!isMatchCompleted(m)) return false
            if (!groupName) return true
            return m.group === groupName || m.stage === groupName
        })
        .sort((a, b) => getMatchTimestamp(a) - getMatchTimestamp(b))

    for (const m of relevantMatches) {
        const parts = m.participants || []
        if (parts.length < 2) continue

        for (const p of parts) {
            if (!rows[p.schoolId]) {
                rows[p.schoolId] = {
                    schoolId: p.schoolId,
                    schoolName: p.name,
                    played: 0,
                    won: 0,
                    drawn: 0,
                    lost: 0,
                    gf: 0,
                    ga: 0,
                    points: 0,
                    form: [],
                }
            }
        }

        if (parts.length === 2) {
            const [p1, p2] = parts
            const s1 = getParticipantScore(m, p1.schoolId)
            const s2 = getParticipantScore(m, p2.schoolId)
            const r1 = rows[p1.schoolId]
            const r2 = rows[p2.schoolId]
            r1.played++
            r2.played++
            r1.gf += s1
            r1.ga += s2
            r2.gf += s2
            r2.ga += s1

            const o1 = resolveOutcome(m, p1.schoolId, s1, s2)
            const o2 = resolveOutcome(m, p2.schoolId, s2, s1)
            r1.form.push(o1)
            r2.form.push(o2)

            if (o1 === "W") {
                r1.won++
                r1.points += 3
                r2.lost++
            } else if (o2 === "W") {
                r2.won++
                r2.points += 3
                r1.lost++
            } else {
                r1.drawn++
                r1.points += 1
                r2.drawn++
                r2.points += 1
            }
        } else {
            // Multi-team contest standings fallback
            const winner = m.result?.winner
            for (const p of parts) {
                const sc = getParticipantScore(m, p.schoolId)
                const others = parts.filter(x => x.schoolId !== p.schoolId)
                const maxOther = Math.max(...others.map(x => getParticipantScore(m, x.schoolId)))
                const r = rows[p.schoolId]
                r.played++
                r.gf += sc
                r.ga += maxOther
                const isWin = winner ? winner === p.schoolId : sc > maxOther
                if (isWin) {
                    r.won++
                    r.points += 3
                    r.form.push("W")
                } else {
                    r.lost++
                    r.form.push("L")
                }
            }
        }
    }

    return Object.values(rows)
        .map(r => ({
            ...r,
            gd: r.gf - r.ga,
            form: r.form.slice(-5).reverse(), // newest first
        }))
        .sort((a, b) => {
            if (b.points !== a.points) return b.points - a.points
            if (b.gd !== a.gd) return b.gd - a.gd
            if (b.gf !== a.gf) return b.gf - a.gf
            if (b.won !== a.won) return b.won - a.won
            return a.schoolName.localeCompare(b.schoolName)
        })
        .map((row, idx) => ({
            ...row,
            rank: idx + 1,
        }))
}
