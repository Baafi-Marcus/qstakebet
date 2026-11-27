"use client"

import { useState, useEffect } from "react"
import { saveQuarterFinalPrediction } from "@/lib/fantasy-actions"
import { Star, Flame, Lock, CheckCircle2, Info, Pencil } from "lucide-react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"

type School = {
    id: string
    name: string
    actualScore?: number | null
}

type Contest = {
    id: string
    scheduledAt: Date | null
    status: string
    actualWinnerId: string | null
    schools: School[]
}

type Prediction = {
    matchId: string
    predictedWinnerId: string
}

function formatDeadline(deadline: string | null) {
    if (!deadline) return null
    const d = new Date(deadline)
    if (isNaN(d.getTime())) return null
    const dateStr = new Intl.DateTimeFormat("en-US", {
        weekday: "long",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
        timeZone: "UTC",
    }).format(d)
    return `${dateStr} UTC`
}

export default function QuarterFinalClient({
    contests,
    initialPrediction,
    isLocked,
    deadline
}: {
    contests: Contest[]
    initialPrediction: any
    isLocked: boolean
    deadline: string | null
}) {
    const [predictions, setPredictions] = useState<Prediction[]>(
        initialPrediction?.predictions || []
    )
    const [wildcardMatchId, setWildcardMatchId] = useState<string | null>(
        initialPrediction?.wildcardMatchId || null
    )
    const [masterPickSchoolId, setMasterPickSchoolId] = useState<string | null>(
        initialPrediction?.masterPickSchoolId || null
    )
    const [isSaving, setIsSaving] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [success, setSuccess] = useState(false)
    const [showHowTo, setShowHowTo] = useState(() => {
        if (typeof window === "undefined") return false
        return !sessionStorage.getItem("qf-howto-seen")
    })

    const isSaved = Boolean(initialPrediction?.id)
    const [isEditing, setIsEditing] = useState(() => !isSaved)
    const isEditable = !isLocked && isEditing
    const deadlineFormatted = formatDeadline(deadline)

    const handleSelectWinner = (matchId: string, schoolId: string) => {
        if (!isEditable) return

        setPredictions(prev => {
            const existing = prev.findIndex(p => p.matchId === matchId)
            if (existing >= 0) {
                const newPreds = [...prev]
                newPreds[existing] = { matchId, predictedWinnerId: schoolId }
                return newPreds
            }
            return [...prev, { matchId, predictedWinnerId: schoolId }]
        })

        // If this match was the master pick but we changed the winner, we should clear the master pick 
        // IF the new winner is different. Wait, Master pick is linked to the school.
        // If they pick a new winner, and the old winner was the master pick, reset it.
        const prevPred = predictions.find(p => p.matchId === matchId)
        if (prevPred && prevPred.predictedWinnerId === masterPickSchoolId) {
            setMasterPickSchoolId(null)
        }
    }

    const handleSelectWildcard = (matchId: string) => {
        if (!isEditable) return
        setWildcardMatchId(matchId === wildcardMatchId ? null : matchId)
    }

    const handleSelectMasterPick = (schoolId: string) => {
        if (!isEditable) return
        setMasterPickSchoolId(schoolId === masterPickSchoolId ? null : schoolId)
    }

    const handleSave = async () => {
        if (isLocked) return
        
        // Validation
        if (predictions.length !== 9 && contests.length === 9) {
            setError("Please predict a winner for all 9 Quarter-Final contests.")
            return
        }
        if (!wildcardMatchId) {
            setError("Please select one contest to use your Wildcard on.")
            return
        }
        if (!masterPickSchoolId) {
            setError("Please select one school as your Master Pick.")
            return
        }

        setIsSaving(true)
        setError(null)
        setSuccess(false)

        const res = await saveQuarterFinalPrediction(
            predictions,
            wildcardMatchId,
            masterPickSchoolId
        )

        setIsSaving(false)

        if (res.success) {
            setSuccess(true)
            setTimeout(() => setSuccess(false), 3000)
            window.location.reload(); // Reflect the saved state
        } else {
            setError(res.error || "Failed to save predictions.")
        }
    }

    const getPredictedWinnerId = (matchId: string) => {
        return predictions.find(p => p.matchId === matchId)?.predictedWinnerId
    }

    const isAllPredicted = predictions.length === (contests.length || 9)

    return (
        <div className="space-y-6">
            <div className="flex justify-end">
                <button
                    onClick={() => setShowHowTo(true)}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-muted text-muted-foreground text-sm font-bold hover:bg-accent hover:text-foreground transition-standard cursor-pointer"
                >
                    <Info className="w-4 h-4" /> How to Play
                </button>
            </div>

            {isLocked && (
                <div className="bg-card/60 border border-border/70 p-4 rounded-xl flex items-start gap-3">
                    <Lock className="w-5 h-5 text-amber-500 mt-0.5 shrink-0" />
                    <div>
                        <h3 className="font-bold text-foreground/90">Predictions Locked</h3>
                        <p className="text-sm text-muted-foreground">The deadline has passed and your predictions are locked.</p>
                    </div>
                </div>
            )}

            {isSaved && !isLocked && !isEditing && (
                <div className="bg-emerald-500/10 border border-emerald-500/30 p-4 rounded-xl flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
                    <div className="flex items-start gap-2">
                        <CheckCircle2 className="w-5 h-5 text-emerald-400 mt-0.5 shrink-0" />
                        <div>
                            <h3 className="font-bold text-emerald-400">Predictions Saved</h3>
                            <p className="text-sm text-muted-foreground">You can edit your picks until the deadline — they lock automatically at kickoff.</p>
                        </div>
                    </div>
                    <button
                        onClick={() => setIsEditing(true)}
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl brand-gradient text-white shadow-lg shadow-primary/25 font-black text-xs uppercase tracking-wider transition-standard hover:-translate-y-0.5 shrink-0 cursor-pointer"
                    >
                        <Pencil className="w-3.5 h-3.5" /> Edit Prediction
                    </button>
                </div>
            )}

            {/* Error & Success Messages */}
            {error && (
                <div className="bg-red-500/10 border border-red-500/50 p-4 rounded-xl text-red-400 text-sm">
                    {error}
                </div>
            )}
            
            <div className="space-y-8">
                {contests.map((contest, idx) => {
                    const predictedId = getPredictedWinnerId(contest.id)
                    const isWildcard = wildcardMatchId === contest.id
                    const isFinished = contest.status === "finished"

                    return (
                        <div key={contest.id} className="bg-card/40 border border-border/60 rounded-2xl p-4 overflow-hidden relative">
                            {isWildcard && (
                                <div className="absolute top-0 right-0 bg-amber-500/20 text-amber-500 text-xs font-bold px-3 py-1 rounded-bl-xl flex items-center gap-1">
                                    <Star className="w-3 h-3 fill-amber-500" />
                                    WILDCARD
                                </div>
                            )}

                            <h3 className="text-sm font-bold text-muted-foreground mb-3 uppercase tracking-wider">
                                Quarter-Final {idx + 1}
                            </h3>

                            <div className="flex flex-col gap-2">
                                {contest.schools.map((school) => {
                                    const isSelected = predictedId === school.id
                                    const isMasterPick = masterPickSchoolId === school.id
                                    const isActualWinner = isFinished && contest.actualWinnerId === school.id

                                    return (
                                        <button
                                            key={school.id}
                                            onClick={() => handleSelectWinner(contest.id, school.id)}
                                            disabled={!isEditable}
                                            className={`
                                                w-full text-left p-4 rounded-xl flex items-center justify-between transition-standard hover:-translate-y-0.5 relative overflow-hidden
                                                ${isSelected 
                                                    ? 'brand-gradient border border-transparent' 
                                                    : 'bg-card/60 border border-border/60 hover:bg-accent'}
                                                ${isLocked && !isSelected ? 'opacity-50 grayscale' : !isEditable && !isSelected ? 'opacity-40' : ''}
                                            `}
                                        >
                                            <div className="flex items-center gap-3 relative z-10">
                                                <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${isSelected ? 'border-white' : 'border-muted-foreground/40'}`}>
                                                    {isSelected && <div className="w-2.5 h-2.5 rounded-full bg-white" />}
                                                </div>
                                                <span className={`font-bold ${isSelected ? 'text-white' : 'text-muted-foreground'}`}>
                                                    {school.name}
                                                </span>
                                            </div>

                                            {/* Show Actual Result if Finished */}
                                            {isFinished && isActualWinner && (
                                                <span className="text-emerald-400 font-bold text-sm bg-emerald-400/10 px-2 py-1 rounded">Winner</span>
                                            )}
                                            
                                            {/* Master Pick Selection / Indicator */}
                                            {isSelected && (
                                                <div className="flex gap-2">
                                                    {isMasterPick && (
                                                        <span className="bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-md flex items-center gap-1">
                                                            <Flame className="w-3 h-3 fill-white" /> Master Pick
                                                        </span>
                                                    )}
                                                </div>
                                            )}
                                        </button>
                                    )
                                })}
                            </div>

                            {/* Options below the match (Wildcard & Master Pick) */}
                            {predictedId && isEditable && !isFinished && (
                                <div className="mt-4 pt-4 border-t border-border/60 flex gap-2">
                                    <button
                                        onClick={() => handleSelectWildcard(contest.id)}
                                        className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-standard hover:-translate-y-0.5 ${
                                            isWildcard 
                                                ? 'bg-amber-500 text-slate-950' 
                                                : 'bg-muted text-muted-foreground hover:bg-accent hover:text-amber-400'
                                        }`}
                                    >
                                        <Star className={`w-4 h-4 ${isWildcard ? 'fill-current' : ''}`} />
                                        {isWildcard ? 'Wildcard Selected' : 'Make Wildcard'}
                                    </button>

                                    <button
                                        onClick={() => handleSelectMasterPick(predictedId)}
                                        className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-standard hover:-translate-y-0.5 ${
                                            masterPickSchoolId === predictedId 
                                                ? 'bg-red-500 text-white' 
                                                : 'bg-muted text-muted-foreground hover:bg-accent hover:text-red-400'
                                        }`}
                                    >
                                        <Flame className={`w-4 h-4 ${masterPickSchoolId === predictedId ? 'fill-white' : ''}`} />
                                        {masterPickSchoolId === predictedId ? 'Master Pick Selected' : 'Make Master Pick'}
                                    </button>
                                </div>
                            )}
                        </div>
                    )
                })}
            </div>

            {/* Bottom Bar */}
            {isEditable && (
                <div className="fixed bottom-0 left-0 right-0 p-4 bg-background/90 backdrop-blur-xl border-t border-border/60 z-50">
                    <div className="max-w-3xl mx-auto flex items-center gap-4">
                        <div className="flex-1">
                            <div className="text-xs text-muted-foreground uppercase tracking-wider font-bold mb-1">
                                Progress
                            </div>
                            <div className="h-2 bg-muted rounded-full overflow-hidden">
                                <div 
                                    className="h-full brand-gradient transition-all duration-300"
                                    style={{ width: `${(predictions.length / (contests.length || 9)) * 100}%` }}
                                />
                            </div>
                            <div className="text-xs text-muted-foreground mt-1 flex justify-between">
                                <span>{predictions.length} / {contests.length || 9} Winners</span>
                                {wildcardMatchId && <span className="font-bold uppercase text-[10px] text-amber-400">Wildcard set</span>}
                                {masterPickSchoolId && <span className="font-bold uppercase text-[10px] text-red-400">Master set</span>}
                            </div>
                        </div>
                        <button
                            onClick={handleSave}
                            disabled={isSaving || !isAllPredicted || !wildcardMatchId || !masterPickSchoolId}
                            className={`
                                py-3 px-6 rounded-xl font-bold flex items-center justify-center gap-2 transition-standard hover:-translate-y-0.5
                                ${isAllPredicted && wildcardMatchId && masterPickSchoolId
                                    ? 'brand-gradient text-white hover:opacity-95'
                                    : 'bg-muted text-muted-foreground/60 cursor-not-allowed'}
                            `}
                        >
                            {isSaving ? (
                                'Saving...'
                            ) : success ? (
                                <><CheckCircle2 className="w-5 h-5" /> Saved!</>
                            ) : (
                                'Save Predictions'
                            )}
                        </button>
                    </div>
                </div>
            )}
        {/* How to Play Modal */}
            <Dialog
                open={showHowTo}
                onOpenChange={(open) => {
                    setShowHowTo(open)
                    if (!open) {
                        try { sessionStorage.setItem("qf-howto-seen", "1") } catch {}
                    }
                }}
            >
                <DialogContent className="max-w-md rounded-2xl border-border/70">
                    <DialogHeader>
                        <DialogTitle className="font-russo uppercase tracking-wider text-amber-400 text-base">
                            How to Play
                        </DialogTitle>
                        <DialogDescription className="text-xs uppercase tracking-widest font-bold text-muted-foreground/60">
                            Quarter-Final Predictor
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-3 text-sm text-muted-foreground">
                        <div>
                            <span className="font-bold text-foreground">Predict all 9 winners.</span>{" "}
                            Each correct pick scores <span className="font-bold text-emerald-400">+10 pts</span>.
                        </div>
                        <div>
                            <span className="font-bold text-foreground flex items-center gap-1"><Star className="w-3.5 h-3.5 text-amber-400" /> Wildcard</span>
                            Mark one contest as your Wildcard. If your pick there is right, that contest pays{" "}
                            <span className="font-bold text-emerald-400">+30 extra</span> (40 total).
                        </div>
                        <div>
                            <span className="font-bold text-foreground flex items-center gap-1"><Flame className="w-3.5 h-3.5 text-red-400" /> Master Pick</span>
                            Choose one school as your Master Pick. If it wins, add{" "}
                            <span className="font-bold text-emerald-400">+30 pts</span>.
                        </div>
                        <div className="pt-2 border-t border-border/60">
                            Maximum score: <span className="font-bold text-amber-400">150 points</span>.
                        </div>
                        <div>
                            {deadlineFormatted ? (
                                <>
                                    Deadline is <span className="font-bold text-foreground">{deadlineFormatted}</span>{" "}
                                    (before the first contest).
                                </>
                            ) : (
                                <>
                                    Deadline is <span className="font-bold text-foreground">before the first contest</span>.
                                </>
                            )}{" "}
                            You can edit your picks anytime until the deadline — they lock automatically at kickoff.
                        </div>
                    </div>

                    <button
                        onClick={() => setShowHowTo(false)}
                        className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black uppercase tracking-wider text-sm transition-standard hover:-translate-y-0.5 cursor-pointer"
                    >
                        Got it
                    </button>
                </DialogContent>
            </Dialog>
        </div>
    )
}
