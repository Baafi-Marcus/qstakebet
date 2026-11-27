import { Metadata } from "next"
import { auth } from "@/lib/auth"
import { db } from "@/lib/db"
import { matches } from "@/lib/db/schema"
import { eq, asc } from "drizzle-orm"
import { getSemiFinalPrediction, getSemiFinalPublicPicks } from "@/lib/fantasy-actions"
import { isPlayoffStage } from "@/lib/playoff-stages"
import SemiFinalClient from "./SemiFinalClient"
import { redirect } from "next/navigation"

export const metadata: Metadata = {
    title: "Semi-Final Confidence Challenge | QSTAKEbet",
    description: "Predict the Semi-Final winners and assign confidence levels.",
}

export default async function SemiFinalPage() {
    const session = await auth()
    
    if (!session?.user) {
        redirect("/auth/login?callbackUrl=/fantasy/semi-final")
    }

    // 1. Fetch Semi-Final Contests
    const sfAll = await db.select({
        id: matches.id,
        stage: matches.stage,
        scheduledAt: matches.scheduledAt,
        status: matches.status,
        participants: matches.participants,
        result: matches.result
    })
    .from(matches)
    .orderBy(asc(matches.scheduledAt))

    const sfMatches = sfAll.filter((m) => isPlayoffStage(m.stage, "semiFinal"))

    // Determine if the global deadline has passed
    let isDeadlinePassed = false;
    let firstMatchDate = null;

    if (sfMatches.length > 0) {
        const firstMatch = sfMatches[0];
        if (firstMatch.scheduledAt) {
            firstMatchDate = firstMatch.scheduledAt;
            if (new Date() >= firstMatch.scheduledAt) {
                isDeadlinePassed = true;
            }
        }
    }

    // 2. Format Contests
    const formattedContests = sfMatches.map((m) => {
        const participants = (m.participants as any[]) || [];
        const resultObj = (m.result as any) || {};
        
        return {
            id: m.id,
            scheduledAt: m.scheduledAt,
            status: m.status,
            actualWinnerId: resultObj.winner || null,
            schools: participants.map(p => ({
                id: p.schoolId,
                name: p.name,
                actualScore: resultObj.scores ? resultObj.scores[p.schoolId] : null
            }))
        }
    })

    // 3. Fetch User's Current Prediction
    const userPrediction = await getSemiFinalPrediction(session.user.id)

    const isLocked = userPrediction?.isLocked || isDeadlinePassed;

    // 4. Fetch public picks (winners only, no confidence) once the semis start
    const sfStarted = isDeadlinePassed;
    const publicPicks = await getSemiFinalPublicPicks();

    return (
        <div className="min-h-screen bg-background pb-8">
            <div className="mx-auto max-w-3xl px-4 py-6 md:py-8">
                <div className="mb-8">
                    <h1 className="flex items-center gap-3 font-russo text-2xl uppercase tracking-tight text-foreground md:text-3xl">
                        Semi-Final Confidence Challenge
                    </h1>
                    <p className="text-muted-foreground mt-2 text-sm">
                        Predict the winner of each Semi-Final contest and assign your confidence multipliers 1x, 2x, and 3x exactly once.
                    </p>
                </div>

                <SemiFinalClient 
                    contests={formattedContests} 
                    initialPrediction={userPrediction}
                    isLocked={isLocked}
                    deadline={firstMatchDate ? firstMatchDate.toISOString() : null}
                    sfStarted={sfStarted}
                    publicPicks={publicPicks}
                />
            </div>
        </div>
    )
}
