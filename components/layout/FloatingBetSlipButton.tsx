"use client"

import React from "react"
import { usePathname } from "next/navigation"
import { BetSlipContext } from "@/lib/store/context"
import { Ticket } from "lucide-react"
import { cn } from "@/lib/utils"

export function FloatingBetSlipButton() {
    const pathname = usePathname()
    const context = React.useContext(BetSlipContext)
    const selections = context?.selections || []
    const isOpen = context?.isOpen || false
    const toggleSlip = context?.toggleSlip || (() => { })

    // HIDE RULES
    const isAuth = pathname?.startsWith("/auth")
    const isAdmin = pathname?.startsWith("/admin")
    const isAccount = pathname?.startsWith("/account")

    // Always hide if empty, sidebar is open, or on restricted pages
    if (selections.length === 0 || isOpen || isAuth || isAdmin || isAccount) return null

    return (
        <div className="hidden lg:flex fixed right-6 bottom-32 lg:bottom-12 z-[90] flex-col items-center group">
            <button
                onClick={toggleSlip}
                className={cn(
                    "brand-gradient h-14 w-14 rounded-2xl flex flex-col items-center justify-center text-white shadow-[0_16px_40px_rgba(37,99,235,0.35)] transition-all hover:scale-105 active:scale-95 border border-white/20 relative overflow-hidden group/btn",
                    "backdrop-blur-xl"
                )}
            >
                {/* Shine Animation */}
                <div className="absolute inset-0 bg-gradient-to-tr from-white/20 to-transparent opacity-0 group-hover/btn:opacity-100 transition-opacity" />

                <div className="relative z-10 flex flex-col items-center">
                    <Ticket className="h-6 w-6 mb-1 animate-pulse" />
                    <span className="text-[7px] font-black uppercase tracking-[0.2em]">Bet Slip</span>
                </div>

                {/* Badge */}
                <div className="absolute -right-1 -top-1 h-5 min-w-5 px-1 bg-amber-400 text-slate-950 rounded-md flex items-center justify-center text-[10px] font-black shadow-lg">
                    {selections.length}
                </div>
            </button>

            {/* Tooltip-like label for larger screens */}
            <div className="mt-2 bg-slate-900/80 backdrop-blur-md px-3 py-1 rounded-full border border-white/10 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none hidden lg:block">
                <span className="text-[8px] font-black text-white uppercase tracking-widest whitespace-nowrap">View Your Slip</span>
            </div>
        </div>
    )
}
