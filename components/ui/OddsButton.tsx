"use client"

import { cn, normalizeMarketName } from "@/lib/utils"
import React from "react"
import { BetSlipContext } from "@/lib/store/context"
import type { Selection } from "@/lib/store/context"
import { Lock } from "lucide-react"
import { haptics } from "@/lib/haptics"

interface OddsButtonProps {
    label: string
    odds: number | null
    matchId: string
    marketName: string
    matchLabel: string
    className?: string
    showLabel?: boolean
    onClick?: (selection: Selection) => void
    isSelected?: boolean
    isCorrelated?: boolean
    isLocked?: boolean
    id?: string
    sportType?: string
    tournamentId?: string
    tournamentName?: string
    stage?: string
}

export function OddsButton({
    label,
    odds,
    matchId,
    marketName,
    matchLabel,
    className,
    showLabel = true,
    onClick,
    isSelected: manualSelected,
    isCorrelated,
    isLocked,
    id: explicitId,
    sportType,
    tournamentId,
    tournamentName,
    stage
}: OddsButtonProps) {
    const context = React.useContext(BetSlipContext)

    const selections = context?.selections || []
    const addSelection = context?.addSelection || (() => { })

    // Construct a unique ID for this specific option
    const normalizedMarket = normalizeMarketName(marketName)
    const selectionId = explicitId || `${matchId}-${normalizedMarket}-${label}`

    const isSelected = manualSelected !== undefined ? manualSelected : selections.some((s) => s.selectionId === selectionId)

    const handleClick = (e: React.MouseEvent) => {
        e.stopPropagation()
        if (!odds || odds === 0 || isLocked) return

        haptics.light()

        const selection = {
            matchId,
            selectionId,
            label,
            odds: odds,
            marketName,
            matchLabel,
            sportType,
            tournamentId,
            tournamentName,
            stage
        }
        if (onClick) {
            onClick(selection)
        } else {
            addSelection(selection)
        }
    }

    if (!odds || odds === 0 || isCorrelated || isLocked) {
        return (
            <button
                disabled
                className={cn(
                    "flex flex-col items-center justify-center py-1 px-1 rounded-md transition-all duration-200 border bg-muted/40 border-border/40 cursor-not-allowed opacity-50 font-medium text-sm w-full",
                    (isCorrelated || isLocked) && "grayscale brightness-50",
                    className
                )}
            >
                {showLabel && (
                    <span className="text-[8px] text-muted-foreground mb-0.5 uppercase" suppressHydrationWarning>{label}</span>
                )}
                <Lock className="h-3 w-3 text-muted-foreground" />
            </button>
        )
    }

    return (
        <button
            onClick={handleClick}
            className={cn(
                "flex flex-col items-center justify-center py-1 px-1 rounded-md transition-all duration-200 border font-medium text-sm w-full cursor-pointer",
                isSelected
                    ? "bg-primary text-slate-950 border-primary shadow-[0_0_12px_rgba(245,158,11,0.5)] font-black scale-[1.02]"
                    : "bg-card hover:bg-muted border-border text-foreground hover:border-primary/50",
                className
            )}
        >
            {showLabel && (
                <span className="text-[9px] text-muted-foreground mb-0.5 font-bold uppercase truncate max-w-full px-0.5" suppressHydrationWarning>{label}</span>
            )}
            <span className="font-black text-[11px] text-primary font-display tracking-tight leading-none">{odds.toFixed(2)}</span>
        </button>
    )
}
