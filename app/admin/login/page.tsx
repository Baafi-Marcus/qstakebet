"use client"

import React, { useState } from "react"
import { signIn } from "next-auth/react"
import { useRouter } from "next/navigation"
import { ShieldExclamationIcon as ShieldAlert, DevicePhoneMobileIcon as Smartphone, KeyIcon as KeyRound, ArrowPathIcon as Loader2, ArrowRightIcon as ArrowRight } from "@heroicons/react/24/solid";

export default function AdminLoginPage() {
    const [phone, setPhone] = useState("")
    const [password, setPassword] = useState("")
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState("")
    const router = useRouter()

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)
        setError("")

        try {
            const result = await signIn("credentials", {
                phone,
                password,
                redirect: false,
            })

            if (result?.error) {
                setError(result.error)
            } else {
                router.push("/admin")
            }
        } catch (err) {
            setError("Critical authentication failure.")
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 relative overflow-hidden">
            {/* Background Effects */}
            <div className="absolute top-0 left-0 w-full h-full">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/5 blur-[120px] rounded-full" />
                <div className="absolute inset-0 bg-[url('/noise.svg')] opacity-[0.03] pointer-events-none" />
            </div>

            <div className="w-full max-w-[420px] relative z-10">
                <div className="text-center mb-10">
                    <div className="brand-gradient relative mb-6 inline-flex h-16 w-16 items-center justify-center overflow-hidden rounded-2xl text-white shadow-lg shadow-primary/25">
                        <ShieldAlert className="h-8 w-8" />
                    </div>
                    <h1 className="mb-2 font-russo text-3xl uppercase tracking-tight text-foreground">Command Center</h1>
                    <p className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.3em]">Restricted Administrative Access Only</p>
                </div>

                <div className="rounded-3xl border border-border/60 bg-card/60 p-6 font-bold shadow-xl md:p-8">
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest ml-4">Registry Phone</label>
                            <div className="relative">
                                <Smartphone className="absolute left-6 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground/70" />
                                <input
                                    type="text"
                                    required
                                    className="h-14 w-full rounded-2xl border border-input bg-background/60 pl-14 pr-5 font-mono text-sm text-foreground transition-standard placeholder:text-muted-foreground/40 focus:border-primary/60 focus:outline-none focus:ring-2 focus:ring-primary/20"
                                    placeholder="024 000 0000"
                                    value={phone}
                                    onChange={(e) => setPhone(e.target.value)}
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest ml-4">Access Key</label>
                            <div className="relative">
                                <KeyRound className="absolute left-6 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground/70" />
                                <input
                                    type="password"
                                    required
                                    className="h-14 w-full rounded-2xl border border-input bg-background/60 pl-14 pr-5 text-sm text-foreground transition-standard placeholder:text-muted-foreground/40 focus:border-primary/60 focus:outline-none focus:ring-2 focus:ring-primary/20"
                                    placeholder="••••••••"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                />
                            </div>
                        </div>

                        {error && (
                            <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-500 text-[10px] font-black uppercase tracking-widest text-center">
                                {error}
                            </div>
                        )}

                        <button
                            disabled={loading}
                            className="brand-gradient flex h-14 w-full items-center justify-center gap-3 rounded-2xl font-black uppercase tracking-widest text-white shadow-lg shadow-primary/25 transition-standard hover:-translate-y-0.5 active:scale-[0.99] disabled:translate-y-0 disabled:opacity-50"
                        >
                            {loading ? (
                                <Loader2 className="h-6 w-6 animate-spin" />
                            ) : (
                                <>
                                    Authorize Access
                                    <ArrowRight className="h-5 w-5" />
                                </>
                            )}
                        </button>
                    </form>
                </div>

                <div className="mt-8 text-center px-8">
                    <p className="text-[9px] font-bold text-muted-foreground/70 leading-relaxed uppercase tracking-wider">
                        By authorizing, you agree to technical audit and monitoring.
                        Unauthorized access attempts will be terminated.
                    </p>
                </div>
            </div>
        </div>
    )
}
