"use client"

import { useSession, signOut } from "next-auth/react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { UserIcon as User, Cog6ToothIcon as Settings, ArrowRightStartOnRectangleIcon as LogOut, ChevronRightIcon as ChevronRight, QuestionMarkCircleIcon as HelpCircle, BookOpenIcon as BookOpen } from "@heroicons/react/24/solid";
import { cn } from "@/lib/utils"
import { getUserProfileSummary } from "@/lib/user-actions"
import { useEffect, useState } from "react"

export default function AccountLayout({ children }: { children: React.ReactNode }) {
    const { data: session } = useSession()
    const pathname = usePathname()
    const [lifetimePoints, setLifetimePoints] = useState<number>(0)

    useEffect(() => {
        getUserProfileSummary().then((res: any) => {
            if (res.success) setLifetimePoints(res.lifetimePoints ?? 0)
        })
    }, [pathname])

    const menuItems = [
        { href: "/account/profile", label: "My Profile", icon: User },
        { href: "/help", label: "Help Center", icon: HelpCircle },
        { href: "/how-to-play", label: "How to Play", icon: BookOpen },
        { href: "/account/settings", label: "Settings", icon: Settings },
    ]

    return (
        <div className="min-h-screen bg-background text-foreground">
            <main className="container max-w-6xl mx-auto px-4 pt-5 pb-8 lg:pt-10 lg:pb-12">
                {/* Mobile nav: the sidebar below is desktop-only, so phones need a way
                    to reach profile/settings/help. */}
                <div className="lg:hidden -mx-4 px-4 mb-6 overflow-x-auto no-scrollbar">
                    <div className="flex gap-2 min-w-max">
                        {menuItems.map((item) => {
                            const Icon = item.icon
                            const isActive = pathname === item.href
                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    className={cn(
                                        "flex items-center gap-2 px-4 py-2.5 rounded-full text-[10px] font-black uppercase tracking-widest border transition-standard",
                                        isActive
                                            ? "brand-gradient border-transparent text-white shadow-lg shadow-primary/25"
                                            : "bg-card text-muted-foreground border-border/50"
                                    )}
                                >
                                    <Icon className="h-3.5 w-3.5" />
                                    {item.label}
                                </Link>
                            )
                        })}
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    {/* Sidebar navigation - Hidden on mobile, shown on desktop */}
                    <div className="hidden lg:block lg:col-span-4 self-start sticky top-24">
                        <div className="overflow-hidden rounded-3xl border border-border/60 bg-card/60">
                            <nav className="p-3">
                                {menuItems.map((item) => {
                                    const Icon = item.icon
                                    const isActive = pathname === item.href
                                    return (
                                        <Link
                                            key={item.href}
                                            href={item.href}
                                            className={cn(
                                                "flex items-center gap-4 px-5 py-4 rounded-3xl transition-standard duration-200 group text-lg font-bold mb-1",
                                                isActive
                                                    ? "brand-gradient text-white shadow-lg shadow-primary/25"
                                                    : "text-muted-foreground hover:bg-accent hover:text-foreground"
                                            )}
                                        >
                                            <Icon className={cn("h-6 w-6", isActive ? "text-white" : "text-muted-foreground group-hover:text-foreground")} />
                                            <span>{item.label}</span>
                                            <ChevronRight className={cn("ml-auto h-5 w-5 opacity-0 group-hover:opacity-100 transition-all", isActive && "opacity-100")} />
                                        </Link>
                                    )
                                })}
                            </nav>
                        </div>
                    </div>

                    {/* Content area */}
                    <div className="lg:col-span-8">
                        {children}
                    </div>
                </div>
            </main>
        </div>
    )
}
