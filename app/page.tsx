import { getFeaturedMatches } from "@/lib/data"
import { HomeClient } from "@/components/home/HomeClient"

export const dynamic = 'force-dynamic'

export default async function Home() {
  const matches = await getFeaturedMatches()

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <main className="flex-1">
        <HomeClient initialMatches={matches} />
      </main>
    </div>
  )
}
