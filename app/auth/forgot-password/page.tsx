"use client"

import { useState } from "react"
import Link from "next/link"
import Image from "next/image"
import {
    KeyIcon as KeyRound,
    PhoneIcon as Phone,
    LockClosedIcon as Lock,
    ExclamationCircleIcon as AlertCircle,
    ArrowLeftIcon as ArrowLeft,
    CheckCircleIcon as CheckCircle2,
    EyeIcon as Eye,
    EyeSlashIcon as EyeOff
} from "@heroicons/react/24/solid"
import { resetPassword } from "@/lib/auth-actions"
import { detectPaymentMethod } from "@/lib/phone-utils"

export default function ForgotPasswordPage() {
    const [done, setDone] = useState(false)
    const [formData, setFormData] = useState({
        phone: "",
        password: "",
        confirmPassword: ""
    })
    const [showPassword, setShowPassword] = useState(false)
    const [showConfirmPassword, setShowConfirmPassword] = useState(false)
    const [error, setError] = useState("")
    const [loading, setLoading] = useState(false)

    const paymentMethod = detectPaymentMethod(formData.phone)

    const getProviderBadge = () => {
        if (!paymentMethod) return null
        switch (paymentMethod) {
            case "mtn_momo":
                return <span className="rounded-full bg-yellow-500/10 border border-yellow-500/30 px-2 py-0.5 text-[10px] font-bold text-yellow-500">MTN MoMo</span>
            case "telecel_cash":
                return <span className="rounded-full bg-red-500/10 border border-red-500/30 px-2 py-0.5 text-[10px] font-bold text-red-500">Telecel Cash</span>
            case "at_money":
                return <span className="rounded-full bg-blue-500/10 border border-blue-500/30 px-2 py-0.5 text-[10px] font-bold text-blue-500">AT Money</span>
            default:
                return null
        }
    }

    const handleResetPassword = async (e: React.FormEvent) => {
        e.preventDefault()
        setError("")

        const cleanedPhone = formData.phone.replace(/[\s\-+]/g, "")
        if (!cleanedPhone || cleanedPhone.length < 9) {
            setError("Please enter a valid Ghanaian phone number")
            return
        }

        if (formData.password.length < 6) {
            setError("Password must be at least 6 characters")
            return
        }

        if (formData.password !== formData.confirmPassword) {
            setError("Passwords do not match")
            return
        }

        setLoading(true)

        try {
            const result = await resetPassword({
                phone: formData.phone,
                password: formData.password
            })

            if (result.success) {
                setDone(true)
            } else {
                setError(result.error || "Reset failed")
                setLoading(false)
            }
        } catch {
            setError("A network error occurred. Please try again.")
            setLoading(false)
        }
    }

    return (
        <div className="min-h-screen bg-background flex items-center justify-center p-4">
            {/* Background Effects */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
            </div>

            <div className="relative w-full max-w-md">
                {/* Logo/Brand */}
                <div className="text-center mb-8">
                    <div className="flex items-center justify-center gap-3 mb-2">
                        <Image src="/logo.svg" alt="QSTAKEbet Logo" width={48} height={48} className="animate-bounce-slow" />
                        <h1 className="font-russo text-3xl uppercase tracking-tight text-foreground">
                            QSTAKE<span className="brand-text">bet</span>
                        </h1>
                    </div>
                    <p className="text-muted-foreground text-sm">Security & Account Recovery</p>
                </div>

                {/* Reset Card */}
                <div className="rounded-3xl border border-border/60 bg-card/60 p-6 shadow-xl md:p-8 backdrop-blur-sm">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="brand-gradient grid h-10 w-10 shrink-0 place-items-center rounded-xl text-white shadow-lg shadow-primary/25">
                            <KeyRound className="h-6 w-6 text-white" />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-foreground">Reset Password</h2>
                            <p className="text-xs text-muted-foreground">Recover access to your betting account</p>
                        </div>
                    </div>

                    {error && !done && (
                        <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-start gap-3">
                            <AlertCircle className="h-5 w-5 text-red-400 flex-shrink-0 mt-0.5" />
                            <p className="text-sm text-red-400 font-medium">{error}</p>
                        </div>
                    )}

                    {!done ? (
                        <form onSubmit={handleResetPassword} className="space-y-5">
                            <p className="text-muted-foreground text-xs leading-relaxed">
                                Enter your registered Ghana Mobile Money number and set a new secure password.
                            </p>
                            <div className="space-y-4">
                                <div>
                                    <div className="flex items-center justify-between mb-1.5">
                                        <label className="text-xs font-semibold text-foreground/80">MoMo Phone Number</label>
                                        {getProviderBadge()}
                                    </div>
                                    <div className="relative">
                                        <Phone className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                                        <input
                                            type="tel"
                                            required
                                            value={formData.phone}
                                            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                            className="w-full bg-background/40 border border-input rounded-xl pl-12 pr-4 py-3 text-foreground placeholder-muted-foreground focus:border-primary/50 focus:outline-none focus:ring-2 focus:ring-primary/20 transition-standard font-mono text-sm"
                                            placeholder="024XXXXXXX or 23324XXXXXXX"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="text-xs font-semibold text-foreground/80 block mb-1.5">New Password</label>
                                    <div className="relative">
                                        <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                                        <input
                                            type={showPassword ? "text" : "password"}
                                            required
                                            value={formData.password}
                                            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                            className="w-full bg-background/40 border border-input rounded-xl pl-12 pr-12 py-3 text-foreground placeholder-muted-foreground focus:border-primary/50 focus:outline-none focus:ring-2 focus:ring-primary/20 transition-standard text-sm"
                                            placeholder="At least 6 characters"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowPassword(!showPassword)}
                                            className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                                        >
                                            {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                                        </button>
                                    </div>
                                </div>

                                <div>
                                    <label className="text-xs font-semibold text-foreground/80 block mb-1.5">Confirm New Password</label>
                                    <div className="relative">
                                        <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                                        <input
                                            type={showConfirmPassword ? "text" : "password"}
                                            required
                                            value={formData.confirmPassword}
                                            onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                                            className="w-full bg-background/40 border border-input rounded-xl pl-12 pr-12 py-3 text-foreground placeholder-muted-foreground focus:border-primary/50 focus:outline-none focus:ring-2 focus:ring-primary/20 transition-standard text-sm"
                                            placeholder="Repeat new password"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                            className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                                        >
                                            {showConfirmPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                                        </button>
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="brand-gradient w-full rounded-xl px-6 py-3.5 font-bold text-white shadow-lg shadow-primary/25 transition-standard hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                                >
                                    {loading ? "Updating password..." : "Reset Password"}
                                </button>
                            </div>
                        </form>
                    ) : (
                        <div className="text-center space-y-6 py-2">
                            <div className="flex justify-center">
                                <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-full">
                                    <CheckCircle2 className="h-12 w-12 text-emerald-500" />
                                </div>
                            </div>
                            <div>
                                <h3 className="text-xl font-bold text-foreground mb-1">Password Reset Successful</h3>
                                <p className="text-muted-foreground text-xs">Your password has been updated. You can now sign in with your phone number and new password.</p>
                            </div>
                            <Link
                                href="/auth/login"
                                className="block w-full brand-gradient text-white font-bold py-3.5 px-6 rounded-xl transition-standard hover:-translate-y-0.5 shadow-lg shadow-primary/25 text-sm"
                            >
                                Sign In Now
                            </Link>
                        </div>
                    )}

                    {/* Back to Login */}
                    {!done && (
                        <div className="mt-6 pt-6 border-t border-border/50">
                            <Link
                                href="/auth/login"
                                className="flex items-center justify-center gap-2 text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors group"
                            >
                                <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
                                Back to Sign In
                            </Link>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}

