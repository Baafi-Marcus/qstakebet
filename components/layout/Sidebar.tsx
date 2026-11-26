"use client"

import Link from "next/link"
import { TrophyIcon as Trophy, StarIcon as Star, BoltIcon as Zap, ChatBubbleLeftRightIcon as MessageSquare, GiftIcon as Gift } from "@heroicons/react/24/solid";
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"

const MAIN_MENU = [
    { label: "Sportsbook", icon: Star, href: "/" },
    { label: "My Bets", icon: Trophy, href: "/account/bets" },
    { label: "Deposit", icon: Zap, href: "/account/deposit" },
    { label: "Withdraw", icon: Gift, href: "/account/withdraw" },
    { label: "Banter Rooms", icon: MessageSquare, href: "/chat" },
]

export function Sidebar() {
    const pathname = usePathname()

    return (
        <div className="hidden border-r border-border bg-card/40 lg:block w-64 h-[calc(100vh-3.5rem)] sticky top-14 overflow-y-auto py-6 px-4 custom-scrollbar">
            <div className="space-y-6">
                {/* Main Menu */}
                <div className="px-3">
                    <div className="space-y-1">
                        {MAIN_MENU.map((item) => {
                            const isActive = pathname === item.href
                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    className={cn(
                                        "flex items-center rounded-xl px-4 py-2.5 text-sm font-bold transition-all",
                                        isActive
                                            ? "bg-primary text-white shadow-lg shadow-primary/20"
                                            : "text-muted-foreground hover:bg-muted hover:text-foreground"
                                    )}
                                >
                                    <item.icon className={cn("mr-3 h-4 w-4", isActive ? "text-white" : "text-muted-foreground")} />
                                    {item.label}
                                </Link>
                            )
                        })}
                    </div>
                </div>

                <div className="px-7 pt-4">
                    <Link
                        href="/admin"
                        className="text-[10px] font-black text-muted-foreground/70 hover:text-primary transition-colors uppercase tracking-[0.2em] border-t border-border pt-4 block"
                    >
                        Admin Dashboard
                    </Link>
                </div>
            </div>
        </div>
    )
}
