"use server"

import { db } from "@/lib/db"
import { matches, schools, tournaments } from "@/lib/db/schema"
import { Match } from "@/lib/types"
import { eq, like, desc, and, or, ne, gt, sql, inArray } from "drizzle-orm"
import { unstable_cache } from "next/cache"
import {
    computeHeadToHead,
    computeTournamentStandings,
    getTeamPreviousMatches,
    type MatchInsightsData,
    type TeamFormMatch
} from "@/lib/match-insights"

// Helper to cast DB result to Match type
function mapDbMatchToMatch(dbMatch: unknown): Match {
    const m = dbMatch as Record<string, unknown>;
    return {
        id: m.id as string,
        tournamentId: (m.tournamentId as string) || null,
        startTime: (m.startTime as string) || "",
        scheduledAt: m.scheduledAt ? new Date(m.scheduledAt as string | Date).toISOString() : null,
        status: (m.status as string) || "upcoming",
        isLive: Boolean(m.isLive),
        isVirtual: Boolean(m.isVirtual),
        stage: (m.stage as string) || "",
        group: (m.group as string) || (typeof m.stage === 'string' && m.stage.startsWith('Group ') ? m.stage : null),
        matchday: (m.matchday as string) || null,
        sportType: (m.sportType as string) || "football",
        gender: (m.gender as string) || "male",
        participants: (m.participants as Match['participants']) || [],
        odds: (m.odds as Match['odds']) || {},
        extendedOdds: (m.extendedOdds as Match['extendedOdds']) || undefined,
        margin: typeof m.margin === 'number' ? m.margin : 0.1,
        currentRound: typeof m.currentRound === 'number' ? m.currentRound : 0,
        liveMetadata: m.liveMetadata || null,
        result: (m.result as Match['result']) || null,
        lastTickAt: m.lastTickAt ? new Date(m.lastTickAt as string | Date).toISOString() : null,
        createdAt: m.createdAt ? new Date(m.createdAt as string | Date).toISOString() : null,
    }
}

// Reuseable filter for "Active/Recent" matches
const getActiveMatchFilter = (twentyFourHoursAgo: Date) => {
    return and(
        eq(matches.isVirtual, false),
        or(
            // 1. Matches that are NOT finished, settled, or cancelled
            and(
                ne(matches.status, "finished"),
                ne(matches.status, "settled"),
                ne(matches.status, "cancelled")
            ),
            // 2. Finished or Settled matches within last 24h
            and(
                or(eq(matches.status, "finished"), eq(matches.status, "settled")),
                or(
                    gt(matches.lastTickAt, twentyFourHoursAgo),
                    and(sql`${matches.lastTickAt} IS NULL`, gt(matches.createdAt, twentyFourHoursAgo))
                )
            ),
            // 3. Cancelled matches within last 24h
            and(
                eq(matches.status, "cancelled"),
                gt(matches.createdAt, twentyFourHoursAgo)
            )
        )
    )
}

export const getAllMatches = unstable_cache(
    async (): Promise<Match[]> => {
        const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000)

        const results = await db.select({
            match: matches,
            region: tournaments.region,
            level: tournaments.level
        })
            .from(matches)
            .leftJoin(tournaments, eq(matches.tournamentId, tournaments.id))
            .where(getActiveMatchFilter(twentyFourHoursAgo))

        return results.map(r => ({
            ...mapDbMatchToMatch(r.match),
            region: r.region || undefined,
            level: r.level || undefined
        }))
    },
    ["matches-all"],
    { revalidate: 30, tags: ["matches"] }
)

export async function getAllMatchesWithTournaments() {
    const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000)

    const results = await db.select({
        match: matches,
        region: tournaments.region,
        level: tournaments.level
    })
        .from(matches)
        .leftJoin(tournaments, eq(matches.tournamentId, tournaments.id))
        .where(getActiveMatchFilter(twentyFourHoursAgo))

    return results.map(r => ({
        ...mapDbMatchToMatch(r.match),
        region: r.region,
        level: r.level
    }))
}

export const getFeaturedMatches = unstable_cache(
    async (): Promise<Match[]> => {
        const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000)

        const results = await db.select({
            match: matches,
            tournamentName: tournaments.name,
            level: tournaments.level,
            region: tournaments.region
        })
            .from(matches)
            .leftJoin(tournaments, eq(matches.tournamentId, tournaments.id))
            .where(getActiveMatchFilter(twentyFourHoursAgo))
            .orderBy(desc(matches.isLive), desc(matches.startTime))

        return results.map(r => ({
            ...mapDbMatchToMatch(r.match),
            tournamentName: r.tournamentName || null,
            level: r.level || undefined,
            region: r.region || undefined
        }))
    },
    ["matches-featured"],
    { revalidate: 60, tags: ["matches"] }
)

export async function getMatchById(id: string): Promise<Match | undefined> {
    const results = await db.select().from(matches).where(eq(matches.id, id))
    if (results.length === 0) return undefined
    return mapDbMatchToMatch(results[0])
}

export async function getMatchesByStage(stageSlug: string): Promise<Match[]> {
    const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000)

    const results = await db.select().from(matches).where(
        and(
            like(matches.stage, `%${stageSlug}%`),
            or(
                ne(matches.status, "finished"),
                ne(matches.status, "settled"),
                and(
                    or(eq(matches.status, "finished"), eq(matches.status, "settled")),
                    or(
                        gt(matches.lastTickAt, twentyFourHoursAgo),
                        and(sql`${matches.lastTickAt} IS NULL`, gt(matches.createdAt, twentyFourHoursAgo))
                    )
                )
            )
        )
    )
    return results.map(mapDbMatchToMatch)
}

export async function getAllSchools() {
    if (!process.env.DATABASE_URL) {
        console.error("❌ DATABASE_URL is missing in technical environment");
    }
    try {
        const result = await db.select().from(schools);
        console.log(`✅ Successfully fetched ${result.length} schools`);
        return result;
    } catch (error) {
        console.error("❌ Failed to fetch schools from database:", error);
        throw error;
    }
}

export async function getTournamentMatchesAction(tournamentId: string): Promise<Match[]> {
    try {
        const rows = await db.select().from(matches).where(eq(matches.tournamentId, tournamentId))
        return rows.map(mapDbMatchToMatch)
    } catch (e) {
        console.error("Failed to fetch tournament matches for standings:", e)
        return []
    }
}

export async function getTournamentWithStandings(tournamentId: string) {
    const tData = await db.select().from(tournaments).where(eq(tournaments.id, tournamentId)).limit(1);
    if (tData.length === 0) return null;
    const tournament = tData[0];

    const matchData = await db.select().from(matches).where(eq(matches.tournamentId, tournamentId));
    const schoolIds = Array.from(new Set(matchData.flatMap(m => (m.participants as any[]).map((p: any) => p.schoolId))));

    const schoolData = schoolIds.length > 0
        ? await db.select().from(schools).where(sql`${schools.id} = ANY(${schoolIds})`)
        : [];

    return { tournament, matches: matchData, schools: schoolData };
}

export const getAllActiveTournaments = unstable_cache(
    async () => {
        return db.select().from(tournaments).where(eq(tournaments.status, 'active'));
    },
    ["tournaments-active"],
    { revalidate: 60, tags: ["tournaments"] }
)

/**
 * Fetches live match insights (current group/league standings, each team's previous 5 matches,
 * and head-to-head history) directly from the database so UI stats stay up to date.
 */
export async function getMatchInsightsAction(matchId: string): Promise<MatchInsightsData | null> {
    try {
        const targetRows = await db.select().from(matches).where(eq(matches.id, matchId)).limit(1);
        if (targetRows.length === 0) return null;

        const targetMatch = mapDbMatchToMatch(targetRows[0]);
        const tournamentId = targetMatch.tournamentId ?? null;
        const groupName = targetMatch.group || (targetMatch.stage?.startsWith("Group ") ? targetMatch.stage : null);

        let tournamentName: string | null = null;
        let groupTeamIds: string[] = [];

        if (tournamentId) {
            const tRows = await db.select().from(tournaments).where(eq(tournaments.id, tournamentId)).limit(1);
            if (tRows.length > 0) {
                tournamentName = tRows[0].name;
                const meta = (tRows[0].metadata as Record<string, unknown>) || {};
                const groupsMap = meta.groups as Record<string, string[]> | undefined;
                if (groupName && groupsMap && Array.isArray(groupsMap[groupName])) {
                    groupTeamIds = groupsMap[groupName];
                }
            }
        }

        // Fetch completed matches of the same sport (real matches) for previous-5 & H2H across time,
        // plus tournament matches for standings.
        const completedRows = await db.select({
            match: matches,
            tournamentName: tournaments.name
        })
            .from(matches)
            .leftJoin(tournaments, eq(matches.tournamentId, tournaments.id))
            .where(and(
                eq(matches.isVirtual, false),
                eq(matches.sportType, targetMatch.sportType || "football"),
                or(eq(matches.status, "finished"), eq(matches.status, "settled"))
            ));

        const completedMatches: Match[] = completedRows.map(r => ({
            ...mapDbMatchToMatch(r.match),
            tournamentName: r.tournamentName || null
        }));

        // Resolve names for seeded group teams (even if 0 matches played yet)
        let seededTeams: Array<{ id: string; name: string }> = [];
        if (groupTeamIds.length > 0) {
            const schoolRows = await db.select({ id: schools.id, name: schools.name })
                .from(schools)
                .where(inArray(schools.id, groupTeamIds));
            const schoolMap = new Map(schoolRows.map(s => [s.id, s.name]));
            seededTeams = groupTeamIds.map(id => ({ id, name: schoolMap.get(id) || id }));
        }

        const tournamentMatches = tournamentId
            ? completedMatches.filter(m => m.tournamentId === tournamentId)
            : completedMatches;

        const standings = computeTournamentStandings(tournamentMatches, {
            groupName,
            seededTeams
        });

        const participants = targetMatch.participants || [];
        const previousFive: Record<string, TeamFormMatch[]> = {};
        for (const p of participants) {
            previousFive[p.schoolId] = getTeamPreviousMatches(p.schoolId, completedMatches, 5);
        }

        const h2h = participants.length >= 2
            ? computeHeadToHead(participants[0].schoolId, participants[1].schoolId, completedMatches)
            : null;

        return {
            matchId: targetMatch.id,
            tournamentId,
            tournamentName,
            groupName,
            standings,
            previousFive,
            h2h,
            updatedAt: new Date().toISOString()
        };
    } catch (error) {
        console.error("Failed to fetch match insights:", error);
        return null;
    }
}
