"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { HomeIcon as Home, UserIcon as User, TrophyIcon as Trophy, TicketIcon as Ticket } from "@heroicons/react/24/solid"
import { cn } from "@/lib/utils"
import { useBetSlip } from "@/lib/store/useBetSlip"
import { haptics } from "@/lib/haptics"

export function BottomNav() {
    const pathname = usePathname()
    const { selections, toggleSlip, isOpen } = useBetSlip()

    if (pathname?.startsWith('/admin') || pathname?.startsWith('/auth')) return null

    const itemClass = (active: boolean) =>
        cn(
            "flex flex-1 flex-col items-center justify-center gap-1 rounded-xl py-1.5 transition-colors active:scale-95",
            active ? "text-primary" : "text-muted-foreground"
        )

    return (
        <nav className="fixed inset-x-0 bottom-0 z-[90] lg:hidden">
            <div className="safe-b border-t border-border/60 bg-background/95 backdrop-blur-xl">
                <div className="mx-auto flex h-16 max-w-lg items-center gap-1 px-3">
                    <Link
                        href="/"
                        onClick={() => haptics.light()}
                        aria-current={pathname === "/" ? "page" : undefined}
                        className={itemClass(pathname === "/")}
                    >
                        <Home className="h-5 w-5" />
                        <span className="text-[9px] font-black uppercase tracking-wider">Home</span>
                    </Link>

                    <Link
                        href="/account/bets"
                        onClick={() => haptics.light()}
                        aria-current={pathname === "/account/bets" ? "page" : undefined}
                        className={itemClass(pathname === "/account/bets")}
                    >
                        <Trophy className="h-5 w-5" />
                        <span className="text-[9px] font-black uppercase tracking-wider">My Bets</span>
                    </Link>

                    <button
                        onClick={() => {
                            haptics.medium()
                            toggleSlip()
                        }}
                        aria-label="Open bet slip"
                        className={cn(
                            "flex flex-1 flex-col items-center justify-center gap-1 py-1 active:scale-95 transition-transform"
                        )}
                    >
                        <span
                            className={cn(
                                "relative grid h-9 w-11 place-items-center rounded-xl transition-all",
                                isOpen || selections.length > 0
                                    ? "brand-gradient text-white shadow-lg shadow-primary/30"
                                    : "border border-border/60 bg-muted/40 text-muted-foreground"
                            )}
                        >
                            <Ticket className="h-4.5 w-4.5" />
                            {selections.length > 0 && (
                                <span className="tabular absolute -right-1.5 -top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-amber-400 px-1 text-[9px] font-black text-slate-950 shadow">
                                    {selections.length}
                                </span>
                            )}
                        </span>
                        <span className={cn("text-[9px] font-black uppercase tracking-wider", selections.length > 0 || isOpen ? "text-primary" : "text-muted-foreground")}>
                            Slip
                        </span>
                    </button>

                    <Link
                        href="/account/profile"
                        onClick={() => haptics.light()}
                        aria-current={pathname === "/account/profile" ? "page" : undefined}
                        className={itemClass(pathname === "/account/profile")}
                    >
                        <User className="h-5 w-5" />
                        <span className="text-[9px] font-black uppercase tracking-wider">Me</span>
                    </Link>
                </div>
            </div>
        </nav>
    )
}
