"use client"

import React, { useState } from "react"
import Link from "next/link"
import Image from "next/image"
import {
    Bars3Icon,
    UserIcon,
    XMarkIcon,
    BoltIcon,
    TrophyIcon,
    ArrowRightStartOnRectangleIcon,
    StarIcon,
    ChatBubbleLeftRightIcon,
    GiftIcon,
    QuestionMarkCircleIcon,
    BookOpenIcon,
    ShieldExclamationIcon,
    WalletIcon,
    Cog6ToothIcon,
    MoonIcon,
    SunIcon,
} from "@heroicons/react/24/solid"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { useSession, signOut } from "next-auth/react"
import { getUserWalletBalance } from "@/lib/wallet-actions"
import { ThemeToggle } from "@/components/ui/ThemeToggle"
import { useTheme } from "@/components/providers/ThemeProvider"
import { haptics } from "@/lib/haptics"

export function Header() {
    const { data: session, status } = useSession()
    const [isMenuOpen, setIsMenuOpen] = useState(false)
    const [isProfileOpen, setIsProfileOpen] = useState(false)
    const [isLogoutConfirmOpen, setIsLogoutConfirmOpen] = useState(false)
    const [balance, setBalance] = useState<number | null>(null)
    const pathname = usePathname()
    const { theme, toggleTheme } = useTheme()
    const isDark = theme === "dark"

    React.useEffect(() => {
        const updateBalance = () => {
            if (status === "authenticated") {
                getUserWalletBalance().then(data => {
                    setBalance(data.balance)
                })
            }
        }

        updateBalance()

        // Listen for wallet updates across tabs or after placing bets / deposits
        window.addEventListener("wallet-updated", updateBalance)
        window.addEventListener("focus", updateBalance)

        return () => {
            window.removeEventListener("wallet-updated", updateBalance)
            window.removeEventListener("focus", updateBalance)
        }
    }, [status, pathname])

    const handleLogout = () => {
        setIsLogoutConfirmOpen(true)
        setIsProfileOpen(false)
        setIsMenuOpen(false)
    }

    const confirmLogout = () => {
        signOut()
        setIsLogoutConfirmOpen(false)
    }

    const navLinks: Array<{ href: string; label: string; icon: any }> = [
        { href: "/", label: "Sportsbook", icon: StarIcon },
        { href: "/account/bets", label: "My Bets", icon: TrophyIcon },
        { href: "/account/wallet", label: "Wallet", icon: BoltIcon },
        { href: "/chat", label: "Banter", icon: ChatBubbleLeftRightIcon },
        { href: "/awards", label: "Rewards", icon: GiftIcon },
    ]

    const isLoggedIn = status === "authenticated"

    return (
        <>
            <header className="sticky top-0 z-50 w-full border-b border-border/60 bg-background/85 backdrop-blur-xl">
                <div className="mx-auto flex h-14 w-full max-w-[1400px] items-center gap-2 px-3 sm:px-4 md:h-16 md:gap-4 md:px-6">
                    <button
                        onClick={() => setIsMenuOpen(true)}
                        aria-label="Open menu"
                        className="-ml-1 grid h-9 w-9 shrink-0 place-items-center rounded-xl text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground md:hidden"
                    >
                        <Bars3Icon className="h-5 w-5" />
                    </button>

                    <Link href="/" className="flex shrink-0 items-center gap-2">
                        <Image
                            src="/logo.svg"
                            alt="QSTAKEbet"
                            width={30}
                            height={30}
                            className="h-[26px] w-[26px] transition-transform duration-200 group-hover:scale-105 md:h-8 md:w-8"
                        />
                        <span className="font-display text-[17px] font-black leading-none tracking-tight text-foreground md:text-xl">
                            QSTAKE<span className="brand-text">bet</span>
                        </span>
                    </Link>

                    <nav className="ml-2 hidden items-center gap-1 md:flex">
                        {navLinks.map((link) => {
                            const active = link.href === "/" ? pathname === "/" : pathname?.startsWith(link.href)
                            return (
                                <Link
                                    key={link.href}
                                    href={link.href}
                                    className={cn(
                                        "rounded-lg px-3 py-2 text-[13px] font-bold transition-colors",
                                        active
                                            ? "bg-muted/70 text-foreground"
                                            : "text-muted-foreground hover:bg-muted/40 hover:text-foreground"
                                    )}
                                >
                                    {link.label}
                                </Link>
                            )
                        })}
                    </nav>

                    <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
                        <ThemeToggle className="hidden md:inline-flex" />
                        {isLoggedIn ? (
                            <>
                                <Link
                                    href="/account/wallet"
                                    className="flex h-9 items-center gap-1.5 rounded-xl border border-border/60 bg-muted/40 px-2.5 transition-colors hover:border-primary/40"
                                >
                                    <span className="text-[9px] font-black uppercase tracking-wider text-primary">GHS</span>
                                    <span className="tabular text-[12px] font-black text-foreground md:text-sm">
                                        {balance !== null ? balance.toFixed(2) : "0.00"}
                                    </span>
                                </Link>

                                <Link
                                    href="/account/deposit"
                                    onClick={() => haptics.light()}
                                    className="brand-gradient flex h-9 items-center gap-1 rounded-xl px-2.5 text-[11px] font-black text-white shadow-lg shadow-primary/25 transition-standard hover:brightness-110 md:px-4"
                                >
                                    <BoltIcon className="h-3.5 w-3.5" />
                                    <span className="hidden xs:inline">DEPOSIT</span>
                                </Link>

                                <div className="relative hidden md:block">
                                    <button
                                        onClick={() => setIsProfileOpen(!isProfileOpen)}
                                        aria-label="Account menu"
                                        aria-expanded={isProfileOpen}
                                        className={cn(
                                            "grid h-9 w-9 place-items-center rounded-xl border transition-all",
                                            isProfileOpen
                                                ? "border-primary/50 bg-primary/10 text-primary"
                                                : "border-border/60 bg-muted/40 text-muted-foreground hover:text-foreground"
                                        )}
                                    >
                                        <UserIcon className="h-4 w-4" />
                                    </button>

                                    {isProfileOpen && (
                                        <>
                                            <div className="fixed inset-0 z-40" onClick={() => setIsProfileOpen(false)} />
                                            <div className="absolute right-0 z-50 mt-2 w-72 animate-in fade-in zoom-in-95 overflow-hidden rounded-2xl border border-border/70 bg-popover shadow-2xl duration-150">
                                                <div className="border-b border-border/60 bg-muted/30 px-4 py-3">
                                                    <p className="mb-0.5 text-[9px] font-black uppercase tracking-[0.18em] text-muted-foreground">Signed in as</p>
                                                    <p className="truncate text-xs font-black text-foreground">{session?.user?.email || session?.user?.name || "Member"}</p>
                                                </div>

                                                <div className="border-b border-border/60 bg-primary/[0.06] px-4 py-4">
                                                    <p className="mb-1 text-[9px] font-black uppercase tracking-[0.18em] text-muted-foreground">Available balance</p>
                                                    <p className="tabular text-2xl font-black tracking-tight text-foreground">GHS {balance !== null ? balance.toFixed(2) : "0.00"}</p>
                                                    <div className="mt-3 flex gap-2">
                                                        <Link
                                                            href="/account/deposit"
                                                            onClick={() => setIsProfileOpen(false)}
                                                            className="brand-gradient flex flex-1 items-center justify-center gap-1.5 rounded-xl py-2.5 text-[9px] font-black uppercase tracking-widest text-white shadow-lg shadow-primary/20"
                                                        >
                                                            <BoltIcon className="h-3 w-3" /> Deposit
                                                        </Link>
                                                        <Link
                                                            href="/account/withdraw"
                                                            onClick={() => setIsProfileOpen(false)}
                                                            className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-border/70 bg-muted/50 py-2.5 text-[9px] font-black uppercase tracking-widest text-foreground transition-colors hover:bg-muted"
                                                        >
                                                            Withdraw
                                                        </Link>
                                                    </div>
                                                </div>

                                                <div className="space-y-0.5 p-2">
                                                    {session?.user?.role === "admin" && (
                                                        <Link
                                                            href="/admin"
                                                            onClick={() => setIsProfileOpen(false)}
                                                            className="flex items-center gap-3 rounded-xl border border-primary/20 bg-primary/10 px-3 py-2 text-xs font-black text-primary transition-colors hover:bg-primary/15"
                                                        >
                                                            <ShieldExclamationIcon className="h-4 w-4" /> Admin Dashboard
                                                        </Link>
                                                    )}
                                                    {[
                                                        { href: "/account/profile", label: "My Profile", icon: UserIcon },
                                                        { href: "/account/bets", label: "My Bets", icon: TrophyIcon },
                                                        { href: "/account/wallet", label: "Wallet & History", icon: WalletIcon },
                                                        { href: "/account/settings", label: "Settings", icon: Cog6ToothIcon },
                                                    ].map(item => (
                                                        <Link
                                                            key={item.href}
                                                            href={item.href}
                                                            onClick={() => setIsProfileOpen(false)}
                                                            className="flex items-center gap-3 rounded-xl px-3 py-2 text-xs font-bold text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground"
                                                        >
                                                            <item.icon className="h-4 w-4" /> {item.label}
                                                        </Link>
                                                    ))}

                                                    <div className="mx-2 my-2 h-px bg-border/60" />

                                                    <Link
                                                        href="/help"
                                                        onClick={() => setIsProfileOpen(false)}
                                                        className="flex items-center gap-3 rounded-xl px-3 py-2 text-xs font-bold text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground"
                                                    >
                                                        <QuestionMarkCircleIcon className="h-4 w-4" /> Help Center
                                                    </Link>
                                                    <Link
                                                        href="/how-to-play"
                                                        onClick={() => setIsProfileOpen(false)}
                                                        className="flex items-center gap-3 rounded-xl px-3 py-2 text-xs font-bold text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground"
                                                    >
                                                        <BookOpenIcon className="h-4 w-4" /> How to Play
                                                    </Link>
                                                    <a
                                                        href="https://wa.me/233276019798"
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        onClick={() => setIsProfileOpen(false)}
                                                        className="flex items-center gap-3 rounded-xl px-3 py-2 text-xs font-black text-emerald-500 transition-colors hover:bg-emerald-500/10"
                                                    >
                                                        <ChatBubbleLeftRightIcon className="h-4 w-4" /> Support (WhatsApp)
                                                    </a>

                                                    <div className="mx-2 my-2 h-px bg-border/60" />

                                                    <button
                                                        onClick={handleLogout}
                                                        className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-xs font-black text-red-500 transition-colors hover:bg-red-500/10"
                                                    >
                                                        <ArrowRightStartOnRectangleIcon className="h-4 w-4" /> SECURE LOGOUT
                                                    </button>
                                                </div>
                                            </div>
                                        </>
                                    )}
                                </div>

                                <Link
                                    href="/account/profile"
                                    aria-label="My account"
                                    className="grid h-9 w-9 place-items-center rounded-xl border border-border/60 bg-muted/40 text-muted-foreground md:hidden"
                                >
                                    <UserIcon className="h-4 w-4" />
                                </Link>
                            </>
                        ) : (
                            <div className="flex items-center gap-1.5">
                                <Link
                                    href="/auth/login"
                                    className="rounded-xl px-2.5 py-2 text-[11px] font-black text-muted-foreground transition-colors hover:text-foreground md:px-3 md:text-sm"
                                >
                                    LOG IN
                                </Link>
                                <Link
                                    href="/auth/register"
                                    className="brand-gradient flex h-9 items-center rounded-xl px-3.5 text-[11px] font-black tracking-tight text-white shadow-lg shadow-primary/25 transition-standard hover:brightness-110 md:px-4 md:text-xs"
                                >
                                    JOIN
                                </Link>
                            </div>
                        )}
                    </div>
                </div>
            </header>

            {/* Mobile navigation drawer */}
            {isMenuOpen && (
                <div className="fixed inset-0 z-[100] md:hidden">
                    <div
                        className="absolute inset-0 bg-slate-950/70 backdrop-blur-sm animate-in fade-in duration-200"
                        onClick={() => setIsMenuOpen(false)}
                    />
                    <div className="safe-b absolute inset-y-0 left-0 flex w-[84%] max-w-[320px] flex-col border-r border-border/60 bg-popover shadow-2xl animate-in slide-in-from-left duration-300">
                        <div className="flex items-center justify-between border-b border-border/60 px-4 py-3.5">
                            <Link href="/" onClick={() => setIsMenuOpen(false)} className="flex items-center gap-2">
                                <Image src="/logo.svg" alt="QSTAKEbet" width={26} height={26} />
                                <span className="font-display text-base font-black tracking-tight text-foreground">
                                    QSTAKE<span className="brand-text">bet</span>
                                </span>
                            </Link>
                            <button
                                onClick={() => setIsMenuOpen(false)}
                                aria-label="Close menu"
                                className="grid h-8 w-8 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground"
                            >
                                <XMarkIcon className="h-5 w-5" />
                            </button>
                        </div>

                        <div className="flex-1 overflow-y-auto px-3 py-4">
                            <p className="mb-2 px-2 text-[9px] font-black uppercase tracking-[0.2em] text-muted-foreground/70">Sportsbook</p>
                            <div className="space-y-1">
                                {navLinks.map((link) => {
                                    const Icon = link.icon
                                    const active = link.href === "/" ? pathname === "/" : pathname?.startsWith(link.href)
                                    return (
                                        <Link
                                            key={link.href}
                                            href={link.href}
                                            onClick={() => setIsMenuOpen(false)}
                                            className={cn(
                                                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold transition-colors",
                                                active
                                                    ? "bg-primary/10 text-primary"
                                                    : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                                            )}
                                        >
                                            <Icon className="h-4 w-4" />
                                            {link.label}
                                        </Link>
                                    )
                                })}
                            </div>

                            {isLoggedIn && (
                                <>
                                    <div className="mx-2 my-4 h-px bg-border/60" />
                                    <p className="mb-2 px-2 text-[9px] font-black uppercase tracking-[0.2em] text-muted-foreground/70">Account</p>
                                    <div className="space-y-1">
                                        {[
                                            { href: "/account/profile", label: "My Profile", icon: UserIcon },
                                            { href: "/account/bets", label: "My Bets", icon: TrophyIcon },
                                            { href: "/account/wallet", label: "Wallet", icon: WalletIcon },
                                            { href: "/account/settings", label: "Settings", icon: Cog6ToothIcon },
                                        ].map(item => (
                                            <Link
                                                key={item.href}
                                                href={item.href}
                                                onClick={() => setIsMenuOpen(false)}
                                                className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground"
                                            >
                                                <item.icon className="h-4 w-4" />
                                                {item.label}
                                            </Link>
                                        ))}
                                        {session?.user?.role === "admin" && (
                                            <Link
                                                href="/admin"
                                                onClick={() => setIsMenuOpen(false)}
                                                className="flex items-center gap-3 rounded-xl border border-primary/20 bg-primary/10 px-3 py-2.5 text-sm font-black text-primary"
                                            >
                                                <ShieldExclamationIcon className="h-4 w-4" /> Admin Dashboard
                                            </Link>
                                        )}
                                    </div>
                                </>
                            )}

                            <div className="mx-2 my-4 h-px bg-border/60" />
                            <div className="space-y-1">
                                <button
                                    onClick={toggleTheme}
                                    className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground"
                                >
                                    {isDark ? <SunIcon className="h-4 w-4" /> : <MoonIcon className="h-4 w-4" />}
                                    {isDark ? "Light mode" : "Dark mode"}
                                </button>
                                <Link
                                    href="/how-to-play"
                                    onClick={() => setIsMenuOpen(false)}
                                    className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground"
                                >
                                    <BookOpenIcon className="h-4 w-4" /> How to Play
                                </Link>
                                <a
                                    href="https://wa.me/233276019798"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-black text-emerald-500 transition-colors hover:bg-emerald-500/10"
                                >
                                    <ChatBubbleLeftRightIcon className="h-4 w-4" /> Support (WhatsApp)
                                </a>
                            </div>
                        </div>

                        {isLoggedIn ? (
                            <div className="border-t border-border/60 p-3">
                                <button
                                    onClick={handleLogout}
                                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-500/25 bg-red-500/10 py-3 text-xs font-black uppercase tracking-wider text-red-500 transition-colors hover:bg-red-500/15"
                                >
                                    <ArrowRightStartOnRectangleIcon className="h-4 w-4" /> Log out
                                </button>
                            </div>
                        ) : (
                            <div className="space-y-2 border-t border-border/60 p-3">
                                <Link
                                    href="/auth/register"
                                    onClick={() => setIsMenuOpen(false)}
                                    className="brand-gradient block w-full rounded-xl py-3 text-center text-xs font-black uppercase tracking-wider text-white shadow-lg shadow-primary/25"
                                >
                                    Create account
                                </Link>
                                <Link
                                    href="/auth/login"
                                    onClick={() => setIsMenuOpen(false)}
                                    className="block w-full rounded-xl border border-border/70 py-3 text-center text-xs font-black uppercase tracking-wider text-foreground"
                                >
                                    Log in
                                </Link>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Logout confirmation */}
            {isLogoutConfirmOpen && (
                <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
                    <div
                        className="absolute inset-0 bg-slate-950/70 backdrop-blur-md animate-in fade-in duration-200"
                        onClick={() => setIsLogoutConfirmOpen(false)}
                    />
                    <div className="relative w-full max-w-sm animate-in zoom-in-95 rounded-3xl border border-border/70 bg-popover p-6 shadow-2xl duration-200">
                        <div className="flex flex-col items-center gap-5 text-center">
                            <div className="grid h-12 w-12 place-items-center rounded-2xl bg-red-500/10">
                                <ArrowRightStartOnRectangleIcon className="h-6 w-6 text-red-500" />
                            </div>
                            <div className="space-y-1.5">
                                <h3 className="text-xl font-black tracking-tight text-foreground">Confirm logout</h3>
                                <p className="text-sm font-medium text-muted-foreground">You will need to sign in again to place bets.</p>
                            </div>
                            <div className="flex w-full flex-col gap-2">
                                <button
                                    onClick={confirmLogout}
                                    className="w-full rounded-xl bg-red-600 py-3.5 text-sm font-black text-white transition-standard hover:bg-red-500"
                                >
                                    YES, LOG OUT
                                </button>
                                <button
                                    onClick={() => setIsLogoutConfirmOpen(false)}
                                    className="w-full rounded-xl border border-border/70 bg-muted/40 py-3.5 text-sm font-bold text-foreground transition-colors hover:bg-muted"
                                >
                                    Cancel
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </>
    )
}
