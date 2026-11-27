import { Metadata } from "next"
import { auth } from "@/lib/auth"
import { getRewardWinners } from "@/lib/rewards-actions"
import AwardsClient from "./AwardsClient"

export const metadata: Metadata = {
    title: "Rewards | QSTAKEbet",
    description: "The biggest QSTAKEbet winners this week and all time, with prizes from Khakhatry Data Hub.",
}

export const dynamic = 'force-dynamic'

export default async function AwardsPage() {
    const session = await auth()
    const winners = await getRewardWinners()

    return (
        <div className="min-h-screen bg-background text-foreground">
            <AwardsClient
                winners={winners}
                currentUserId={session?.user?.id ?? null}
            />
        </div>
    )
}