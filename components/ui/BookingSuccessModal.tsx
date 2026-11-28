
"use client"
import React from "react"
import Image from "next/image"
import { X, Copy, Share2, Download, Send, Loader2, MessageCircle, Twitter, Share, Search, Eye } from "lucide-react"
import { toJpeg, toPng } from 'html-to-image'
import { format } from "date-fns"
import { cn, getSelectionDisplay } from "@/lib/utils"

interface BookingSuccessModalProps {
    code: string
    selections: any[]
    totalOdds: number
    onClose: () => void
    onLoadCode?: (code: string) => void
}

export function BookingSuccessModal({ code, selections, totalOdds, onClose, onLoadCode }: BookingSuccessModalProps) {
    const [isDownloading, setIsDownloading] = React.useState(false)
    const [previewUrl, setPreviewUrl] = React.useState<string | null>(null)
    const [showFullPreview, setShowFullPreview] = React.useState(false)
    const ticketCaptureRef = React.useRef<HTMLDivElement>(null)
    const [currentTime] = React.useState(new Date())

    // Generate preview image on mount
    React.useEffect(() => {
        if (!code) return;
        const generatePreview = async () => {
            if (ticketCaptureRef.current) {
                try {
                    // Small delay to ensure layout and fonts are rendered
                    await new Promise(r => setTimeout(r, 150));
                    const dataUrl = await toJpeg(ticketCaptureRef.current, {
                        quality: 0.85,
                        pixelRatio: 1.5,
                        backgroundColor: '#0f1115',
                    })
                    setPreviewUrl(dataUrl)
                } catch (err) {
                    console.error("Preview generation failed:", err)
                }
            }
        }
        generatePreview()
    }, [code])

    if (!code) return null

    const handleDownloadOrShareImage = async () => {
        if (!ticketCaptureRef.current) return
        setIsDownloading(true)
        try {
            const dataUrl = await toPng(ticketCaptureRef.current, {
                quality: 1,
                pixelRatio: 2,
                backgroundColor: '#0f1115',
            })

            // Attempt mobile Web Share with file first (saves directly to Photos / Gallery)
            const res = await fetch(dataUrl)
            const blob = await res.blob()
            const file = new File([blob], `qstake-booking-${code}.png`, { type: "image/png" })

            if (navigator.canShare && navigator.canShare({ files: [file] })) {
                try {
                    await navigator.share({
                        files: [file],
                        title: `QSTAKEbet Booking: ${code}`,
                        text: `Check out my QSTAKEbet booking! Code: ${code}`
                    })
                    setIsDownloading(false)
                    return
                } catch (shareErr: any) {
                    if (shareErr.name === 'AbortError') {
                        setIsDownloading(false)
                        return
                    }
                }
            }

            // Fallback: Trigger download or open preview for manual save
            const link = document.createElement('a')
            link.download = `qstake-booking-${code}.png`
            link.href = dataUrl
            document.body.appendChild(link)
            link.click()
            document.body.removeChild(link)

            // Open full preview so mobile user can also long-press "Save to Photos"
            setPreviewUrl(dataUrl)
            setShowFullPreview(true)
        } catch (error) {
            console.error("Failed to capture image:", error)
            alert("Could not automatically save. Tap the preview image to view and long-press to save to Photos.")
        } finally {
            setIsDownloading(false)
        }
    }

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center px-4">
            <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={onClose} />
            <div
                className="relative bg-slate-900 border border-slate-700 w-full max-w-md rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200"
            >
                {/* Header */}
                <div className="bg-gradient-to-r from-red-600 to-red-700 px-6 py-4 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <span className="text-white font-black italic tracking-tighter text-2xl">QSTAKE</span>
                        <span className="bg-white/20 text-[10px] text-white px-1.5 rounded font-bold uppercase">Booking</span>
                    </div>
                    <button onClick={onClose} className="bg-black/20 hover:bg-black/40 text-white p-2 rounded-full transition-colors">
                        <X className="h-5 w-5" />
                    </button>
                </div>

                {/* Main Content Area */}
                <div className="p-6">
                    <div className="flex gap-4 mb-6 items-start">
                        {/* Ticket Preview Thumbnail with Click to Preview */}
                        <div
                            onClick={() => setShowFullPreview(true)}
                            className="relative group flex-shrink-0 cursor-pointer"
                        >
                            <div className="w-28 h-36 bg-slate-800 rounded-xl border border-slate-700 overflow-hidden shadow-lg relative">
                                {previewUrl ? (
                                    <Image
                                        src={previewUrl}
                                        alt="Ticket Preview"
                                        fill
                                        unoptimized
                                        className="object-cover opacity-80 group-hover:opacity-100 transition-all group-hover:scale-105 duration-200"
                                    />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center">
                                        <Loader2 className="h-6 w-6 text-slate-600 animate-spin" />
                                    </div>
                                )}
                                <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/40 opacity-90 group-hover:opacity-0 transition-opacity p-2 text-center">
                                    <Eye className="h-6 w-6 text-white mb-1" />
                                    <span className="text-[9px] font-black uppercase text-white/90">Preview</span>
                                </div>
                            </div>
                            <p className="mt-1 text-[9px] text-slate-500 font-bold uppercase tracking-tight text-center">
                                Tap to view
                            </p>
                        </div>

                        {/* Booking Info */}
                        <div className="flex-1 text-left pt-1">
                            <h2 className="text-slate-400 text-xs font-black uppercase tracking-[0.1em] mb-1">Booking Code</h2>
                            <div className="flex items-center gap-2 mb-3 group cursor-pointer"
                                onClick={() => {
                                    navigator.clipboard.writeText(code)
                                    alert("Code copied!")
                                }}>
                                <span className="text-3xl font-black text-white tracking-widest font-mono group-hover:text-primary transition-colors">{code}</span>
                                <Copy className="h-4 w-4 text-slate-500 group-hover:text-primary" />
                            </div>

                            <div className="flex gap-2">
                                <button
                                    onClick={() => onLoadCode?.(code)}
                                    className="flex items-center gap-1.5 px-3 py-1.5 bg-green-500/10 hover:bg-green-500/20 text-green-400 border border-green-500/30 rounded-xl text-xs font-black uppercase tracking-tight transition-colors"
                                >
                                    <Share className="h-3.5 w-3.5" />
                                    <span>Load Code</span>
                                </button>
                                <button
                                    onClick={() => setShowFullPreview(true)}
                                    className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 rounded-xl text-xs font-black uppercase tracking-tight transition-colors"
                                >
                                    <Eye className="h-3.5 w-3.5" />
                                    <span>View Slip</span>
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Social Sharing Grid */}
                    <div className="grid grid-cols-5 gap-2 mb-6">
                        {/* Download Image */}
                        <div className="flex flex-col items-center gap-1.5">
                            <button
                                onClick={handleDownloadOrShareImage}
                                disabled={isDownloading}
                                className="w-11 h-11 bg-primary/20 hover:bg-primary/30 border border-primary/40 text-primary rounded-full flex items-center justify-center transition-all shadow-lg hover:scale-110 disabled:opacity-50"
                            >
                                {isDownloading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Download className="h-5 w-5" />}
                            </button>
                            <span className="text-[10px] font-bold text-slate-300 uppercase text-center leading-tight">Save<br />Slip</span>
                        </div>

                        {/* Copy Link */}
                        <div className="flex flex-col items-center gap-1.5">
                            <button
                                onClick={() => {
                                    navigator.clipboard.writeText(`https://qstakebet.vercel.app/book/${code}`)
                                    alert("Link copied!")
                                }}
                                className="w-11 h-11 bg-slate-800 hover:bg-slate-700 text-white rounded-full flex items-center justify-center transition-all shadow-lg hover:scale-110"
                            >
                                <Share2 className="h-4 w-4" />
                            </button>
                            <span className="text-[10px] font-bold text-slate-400 uppercase text-center leading-tight">Copy<br />Link</span>
                        </div>

                        {/* X (Twitter) */}
                        <div className="flex flex-col items-center gap-1.5">
                            <button
                                onClick={() => window.open(`https://twitter.com/intent/tweet?text=Check out my bet on QSTAKE! Booking Code: ${code}&url=https://qstakebet.vercel.app/book/${code}`)}
                                className="w-11 h-11 bg-slate-800 hover:bg-slate-700 text-white rounded-full flex items-center justify-center transition-all shadow-lg hover:scale-110"
                            >
                                <Twitter className="h-4 w-4" />
                            </button>
                            <span className="text-[10px] font-bold text-slate-400 uppercase text-center leading-tight">X</span>
                        </div>

                        {/* Telegram */}
                        <div className="flex flex-col items-center gap-1.5">
                            <button
                                onClick={() => window.open(`https://t.me/share/url?url=https://qstakebet.vercel.app/book/${code}&text=Check out my bet on QSTAKE! Booking Code: ${code}`)}
                                className="w-11 h-11 bg-blue-500 hover:bg-blue-400 text-white rounded-full flex items-center justify-center transition-all shadow-lg hover:scale-110"
                            >
                                <Send className="h-4 w-4" />
                            </button>
                            <span className="text-[10px] font-bold text-slate-400 uppercase text-center leading-tight">Telegram</span>
                        </div>

                        {/* WhatsApp */}
                        <div className="flex flex-col items-center gap-1.5">
                            <button
                                onClick={() => window.open(`https://wa.me/?text=Check out my bet on QSTAKE! Booking Code: ${code} - https://qstakebet.vercel.app/book/${code}`)}
                                className="w-11 h-11 bg-green-500 hover:bg-green-400 text-white rounded-full flex items-center justify-center transition-all shadow-lg hover:scale-110"
                            >
                                <MessageCircle className="h-4 w-4" />
                            </button>
                            <span className="text-[10px] font-bold text-slate-400 uppercase text-center leading-tight">WhatsApp</span>
                        </div>
                    </div>

                    <button
                        onClick={onClose}
                        className="w-full py-3.5 rounded-xl font-black uppercase tracking-widest bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700 transition-all border border-white/5 text-xs"
                    >
                        Return to Betslip
                    </button>
                </div>
            </div>

            {/* Fullscreen Interactive Slip Preview Modal */}
            {showFullPreview && (
                <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-black/95 backdrop-blur-md">
                    <div className="relative w-full max-w-lg max-h-[92vh] flex flex-col bg-[#0f1115] border border-white/10 rounded-3xl overflow-hidden shadow-2xl">
                        {/* Top action bar */}
                        <div className="flex items-center justify-between px-5 py-3 border-b border-white/10 bg-[#16181f]">
                            <div className="flex items-center gap-2">
                                <span className="text-xs font-black uppercase text-slate-400">Slip Preview</span>
                                <span className="text-xs font-mono font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded">{code}</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <button
                                    onClick={handleDownloadOrShareImage}
                                    disabled={isDownloading}
                                    className="flex items-center gap-1.5 px-3 py-1.5 bg-primary text-white rounded-lg text-xs font-bold uppercase tracking-wider hover:bg-primary/90 transition-all"
                                >
                                    <Download className="h-3.5 w-3.5" />
                                    <span>Save to Photos</span>
                                </button>
                                <button
                                    onClick={() => setShowFullPreview(false)}
                                    className="p-1.5 text-slate-400 hover:text-white hover:bg-white/10 rounded-full"
                                >
                                    <X className="h-5 w-5" />
                                </button>
                            </div>
                        </div>

                        {/* Scrollable image / rendered ticket */}
                        <div className="overflow-y-auto flex-1 p-4 flex justify-center items-center bg-black/40">
                            {previewUrl ? (
                                <img
                                    src={previewUrl}
                                    alt="Betslip Full Ticket"
                                    className="w-full max-w-[420px] rounded-xl shadow-2xl border border-white/5 object-contain"
                                />
                            ) : (
                                <div className="py-20 flex flex-col items-center justify-center gap-2">
                                    <Loader2 className="h-8 w-8 text-primary animate-spin" />
                                    <span className="text-xs text-slate-400">Rendering high-res ticket...</span>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Hidden Off-Screen Capture Area */}
            <div className="fixed top-[-9999px] left-[-9999px] pointer-events-none">
                <div
                    ref={ticketCaptureRef}
                    className="w-[450px] bg-[#0f1115] text-white flex flex-col font-sans relative overflow-hidden"
                >
                    {/* Brand Header */}
                    <div className="bg-[#e11d48] px-6 py-4 flex items-center justify-between border-b border-black/10">
                        <div className="flex items-center gap-2">
                            <span className="text-white font-black italic tracking-tighter text-2xl">QSTAKEbet</span>
                            <div className="bg-white/20 px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider">Official Booking</div>
                        </div>
                        <div className="text-right">
                            <div className="text-[10px] font-black uppercase opacity-60">Generated on</div>
                            <div className="text-[11px] font-mono font-bold leading-none">{format(currentTime, "dd/MM/yyyy HH:mm")}</div>
                        </div>
                    </div>

                    {/* Booking Code Section (High Impact) */}
                    <div className="bg-[#1a1c23] px-8 py-10 text-center relative">
                        <div className="absolute top-2 left-1/2 -translate-x-1/2 text-[10px] font-black uppercase tracking-[0.3em] text-slate-500">Booking Code</div>
                        <div className="text-7xl font-black text-[#10b981] tracking-[0.15em] font-mono drop-shadow-[0_0_15px_rgba(16,185,129,0.3)]">{code}</div>

                        <div className="mt-6 grid grid-cols-2 gap-4 border-t border-white/5 pt-6">
                            <div className="text-center w-full">
                                <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Total Odds</div>
                                <div className="text-2xl font-black text-white">{totalOdds.toFixed(2)}</div>
                            </div>
                        </div>
                    </div>

                    {/* Financial Summary */}
                    <div className="px-8 py-6 bg-[#0f1115]">
                        <div className="bg-[#1a1c23]/50 rounded-2xl border border-white/5 p-5 space-y-3">
                            <div className="flex justify-between items-center text-xs font-bold text-slate-400 uppercase tracking-wider">
                                <span>Total Stake</span>
                                <span className="text-white font-black">GHS 100.00</span>
                            </div>
                            <div className="flex justify-between items-center text-xs font-bold text-slate-400 uppercase tracking-wider">
                                <span>Potential Payout</span>
                                <span className="text-white font-black">GHS {(100 * totalOdds).toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between items-center text-[10px] font-bold text-emerald-500 bg-emerald-500/5 px-2 py-1 rounded-lg">
                                <span>Max Bonus Appliable</span>
                                <span className="font-black">GHS 250.00</span>
                            </div>
                        </div>
                    </div>

                    {/* Selections Section */}
                    <div className="px-8 pb-8">
                        <div className="flex items-center gap-2 mb-4">
                            <div className="flex-1 h-[1px] bg-white/5"></div>
                            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 bg-black/20 px-3 py-1 rounded-full">Your Selections ({selections.length})</span>
                            <div className="flex-1 h-[1px] bg-white/5"></div>
                        </div>

                        <div className="space-y-4">
                            {selections.map((s, i) => {
                                const display = getSelectionDisplay(s.label, s.marketName, s.matchLabel);
                                return (
                                <div key={i} className="group flex flex-col gap-1 border-b border-white/5 pb-4 last:border-0 last:pb-0">
                                    <div className="flex justify-between items-start">
                                        <div className="space-y-0.5">
                                            <div className="text-[9px] font-black uppercase tracking-widest text-slate-500">
                                                {s.sportType ? s.sportType.toUpperCase() : "FOOTBALL"} / {s.tournamentName ? s.tournamentName.toUpperCase() : s.stage ? s.stage.toUpperCase() : "GAME"}
                                            </div>
                                            <div className="text-sm font-bold text-white tracking-tight">{s.matchLabel}</div>
                                        </div>
                                        <div className="text-right">
                                            <div className="text-[10px] font-black text-emerald-500 font-mono italic">{s.odds.toFixed(2)}</div>
                                        </div>
                                    </div>
                                    <div className="flex gap-4 items-center">
                                        <div className="flex flex-col">
                                            <span className="text-[9px] font-bold text-slate-600 uppercase tracking-wider">Market</span>
                                            <span className="text-[11px] font-black text-slate-300">{s.marketName || "Match Winner (1X2)"}</span>
                                        </div>
                                        <div className="flex flex-col border-l border-white/5 pl-4">
                                            <span className="text-[9px] font-bold text-slate-600 uppercase tracking-wider">Selection</span>
                                            <span className="text-[11px] font-black text-white">{display.label}</span>
                                        </div>
                                        <div className="flex flex-col border-l border-white/5 pl-4">
                                            <span className="text-[9px] font-bold text-slate-600 uppercase tracking-wider">Odds</span>
                                            <span className="text-[11px] font-black text-emerald-400 font-mono">{s.odds.toFixed(2)}</span>
                                        </div>
                                    </div>
                                </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* Security Footer */}
                    <div className="bg-[#1a1c23] px-8 py-6 text-center border-t border-white/5">
                        <div className="mb-4 flex flex-col items-center">
                            <div className="w-16 h-1 bg-emerald-500/20 rounded-full mb-3 shrink-0"></div>
                            <p className="text-[10px] text-slate-400 font-medium max-w-[300px] leading-relaxed">
                                Odds are dynamic and may change before actual placement.
                                <br /> Visit <span className="text-white font-bold tracking-tight italic uppercase">qstakebet.vercel.app</span> to load and play.
                            </p>
                        </div>
                        <div className="text-[9px] font-black text-slate-600 uppercase tracking-tighter">
                            © 2026 QSTAKEbet GAMING TECHNOLOGY LIMITED. ALL RIGHTS RESERVED.
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
