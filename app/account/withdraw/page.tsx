"use client"

import { useState, useEffect } from "react"
import { useSession } from "next-auth/react"
import { Wallet, Smartphone, ChevronRight, AlertCircle, CheckCircle2, XCircle, Clock, ArrowLeft, Loader2 } from "lucide-react"
import Link from "next/link"
import { requestWithdrawal } from "@/lib/withdrawal-actions"
import { detectPaymentMethod, getProviderName } from "@/lib/phone-utils"
import { getUserProfileSummary } from "@/lib/user-actions"

const MIN_WITHDRAWAL = 1;
const MAX_WITHDRAWAL = 1000;

type PayoutOutcome = "processing" | "manual_review" | "failed";

const RESULT_META = {
    processing: {
        title: "Withdrawal Sent",
        wrap: "border-emerald-500/20 bg-emerald-500/10",
        iconWrap: "bg-emerald-500/15",
        action: "text-emerald-600 hover:text-emerald-500 dark:text-emerald-400",
    },
    manual_review: {
        title: "Payout Queued for Review",
        wrap: "border-amber-500/20 bg-amber-500/10",
        iconWrap: "bg-amber-500/15",
        action: "text-amber-600 hover:text-amber-500 dark:text-amber-400",
    },
    failed: {
        title: "Payout Failed — Funds Returned",
        wrap: "border-red-500/20 bg-red-500/10",
        iconWrap: "bg-red-500/15",
        action: "text-red-500 hover:text-red-400",
    },
} as const

export default function WithdrawPage() {
    const { data: session } = useSession()
    const [amount, setAmount] = useState("")
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState("")
    const [result, setResult] = useState<{ outcome: PayoutOutcome; message: string } | null>(null)
    const [showOTP, setShowOTP] = useState(false)
    const [otp, setOtp] = useState("")
    const [verifying, setVerifying] = useState(false)
    const [otpSent, setOtpSent] = useState(false)
    const [detectedProvider, setDetectedProvider] = useState<string>("")
    const [userPhone, setUserPhone] = useState<string>("")
    const [isVerified, setIsVerified] = useState(false) // Start as unverified until status is confirmed
    const [statusLoaded, setStatusLoaded] = useState(false)

    useEffect(() => {
        // Initial verification check
        async function checkVerification() {
            try {
                const response = await getUserProfileSummary();
                if (response.success && response.user) {
                    const freshUser = response.user as any;
                    setIsVerified(!!freshUser.phoneVerified);
                    setUserPhone(freshUser.phone || "");
                }
            } catch (err) {
                console.error("Failed to check verification status", err);
            } finally {
                setStatusLoaded(true);
            }
        }
        checkVerification();
    }, []);

    useEffect(() => {
        if (userPhone) {
            const method = detectPaymentMethod(userPhone);
            if (method) {
                setDetectedProvider(getProviderName(method));
            } else {
                setDetectedProvider("Unknown Provider");
            }
        } else if (session?.user?.phone) {
            const method = detectPaymentMethod(session.user.phone);
            if (method) {
                setDetectedProvider(getProviderName(method));
            } else {
                setDetectedProvider("Unknown Provider");
            }
        }
    }, [session, userPhone])

    const handleSendOTP = async () => {
        setVerifying(true)
        setError("")
        const { sendVerificationOTP } = await import("@/lib/verification-actions")
        try {
            const res = await sendVerificationOTP()
            if (res.success) {
                setOtpSent(true)
                setShowOTP(true)
            } else {
                setError(res.error || "Failed to send OTP")
            }
        } catch (err) {
            setError("Failed to trigger verification")
        } finally {
            setVerifying(false)
        }
    }

    const handleVerifyOTP = async (e: React.FormEvent) => {
        e.preventDefault()
        setVerifying(true)
        setError("")
        const { verifyAndMarkUser } = await import("@/lib/verification-actions")
        try {
            const res = await verifyAndMarkUser(otp)
            if (res.success) {
                setIsVerified(true)
                setShowOTP(false)
                setResult(null) // Reset any previous payout result
            } else {
                setError(res.error || "Invalid OTP")
            }
        } catch (err) {
            setError("Verification failed")
        } finally {
            setVerifying(false)
        }
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setError("")
        setLoading(true)

        if (!isVerified) {
            setError("Your phone number is not verified. Please verify it first.")
            setShowOTP(true)
            setLoading(false)
            return
        }

        const amountNum = parseFloat(amount);

        if (!amountNum || amountNum < MIN_WITHDRAWAL) {
            setError(`Minimum withdrawal is ${MIN_WITHDRAWAL} GHS`)
            setLoading(false)
            return
        }

        if (amountNum > MAX_WITHDRAWAL) {
            setError(`Maximum withdrawal is ${MAX_WITHDRAWAL} GHS`)
            setLoading(false)
            return
        }

        try {
            const res = await requestWithdrawal(amountNum)

            if (res.success) {
                setResult({ outcome: res.outcome, message: res.message })
                setAmount("")
            } else {
                setError(res.error || "Failed to submit request")
            }
        } catch {
            setError("A network error occurred")
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center gap-3">
                <Link
                    href="/account/wallet"
                    aria-label="Back to wallet"
                    className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-border/60 bg-card/50 text-muted-foreground transition-colors hover:text-foreground"
                >
                    <ArrowLeft className="h-5 w-5" />
                </Link>
                <div className="min-w-0">
                    <p className="text-[10px] font-black uppercase tracking-[0.2em] brand-text">Wallet</p>
                    <h1 className="font-russo text-2xl uppercase leading-tight tracking-tight text-foreground md:text-3xl">Withdraw Funds</h1>
                    <p className="text-xs text-muted-foreground md:text-sm">Mobile Money payout via Paystack</p>
                </div>
            </div>

            {error && (
                <div className="flex items-center gap-3 rounded-2xl border border-red-500/20 bg-red-500/10 p-4 text-sm font-bold text-red-500">
                    <AlertCircle className="h-5 w-5 shrink-0" />
                    {error}
                </div>
            )}

            {result ? (
                <div className={`space-y-4 rounded-2xl border p-8 text-center ${RESULT_META[result.outcome].wrap}`}>
                    <div className={`mx-auto flex h-14 w-14 items-center justify-center rounded-full ${RESULT_META[result.outcome].iconWrap}`}>
                        {result.outcome === "processing" ? (
                            <CheckCircle2 className="h-7 w-7 text-emerald-500" />
                        ) : result.outcome === "manual_review" ? (
                            <Clock className="h-7 w-7 text-amber-500" />
                        ) : (
                            <XCircle className="h-7 w-7 text-red-500" />
                        )}
                    </div>
                    <div className="space-y-1">
                        <h2 className="font-russo text-xl uppercase tracking-tight text-foreground">
                            {RESULT_META[result.outcome].title}
                        </h2>
                        <p className="text-sm text-muted-foreground">{result.message}</p>
                    </div>
                    <button
                        onClick={() => { setResult(null); setError("") }}
                        className={`text-[10px] font-black uppercase tracking-widest transition-colors ${RESULT_META[result.outcome].action}`}
                    >
                        {result.outcome === "failed" ? "Try Again" : "Make Another Request"}
                    </button>
                </div>
            ) : showOTP ? (
                <form onSubmit={handleVerifyOTP} className="space-y-6 rounded-2xl border border-border/60 bg-card/40 p-4 md:p-6">
                    <div className="space-y-2 text-center">
                        <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-primary/10">
                            <Smartphone className="h-7 w-7 text-primary" />
                        </div>
                        <h2 className="font-russo text-xl uppercase tracking-tight text-foreground">Phone Verification Required</h2>
                        <p className="text-sm text-muted-foreground">Enter the 6-digit code sent to {userPhone || session?.user?.phone}</p>
                    </div>

                    <div className="group relative">
                        <input
                            type="text"
                            value={otp}
                            onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                            placeholder="000000"
                            className="tabular w-full rounded-2xl border border-input bg-background/60 px-6 py-5 text-center text-3xl font-black tracking-[0.6em] text-foreground outline-none transition-standard placeholder:text-muted-foreground/30 focus:border-primary/60 focus:ring-2 focus:ring-primary/20"
                            required
                        />
                    </div>

                    <div className="space-y-3">
                        <button
                            disabled={verifying || otp.length < 6}
                            className="brand-gradient flex w-full items-center justify-center gap-2 rounded-2xl py-4 text-sm font-black uppercase tracking-wider text-white shadow-lg shadow-primary/25 transition-standard active:scale-[0.99] disabled:opacity-50"
                        >
                            {verifying ? (
                                <>
                                    <Loader2 className="h-5 w-5 animate-spin" />
                                    Verifying...
                                </>
                            ) : (
                                <>
                                    Verify &amp; Continue
                                    <ChevronRight className="h-5 w-5" />
                                </>
                            )}
                        </button>

                        <button
                            type="button"
                            onClick={handleSendOTP}
                            disabled={verifying}
                            className="w-full text-[10px] font-bold uppercase tracking-widest text-muted-foreground transition-colors hover:text-foreground"
                        >
                            Resend Code
                        </button>
                    </div>
                </form>
            ) : (
                <form onSubmit={handleSubmit} className="space-y-5 rounded-2xl border border-border/60 bg-card/40 p-4 md:p-6">
                    {/* Amount */}
                    <div className="space-y-3">
                        <label className="text-[10px] font-black uppercase tracking-[0.18em] text-muted-foreground">Withdrawal Amount (GHS)</label>
                        <div className="group relative">
                            <Wallet className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground transition-colors group-focus-within:text-primary" />
                            <input
                                type="number"
                                value={amount}
                                onChange={(e) => setAmount(e.target.value)}
                                placeholder="0.00"
                                step="0.01"
                                min={MIN_WITHDRAWAL}
                                max={MAX_WITHDRAWAL}
                                className="w-full rounded-2xl border border-input bg-background/60 py-4 pl-12 pr-4 text-2xl font-black text-foreground outline-none transition-standard placeholder:text-muted-foreground/40 focus:border-primary/60 focus:ring-2 focus:ring-primary/20"
                                required
                            />
                        </div>
                    </div>

                    {/* Payout destination */}
                    <div className="space-y-3 rounded-2xl border border-primary/20 bg-primary/5 p-4">
                        <div className="flex items-center gap-2">
                            <Smartphone className="h-4 w-4 text-primary" />
                            <span className="text-[10px] font-black uppercase tracking-[0.18em] text-primary">Withdrawal Details</span>
                        </div>
                        <div className="grid grid-cols-2 gap-4 text-sm">
                            <div>
                                <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Provider</p>
                                <p className="mt-1 font-black text-foreground">{detectedProvider || (statusLoaded ? "Not Detected" : "Detecting...")}</p>
                            </div>
                            <div>
                                <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Account</p>
                                <p className="tabular mt-1 truncate font-black text-foreground">{userPhone || session?.user?.phone || (statusLoaded ? "N/A" : "Loading...")}</p>
                            </div>
                        </div>
                        <p className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground">
                            {statusLoaded ? (
                                isVerified ? "✓ Using your verified phone number" : "✗ Phone number not verified"
                            ) : "Checking status..."}
                        </p>

                        {!isVerified && !showOTP && (
                            <button
                                type="button"
                                onClick={handleSendOTP}
                                disabled={verifying}
                                className="mt-1 w-full rounded-lg bg-primary py-2 text-[10px] font-black uppercase tracking-widest text-white transition-standard hover:bg-primary/90 disabled:opacity-60"
                            >
                                {verifying ? "Sending OTP..." : "Verify now to withdraw"}
                            </button>
                        )}
                    </div>

                    <p className="flex items-start gap-1.5 px-1 text-[10px] font-bold uppercase leading-relaxed tracking-widest text-muted-foreground">
                        <AlertCircle className="mt-0.5 h-3 w-3 shrink-0 text-amber-500" />
                        Payouts are sent to your verified MoMo number through Paystack. Min: {MIN_WITHDRAWAL} GHS, Max: {MAX_WITHDRAWAL} GHS
                    </p>

                    <button
                        disabled={loading || !isVerified}
                        type="submit"
                        className="brand-gradient flex w-full items-center justify-center gap-2 rounded-2xl py-4 text-sm font-black uppercase tracking-wider text-white shadow-lg shadow-primary/25 transition-standard active:scale-[0.99] disabled:opacity-50"
                    >
                        {loading ? (
                            <>
                                <Loader2 className="h-5 w-5 animate-spin" />
                                Processing...
                            </>
                        ) : !isVerified ? (
                            <>Verification Required</>
                        ) : (
                            <>
                                Request Withdrawal
                                <ChevronRight className="h-5 w-5" />
                            </>
                        )}
                    </button>
                </form>
            )}
        </div>
    )
}
