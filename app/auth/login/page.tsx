"use client"

import { useState } from "react"
import { signIn } from "next-auth/react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import Image from "next/image"
import { ArrowRightEndOnRectangleIcon as LogIn, LockClosedIcon as Lock, ExclamationCircleIcon as AlertCircle, PhoneIcon as Phone } from "@heroicons/react/24/solid";

export default function LoginPage() {
    const router = useRouter()
    const [formData, setFormData] = useState({
        phone: "",
        password: ""
    })
    const [error, setError] = useState("")
    const [loading, setLoading] = useState(false)

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setError("")
        setLoading(true)

        try {
            const result = await signIn("credentials", {
                phone: formData.phone,
                password: formData.password,
                redirect: false
            })

            if (result?.error) {
                setError(
                    result.error === "CredentialsSignin"
                        ? "Invalid phone number or password"
                        : `Sign-in failed (${result.error}). Please refresh the page and try again.`
                )
                setLoading(false)
                return
            }

            // Return to the page that asked for sign-in, falling back to home.
            // The middleware passes an absolute URL for this app, so resolve it
            // and only honour targets in this app (loopback hosts may disagree
            // between localhost and 127.0.0.1 in development).
            const callbackUrl = new URLSearchParams(window.location.search).get("callbackUrl")
            const isLoopback = (hostname: string) =>
                hostname === "localhost" || hostname === "127.0.0.1" || hostname === "::1"
            let destination = "/"
            if (callbackUrl) {
                try {
                    const target = new URL(callbackUrl, window.location.origin)
                    const sameApp = target.origin === window.location.origin
                        || (isLoopback(target.hostname) && isLoopback(window.location.hostname))
                    if (sameApp) {
                        destination = `${target.pathname}${target.search}${target.hash}`
                    }
                } catch {
                    // Malformed callbackUrl: fall back to home
                }
            }
            window.location.href = destination
        } catch (err) {
            console.error("Sign-in exception:", err)
            setError(
                "Connection hiccup while signing in. Refresh the page (Ctrl+Shift+R) and try again."
            )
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
                    <p className="text-muted-foreground">Welcome back! Sign in to continue</p>
                </div>

                {/* Login Card */}
                <div className="rounded-3xl border border-border/60 bg-card/60 p-6 shadow-xl md:p-8">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="brand-gradient grid h-10 w-10 shrink-0 place-items-center rounded-xl text-white shadow-lg shadow-primary/25">
                            <LogIn className="h-6 w-6 text-white" />
                        </div>
                        <h2 className="text-2xl font-bold text-foreground">Sign In</h2>
                    </div>

                    {error && (
                        <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-start gap-3">
                            <AlertCircle className="h-5 w-5 text-red-400 flex-shrink-0 mt-0.5" />
                            <p className="text-sm text-red-400">{error}</p>
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-5">
                        {/* Phone Field */}
                        <div>
                            <label className="block text-sm font-medium text-foreground/80 mb-2">
                                Phone Number
                            </label>
                            <div className="relative">
                                <Phone className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                                <input
                                    type="tel"
                                    required
                                    value={formData.phone}
                                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                    className="w-full bg-background/40 border border-input rounded-xl pl-12 pr-4 py-3 text-foreground focus:border-primary/50 focus:outline-none focus:ring-2 focus:ring-primary/20 transition-standard font-mono"
                                />
                            </div>
                        </div>

                        {/* Password Field */}
                        <div>
                            <div className="flex items-center justify-between mb-2">
                                <label className="block text-sm font-medium text-foreground/80">
                                    Password
                                </label>
                                <Link
                                    href="/auth/forgot-password"
                                    className="text-xs font-semibold text-primary hover:opacity-80 transition-standard"
                                >
                                    Forgot Password?
                                </Link>
                            </div>
                            <div className="relative">
                                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                                <input
                                    type="password"
                                    required
                                    value={formData.password}
                                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                    className="w-full bg-background/40 border border-input rounded-xl pl-12 pr-4 py-3 text-foreground focus:border-primary/50 focus:outline-none focus:ring-2 focus:ring-primary/20 transition-standard"
                                />
                            </div>
                        </div>

                        {/* Submit Button */}
                        <button
                            type="submit"
                            disabled={loading}
                            className="relative z-30 cursor-pointer brand-gradient w-full rounded-xl px-6 py-3 font-bold text-white shadow-lg shadow-primary/25 transition-standard hover:-translate-y-0.5 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {loading ? "Signing in..." : "Sign In"}
                        </button>
                    </form>

                    {/* Divider */}
                    <div className="relative my-6">
                        <div className="absolute inset-0 flex items-center">
                            <div className="w-full border-t border-border" />
                        </div>
                        <div className="relative flex justify-center text-sm">
                            <span className="px-4 bg-card/50 text-muted-foreground">
                                Don&apos;t have an account?
                            </span>
                        </div>
                    </div>

                    {/* Register Link */}
                    <Link
                        href="/auth/register"
                        className="block w-full text-center bg-foreground/5 hover:bg-foreground/10 border border-border text-foreground font-semibold py-3 px-6 rounded-xl transition-all duration-200"
                    >
                        Create Account
                    </Link>
                </div>

                {/* Footer */}
                <p className="text-center text-muted-foreground text-sm mt-6">
                    By signing in, you agree to our Terms of Service and Privacy Policy
                </p>
            </div>
        </div>
    )
}
