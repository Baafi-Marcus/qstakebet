"use client"

import { cn, normalizeMarketName } from "@/lib/utils"
import React from "react"
import { BetSlipContext } from "@/lib/store/context"
import type { Selection } from "@/lib/store/context"
import { Lock } from "lucide-react"
import { haptics } from "@/lib/haptics"

interface OddsButtonProps {
    label: string
    /** Shorter text for the button face; `label` still drives selection and settlement. */
    displayLabel?: string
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
    displayLabel,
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

    // Long department names ("Petroleum Refining & Petrochemical Engineering")
    // are shown short, and two lines are allowed so they are not cut to "...".
    const visibleLabel = displayLabel ?? label
    const labelClassName = cn(
        "w-full px-0.5 text-center text-[9px] font-bold uppercase leading-[1.15] tracking-tight transition-colors line-clamp-2",
        visibleLabel.length > 9 && "min-h-[2.3em]"
    )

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
                    "flex w-full flex-col items-center justify-center gap-0.5 rounded-lg px-1 py-1.5 font-medium opacity-45",
                    (isCorrelated || isLocked) && "grayscale",
                    className,
                    "border border-border/40 bg-muted/30"
                )}
            >
                {showLabel && (
                    <span className={cn(labelClassName, "text-muted-foreground/80")} suppressHydrationWarning>{visibleLabel}</span>
                )}
                <Lock className="h-3 w-3 text-muted-foreground" />
            </button>
        )
    }

    return (
        <button
            onClick={handleClick}
            className={cn(
                "group/odds flex w-full cursor-pointer flex-col items-center justify-center gap-0.5 rounded-lg px-1 py-1.5 transition-all duration-150 active:scale-[0.97]",
                className,
                isSelected
                    ? "brand-gradient border border-white/20 text-white shadow-lg shadow-primary/30"
                    : "border border-border/50 bg-muted/30 text-foreground hover:border-primary/50 hover:bg-muted/70"
            )}
        >
            {showLabel && (
                <span
                    className={cn(
                        labelClassName,
                        isSelected ? "text-white/80" : "text-muted-foreground group-hover/odds:text-foreground/70"
                    )}
                    suppressHydrationWarning
                >
                    {visibleLabel}
                </span>
            )}
            <span
                className={cn(
                    "tabular text-[13px] font-black leading-none tracking-tight",
                    isSelected ? "text-white" : "text-primary"
                )}
            >
                {odds.toFixed(2)}
            </span>
        </button>
    )
}
