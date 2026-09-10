import { Metadata } from "next"
import { auth } from "@/lib/auth"
import { getAwardWinners } from "@/lib/fantasy-actions"
import AwardsClient from "./AwardsClient"

export const metadata: Metadata = {
    title: "Rewards | NSMQfantasy",
    description: "Claim your Grand Final and Overall leaderboard rewards.",
}

export const dynamic = 'force-dynamic'

export default async function AwardsPage() {
    const session = await auth()
    const winners = await getAwardWinners()

    return (
        <div className="min-h-screen bg-background text-foreground">
            <AwardsClient
                winners={winners}
                currentUserId={session?.user?.id ?? null}
            />
        </div>
    )
}