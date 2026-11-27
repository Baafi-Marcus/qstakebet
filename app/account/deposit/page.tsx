"use client"

import { useState } from "react"
import { CreditCard, ChevronRight, AlertCircle, Loader2, ArrowLeft, Info } from "lucide-react"
import Link from "next/link"
import { createDeposit } from "@/lib/payment-actions"
import { FINANCE_LIMITS } from "@/lib/constants"

const QUICK_AMOUNTS = [10, 20, 50, 100, 200, 500]

export default function DepositPage() {
    const [amount, setAmount] = useState("")
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState("")

    const handleQuickAmount = (val: number) => {
        setAmount(val.toString())
    }

    const handleAmountChange = (val: string) => {
        // Remove negative signs and any non-numeric/non-decimal characters
        const sanitized = val.replace(/[^0-9.]/g, '')
        setAmount(sanitized)
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setError("")

        const numAmount = parseFloat(amount)
        if (!amount || numAmount < FINANCE_LIMITS.DEPOSIT.MIN) {
            setError(`Min deposit is ${FINANCE_LIMITS.DEPOSIT.MIN} GHS`)
            return
        }

        if (numAmount > FINANCE_LIMITS.DEPOSIT.MAX) {
            setError(`Max deposit is ${FINANCE_LIMITS.DEPOSIT.MAX} GHS`)
            return
        }

        setLoading(true)

        try {
            const result = await createDeposit({
                amount: numAmount
            })

            if (result.success && result.authorization_url) {
                // Redirect to Paystack
                window.location.href = result.authorization_url
            } else {
                setError(result.error || "Failed to initiate deposit")
            }
        } catch {
            setError("A network error occurred")
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="space-y-6">
            <style jsx global>{`
                /* Hide number input spinners */
                input[type=number]::-webkit-inner-spin-button, 
                input[type=number]::-webkit-outer-spin-button { 
                    -webkit-appearance: none; 
                    margin: 0; 
                }
                input[type=number] {
                    -moz-appearance: textfield;
                }
            `}</style>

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
                    <h1 className="font-russo text-2xl uppercase leading-tight tracking-tight text-foreground md:text-3xl">Deposit Funds</h1>
                    <p className="text-xs text-muted-foreground md:text-sm">Add balance instantly via Paystack</p>
                </div>
            </div>

            {error && (
                <div className="flex items-center gap-3 rounded-2xl border border-red-500/20 bg-red-500/10 p-4 text-sm font-bold text-red-500">
                    <AlertCircle className="h-5 w-5 shrink-0" />
                    {error}
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5 rounded-2xl border border-border/60 bg-card/40 p-4 md:p-6">
                {/* Amount */}
                <div className="space-y-3">
                    <label className="text-[10px] font-black uppercase tracking-[0.18em] text-muted-foreground">Enter Amount (GHS)</label>
                    <div className="group relative">
                        <CreditCard className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground transition-colors group-focus-within:text-primary" />
                        <input
                            type="number"
                            inputMode="decimal"
                            value={amount}
                            onChange={(e) => handleAmountChange(e.target.value)}
                            placeholder="0.00"
                            className="w-full rounded-2xl border border-input bg-background/60 py-4 pl-12 pr-4 text-2xl font-black text-foreground outline-none transition-standard placeholder:text-muted-foreground/40 focus:border-primary/60 focus:ring-2 focus:ring-primary/20"
                            required
                        />
                    </div>
                    <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
                        {QUICK_AMOUNTS.map((val) => (
                            <button
                                key={val}
                                type="button"
                                onClick={() => handleQuickAmount(val)}
                                className="tabular rounded-xl border border-border/60 bg-card/60 py-2.5 text-xs font-black text-muted-foreground transition-standard hover:border-primary/40 hover:text-foreground active:scale-95"
                            >
                                +{val}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Info */}
                <div className="flex items-start gap-2 rounded-xl border border-primary/20 bg-primary/5 p-3">
                    <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                    <p className="text-[10px] font-bold uppercase leading-relaxed tracking-wider text-muted-foreground">
                        You will be redirected to Paystack to complete your payment using MoMo, Card or Bank Transfer.
                    </p>
                </div>

                <button
                    disabled={loading}
                    className="brand-gradient flex w-full items-center justify-center gap-2 rounded-2xl py-4 text-sm font-black uppercase tracking-wider text-white shadow-lg shadow-primary/25 transition-standard hover:-translate-y-0.5 active:scale-[0.99] disabled:translate-y-0 disabled:opacity-50"
                >
                    {loading ? (
                        <>
                            <Loader2 className="h-5 w-5 animate-spin" />
                            Redirecting...
                        </>
                    ) : (
                        <>
                            Deposit GHS {amount || "0.00"}
                            <ChevronRight className="h-5 w-5" />
                        </>
                    )}
                </button>
            </form>

            <div className="rounded-2xl border border-border/60 bg-card/30 p-5">
                <div className="flex items-start gap-3">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                    <p className="text-xs leading-relaxed text-muted-foreground">
                        By proceeding, you will be redirected to our secure payment partner, Paystack.
                        Funds are usually credited instantly upon successful payment.
                        If you encounter any issues, please contact support with your transaction reference.
                    </p>
                </div>
            </div>
        </div>
    )
}
