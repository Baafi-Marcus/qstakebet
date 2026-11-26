"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { HomeIcon as Home, UserIcon as User, TrophyIcon as Trophy, TicketIcon as Ticket } from "@heroicons/react/24/solid"
import { cn } from "@/lib/utils"
import { useBetSlip } from "@/lib/store/useBetSlip"
import { useRef } from "react"
import { haptics } from "@/lib/haptics"

export function BottomNav() {
    const pathname = usePathname()
    const { selections, toggleSlip, isOpen } = useBetSlip()
    const navRef = useRef<HTMLDivElement>(null)

    if (pathname?.startsWith('/admin') || pathname?.startsWith('/auth')) return null

    const handleNavClick = () => {
        haptics.light()
    }

    const handleSlipToggle = () => {
        haptics.medium()
        toggleSlip()
    }

    return (
        <div className="fixed bottom-6 left-4 right-4 z-[100] lg:hidden" ref={navRef}>
            {/* Glassmorphic Background */}
            <div className="absolute inset-0 bg-background/90 backdrop-blur-xl border border-border shadow-[0_20px_50px_rgba(0,0,0,0.5)] rounded-[2rem]" />

            <div className="relative h-16 flex items-center justify-around px-4">
                {/* Home */}
                <Link
                    href="/"
                    onClick={handleNavClick}
                    className={cn(
                        "flex flex-col items-center justify-center gap-1 transition-all active:scale-90 flex-1",
                        pathname === "/" ? "text-primary font-bold" : "text-muted-foreground hover:text-foreground/80"
                    )}
                >
                    <Home className="h-5 w-5" />
                    <span className="text-[8px] font-black uppercase tracking-widest">Home</span>
                </Link>

                {/* Central Action: Bet Slip */}
                <div className="relative -mt-6 flex flex-col items-center">
                    <button
                        onClick={handleSlipToggle}
                        className={cn(
                            "h-14 w-14 rounded-2xl flex items-center justify-center transition-all active:scale-95 shadow-xl relative overflow-hidden group cursor-pointer",
                            isOpen || selections.length > 0
                                ? "bg-primary text-slate-950 shadow-primary/40 font-black"
                                : "bg-card text-muted-foreground border border-border"
                        )}
                    >
                        <Ticket className={cn("h-6 w-6 relative z-10", (isOpen || selections.length > 0) && "animate-pulse")} />

                        {selections.length > 0 && (
                            <div className="absolute top-1.5 right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-slate-950 text-[9px] font-black text-primary shadow-lg">
                                {selections.length}
                            </div>
                        )}
                    </button>
                    <span className={cn(
                        "text-[8px] font-black uppercase tracking-widest mt-1 font-bold",
                        isOpen ? "text-primary" : "text-muted-foreground"
                    )}>Slip</span>
                </div>

                {/* Bets */}
                <Link
                    href="/account/bets"
                    onClick={handleNavClick}
                    className={cn(
                        "flex flex-col items-center justify-center gap-1 transition-all active:scale-90 flex-1",
                        pathname === "/account/bets" ? "text-primary font-bold" : "text-muted-foreground hover:text-foreground/80"
                    )}
                >
                    <Trophy className="h-5 w-5" />
                    <span className="text-[8px] font-black uppercase tracking-widest">Bets</span>
                </Link>

                {/* Profile */}
                <Link
                    href="/account/profile"
                    onClick={handleNavClick}
                    className={cn(
                        "flex flex-col items-center justify-center gap-1 transition-all active:scale-90 flex-1",
                        pathname === "/account/profile" ? "text-primary font-bold" : "text-muted-foreground hover:text-foreground/80"
                    )}
                >
                    <User className="h-5 w-5" />
                    <span className="text-[8px] font-black uppercase tracking-widest">Me</span>
                </Link>
            </div>
        </div>
    )
}
