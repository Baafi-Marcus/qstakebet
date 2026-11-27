"use client"

import { usePathname } from "next/navigation"
import { BottomNav } from "./BottomNav"
import { Header } from "./Header"
import { Footer } from "./Footer"
import { BetSlipSidebar } from "./BetSlipSidebar"
import { FloatingBetSlipButton } from "./FloatingBetSlipButton"
import { SessionProvider } from "next-auth/react"
import React, { useEffect, useState, useContext } from "react"
import { Announcement, Match } from "@/lib/types"
import { AdBannerCarousel } from "@/components/home/AdBannerCarousel"
import { getActiveAnnouncements } from "@/lib/announcement-actions"
import { PullToRefresh } from "@/components/ui/PullToRefresh"
import { SplashScreen } from "@/components/ui/SplashScreen"
import { BetSlipProvider, BetSlipContext } from "@/lib/store/context"
import { useBetSlip } from "@/lib/store/useBetSlip"
import { MatchDetailsModal } from "@/components/ui/MatchDetailsModal"
import { getMatchById } from "@/lib/data"

export function ClientLayout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname()
    const isAuthPage = pathname?.startsWith("/auth")
    const isAdmin = pathname?.startsWith("/admin")

    const [announcements, setAnnouncements] = useState<Announcement[]>([])

    useEffect(() => {
        if (!isAdmin && !isAuthPage) {
            getActiveAnnouncements().then(data => {
                setAnnouncements(data as Announcement[])
            })
        }
    }, [isAdmin, isAuthPage])

    // Admin Layout (Minimal)
    if (isAdmin) {
        return (
            <SessionProvider>
                <BetSlipProvider>
                    <div className="min-h-screen bg-background">
                        {children}
                    </div>
                </BetSlipProvider>
            </SessionProvider>
        )
    }

    const noBetslipPaths = [
        '/auth',
        '/admin',
        '/help',
        '/privacy',
        '/terms',
        '/cookies'
    ]
    const hideBetslip = noBetslipPaths.some(path => pathname?.startsWith(path))

    return (
        <SessionProvider>
            <BetSlipProvider>
                <SplashScreen>
                    <div className={`min-h-screen flex flex-col bg-background ${isAuthPage ? "" : "pb-[calc(4.5rem+env(safe-area-inset-bottom,0px))] lg:pb-0"}`}>
                        {/* Sticky Main Header */}
                        <Header />

                        {/* Ad/Announcement Bar between Main Nav and SubNav - Visible on all client pages */}
                        {announcements.length > 0 && (
                            <AdBannerCarousel announcements={announcements} />
                        )}

                        <div className="flex-1 flex flex-col">
                            <PullToRefresh disabled={isAuthPage || isAdmin}>
                                <main className="flex-1 min-w-0">
                                    {children}
                                </main>
                            </PullToRefresh>
                        </div>

                        {/* Standard Footer */}
                        {!isAuthPage && <Footer />}

                        {/* Overlay components */}
                        {!hideBetslip && (
                            <>
                                <BetSlipSidebar />
                                <FloatingBetSlipButton />
                                <GlobalMatchDetails />
                            </>
                        )}
                        {!isAuthPage && <BottomNav />}
                    </div>
                </SplashScreen>
            </BetSlipProvider>
        </SessionProvider>
    )
}

function GlobalMatchDetails() {
    const context = useContext(BetSlipContext)
    const { addSelection, checkSelected } = useBetSlip()
    const [selectedMatch, setSelectedMatch] = useState<Match | null>(null)

    useEffect(() => {
        let active = true;
        if (context?.selectedMatchId) {
            getMatchById(context.selectedMatchId).then(match => {
                if (active && match) setSelectedMatch(match)
            })
        }
        return () => { active = false }
    }, [context?.selectedMatchId])

    const isMatchLoaded = selectedMatch && context?.selectedMatchId === selectedMatch.id;
    if (!context?.selectedMatchId || !isMatchLoaded) return null

    return (
        <MatchDetailsModal
            match={selectedMatch}
            onClose={() => context?.setSelectedMatchId(null)}
            onOddsClick={addSelection}
            checkSelected={checkSelected}
        />
    )
}


