"use client"

import { useState, Suspense } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import Link from "next/link"
import Image from "next/image"
import { UserPlusIcon as UserPlus, EnvelopeIcon as Mail, LockClosedIcon as Lock, UserIcon as User, PhoneIcon as Phone, ExclamationCircleIcon as AlertCircle, GiftIcon as Gift, AcademicCapIcon as GraduationCap, AtSymbolIcon as AtSymbol } from "@heroicons/react/24/solid";
import { registerUser } from "@/lib/auth-actions"
import { ReferralSharePopup } from "@/components/ui/ReferralSharePopup"

function RegisterForm() {
    const router = useRouter()
    const searchParams = useSearchParams()
    const refCode = searchParams.get("ref")

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        phone: "",
        password: "",
        confirmPassword: "",
        username: "",
        referredBy: refCode || ""
    })
    const [error, setError] = useState("")
    const [agreedToTerms, setAgreedToTerms] = useState(false)
    const [loading, setLoading] = useState(false)
    const [createdUser, setCreatedUser] = useState<{ id: string, referralCode: string } | null>(null)

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setError("")

        // Validation
        if (!agreedToTerms) {
            setError("You must agree to the Terms & Conditions to create an account")
            return
        }

        if (!formData.name.trim()) {
            setError("Full Name is required")
            return
        }

        if (!formData.email.trim()) {
            setError("Email address is required")
            return
        }

        if (!formData.phone.trim()) {
            setError("Phone number is required")
            return
        }

        if (formData.password !== formData.confirmPassword) {
            setError("Passwords do not match")
            return
        }

        if (formData.password.length < 6) {
            setError("Password must be at least 6 characters")
            return
        }

        setLoading(true)

        try {
            const result = await registerUser({
                name: formData.name.trim(),
                email: formData.email.trim(),
                phone: formData.phone.trim(),
                password: formData.password,
                username: formData.username.trim() || undefined,
                referredBy: formData.referredBy.trim() || undefined
            })

            if (result.success) {
                // Instead of immediate redirect, show the share popup
                const user = (result as any).user;
                setCreatedUser({
                    id: user?.id as string,
                    referralCode: user?.referralCode as string
                })
            } else {
                setError(result.error || "Failed to create account")
                setLoading(false)
            }
        } catch {
            setError("An error occurred. Please try again.")
            setLoading(false)
        }
    }

    return (
        <div className="relative z-10 min-h-screen bg-background flex items-center justify-center p-4">
            {/* Background Effects */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none -z-10">
                <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl pointer-events-none" />
            </div>

            <div className="relative z-20 w-full max-w-md">
                {/* Logo/Brand */}
                <div className="text-center mb-8">
                    <div className="flex items-center justify-center gap-3 mb-2">
                        <Image src="/logo.svg" alt="QSTAKEbet Logo" width={48} height={48} className="animate-bounce-slow" />
                        <h1 className="font-russo text-3xl uppercase tracking-tight text-foreground">
                            QSTAKE<span className="brand-text">bet</span>
                        </h1>
                    </div>
                </div>

                {/* Register Card */}
                <div className="rounded-3xl border border-border/60 bg-card/60 p-6 shadow-xl md:p-8">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="brand-gradient grid h-10 w-10 shrink-0 place-items-center rounded-xl text-white shadow-lg shadow-primary/25">
                            <UserPlus className="h-6 w-6 text-white" />
                        </div>
                        <h2 className="text-2xl font-bold text-foreground">Create Account</h2>
                    </div>

                    {/* Welcome Bonus Banner */}
                    <div className="mb-6 p-4 bg-primary/10 border border-primary/20 rounded-xl flex items-start gap-3">
                        <Gift className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                        <div>
                            <p className="text-sm font-semibold text-primary">Welcome Bonus Awaiting You!</p>
                            <p className="text-xs text-muted-foreground mt-1">Get complimentary GHS betting balance and up to 250% multi-bet boost on your slips.</p>
                        </div>
                    </div>

                    {error && (
                        <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-start gap-3">
                            <AlertCircle className="h-5 w-5 text-red-400 flex-shrink-0 mt-0.5" />
                            <p className="text-sm text-red-400">{error}</p>
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-4">
                        {/* Full Name Field (Required) */}
                        <div>
                            <label className="block text-sm font-medium text-foreground/80 mb-2">
                                Full Name <span className="text-red-400">*</span>
                            </label>
                            <div className="relative">
                                <User className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                                <input
                                    type="text"
                                    required
                                    placeholder="e.g. Kwame Mensah"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    className="w-full bg-background/40 border border-input rounded-xl pl-12 pr-4 py-3 text-foreground focus:border-primary/50 focus:outline-none focus:ring-2 focus:ring-primary/20 transition-standard"
                                />
                            </div>
                        </div>

                        {/* Email Field (Required) */}
                        <div>
                            <label className="block text-sm font-medium text-foreground/80 mb-2">
                                Email Address <span className="text-red-400">*</span>
                            </label>
                            <div className="relative">
                                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                                <input
                                    type="email"
                                    required
                                    placeholder="e.g. kwame@example.com"
                                    value={formData.email}
                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                    className="w-full bg-background/40 border border-input rounded-xl pl-12 pr-4 py-3 text-foreground focus:border-primary/50 focus:outline-none focus:ring-2 focus:ring-primary/20 transition-standard"
                                />
                            </div>
                        </div>

                        {/* Phone Field (Required - MoMo only) */}
                        <div>
                            <label className="block text-sm font-medium text-foreground/80 mb-2">
                                MoMo Number <span className="text-red-400">*</span> <span className="text-muted-foreground text-xs">(MTN, Telecel, AT)</span>
                            </label>
                            <div className="relative">
                                <Phone className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                                <input
                                    type="tel"
                                    required
                                    placeholder="e.g. 0244123456"
                                    value={formData.phone}
                                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                    className="w-full bg-background/40 border border-input rounded-xl pl-12 pr-4 py-3 text-foreground focus:border-primary/50 focus:outline-none focus:ring-2 focus:ring-primary/20 transition-standard font-mono text-base"
                                />
                            </div>
                            <p className="mt-1 text-[11px] text-muted-foreground">Only registered Mobile Money accounts allowed. One account per MoMo number.</p>
                        </div>

                        {/* Password Field (Required) */}
                        <div>
                            <label className="block text-sm font-medium text-foreground/80 mb-2">
                                Password <span className="text-red-400">*</span>
                            </label>
                            <div className="relative">
                                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                                <input
                                    type="password"
                                    required
                                    placeholder="At least 6 characters"
                                    minLength={6}
                                    value={formData.password}
                                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                    className="w-full bg-background/40 border border-input rounded-xl pl-12 pr-4 py-3 text-foreground focus:border-primary/50 focus:outline-none focus:ring-2 focus:ring-primary/20 transition-standard text-base"
                                />
                            </div>
                        </div>

                        {/* Confirm Password Field (Required) */}
                        <div>
                            <label className="block text-sm font-medium text-foreground/80 mb-2">
                                Confirm Password <span className="text-red-400">*</span>
                            </label>
                            <div className="relative">
                                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                                <input
                                    type="password"
                                    required
                                    placeholder="Re-enter password"
                                    minLength={6}
                                    value={formData.confirmPassword}
                                    onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                                    className="w-full bg-background/40 border border-input rounded-xl pl-12 pr-4 py-3 text-foreground focus:border-primary/50 focus:outline-none focus:ring-2 focus:ring-primary/20 transition-standard text-base"
                                />
                            </div>
                        </div>

                        {/* Username Field (Optional) */}
                        <div>
                            <label className="block text-sm font-medium text-foreground/80 mb-2">
                                Username <span className="text-muted-foreground text-xs">(Optional, for leaderboard & chat)</span>
                            </label>
                            <div className="relative">
                                <AtSymbol className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                                <input
                                    type="text"
                                    placeholder="e.g. striker24"
                                    minLength={3}
                                    maxLength={20}
                                    value={formData.username}
                                    onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                                    className="w-full bg-background/40 border border-input rounded-xl pl-12 pr-4 py-3 text-foreground focus:border-primary/50 focus:outline-none focus:ring-2 focus:ring-primary/20 transition-standard"
                                />
                            </div>
                        </div>

                        {/* Referral Code Field (Optional) */}
                        <div>
                            <label className="block text-sm font-medium text-foreground/80 mb-2">
                                Referral Code <span className="text-muted-foreground text-xs">(Optional)</span>
                            </label>
                            <div className="relative">
                                <Gift className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                                <input
                                    type="text"
                                    placeholder="Referral code if you have one"
                                    value={formData.referredBy}
                                    onChange={(e) => setFormData({ ...formData, referredBy: e.target.value.toUpperCase() })}
                                    className="w-full bg-background/40 border border-input rounded-xl pl-12 pr-4 py-3 text-foreground focus:border-primary/50 focus:outline-none focus:ring-2 focus:ring-primary/20 transition-standard uppercase"
                                />
                            </div>
                        </div>

                        {/* T&C Agreement */}
                        <div className="flex items-start gap-3 mt-6">
                            <input
                                type="checkbox"
                                id="terms"
                                required
                                checked={agreedToTerms}
                                onChange={(e) => setAgreedToTerms(e.target.checked)}
                                className="mt-1 h-4 w-4 rounded border-input bg-background/40 text-primary focus:ring-primary/20 focus:ring-offset-0 transition-standard cursor-pointer"
                            />
                            <label htmlFor="terms" className="text-sm text-muted-foreground leading-tight cursor-pointer select-none">
                                I agree to the <Link href="/terms" className="text-primary hover:opacity-80 font-bold underline underline-offset-4">Terms & Conditions</Link> and <Link href="/privacy" className="text-primary hover:opacity-80 font-bold underline underline-offset-4">Privacy Policy</Link>
                            </label>
                        </div>

                        {/* Submit Button */}
                        <button
                            type="submit"
                            disabled={loading || !agreedToTerms}
                            className="relative z-30 cursor-pointer brand-gradient w-full rounded-xl px-6 py-3 font-bold text-white shadow-lg shadow-primary/25 transition-standard hover:-translate-y-0.5 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed mt-4"
                        >
                            {loading ? "Creating account..." : "Join Now"}
                        </button>
                    </form>

                    {/* Divider */}
                    <div className="relative my-6">
                        <div className="absolute inset-0 flex items-center">
                            <div className="w-full border-t border-border" />
                        </div>
                        <div className="relative flex justify-center text-sm">
                            <span className="px-4 bg-card/50 text-muted-foreground">
                                Already have an account?
                            </span>
                        </div>
                    </div>

                    {/* Login Link */}
                    <Link
                        href="/auth/login"
                        className="block w-full text-center bg-foreground/5 hover:bg-foreground/10 border border-border text-foreground font-semibold py-3 px-6 rounded-xl transition-all duration-200"
                    >
                        Sign In
                    </Link>
                </div>

                {/* Footer */}
                <p className="text-center text-muted-foreground text-sm mt-6">
                    By creating an account, you agree to our Terms of Service and Privacy Policy
                </p>
            </div>
            {/* Referral Share Popup */}
            {createdUser && (
                <ReferralSharePopup
                    referralCode={createdUser.referralCode}
                    isOpen={!!createdUser}
                    onClose={() => {
                        router.push("/")
                        router.refresh()
                    }}
                />
            )}
        </div>
    )
}

export default function RegisterPage() {
    return (
        <Suspense fallback={
            <div className="min-h-screen bg-background flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-primary" />
            </div>
        }>
            <RegisterForm />
        </Suspense>
    )
}
