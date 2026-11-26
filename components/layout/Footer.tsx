"use client"

import Link from "next/link"
import { QuestionMarkCircleIcon as HelpCircle, BookOpenIcon as BookOpen, CheckBadgeIcon as Award, ChatBubbleLeftRightIcon as MessageSquare, BoltIcon as Zap, ShieldCheckIcon as Shield, TrophyIcon as Trophy } from "@heroicons/react/24/solid";

export function Footer() {
    return (
        <footer className="bg-background border-t border-border pt-16 pb-12 px-4">
            <div className="max-w-[1400px] mx-auto">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">

                    {/* Brand Section */}
                    <div className="space-y-6">
                        <Link href="/" className="flex items-center space-x-2">
                            <span className="font-display font-black text-2xl text-primary tracking-tight">
                                QSTAKE<span className="text-foreground">bet</span>
                            </span>
                        </Link>
                        <p className="text-muted-foreground text-sm font-medium leading-relaxed max-w-xs">
                            Ghana&apos;s premier campus sports betting platform. Real-time match odds, accumulator bonuses, booking codes, and instant mobile-money payouts.
                        </p>
                    </div>

                    {/* Sportsbook Links */}
                    <div>
                        <h3 className="text-foreground font-black uppercase text-[10px] tracking-[0.25em] mb-6 opacity-50">Sportsbook</h3>
                        <ul className="space-y-4">
                            <li>
                                <Link href="/" className="text-muted-foreground hover:text-foreground text-sm font-bold transition-colors flex items-center gap-2">
                                    <Shield className="h-4 w-4 opacity-50" /> Live UDL Fixtures
                                </Link>
                            </li>
                            <li>
                                <Link href="/account/bets" className="text-muted-foreground hover:text-foreground text-sm font-bold transition-colors flex items-center gap-2">
                                    <Trophy className="h-4 w-4 opacity-50" /> My Bet Tickets
                                </Link>
                            </li>
                            <li>
                                <Link href="/account/deposit" className="text-muted-foreground hover:text-foreground text-sm font-bold transition-colors flex items-center gap-2">
                                    <Zap className="h-4 w-4 opacity-50" /> Deposit Funds
                                </Link>
                            </li>
                            <li>
                                <Link href="/account/withdraw" className="text-muted-foreground hover:text-foreground text-sm font-bold transition-colors flex items-center gap-2">
                                    <Award className="h-4 w-4 opacity-50" /> Fast Withdrawals
                                </Link>
                            </li>
                            <li>
                                <Link href="/chat" className="text-muted-foreground hover:text-foreground text-sm font-bold transition-colors flex items-center gap-2">
                                    <MessageSquare className="h-4 w-4 opacity-50" /> Banter Rooms
                                </Link>
                            </li>
                        </ul>
                    </div>

                    {/* Support */}
                    <div>
                        <h3 className="text-foreground font-black uppercase text-[10px] tracking-[0.25em] mb-6 opacity-50">Support</h3>
                        <ul className="space-y-4">
                            <li>
                                <Link href="/help" className="text-muted-foreground hover:text-foreground text-sm font-bold transition-colors flex items-center gap-2">
                                    <HelpCircle className="h-4 w-4 opacity-50" /> Help Center
                                </Link>
                            </li>
                            <li>
                                <Link href="/how-to-play" className="text-muted-foreground hover:text-foreground text-sm font-bold transition-colors flex items-center gap-2">
                                    <BookOpen className="h-4 w-4 opacity-50" /> Betting Rules & Guide
                                </Link>
                            </li>
                        </ul>
                    </div>

                    {/* Legal */}
                    <div>
                        <h3 className="text-foreground font-black uppercase text-[10px] tracking-[0.25em] mb-6 opacity-50">Legal & Privacy</h3>
                        <ul className="space-y-4">
                            <li><Link href="/terms" className="text-muted-foreground hover:text-foreground text-sm font-bold transition-colors uppercase text-[11px] tracking-wider">Terms of Service</Link></li>
                            <li><Link href="/privacy" className="text-muted-foreground hover:text-foreground text-sm font-bold transition-colors uppercase text-[11px] tracking-wider">Privacy Policy</Link></li>
                            <li><Link href="/cookies" className="text-muted-foreground hover:text-foreground text-sm font-bold transition-colors uppercase text-[11px] tracking-wider">Cookie Policy</Link></li>
                        </ul>
                    </div>
                </div>

                {/* Bottom Bar */}
                <div className="mt-12 pt-8 border-t border-border flex flex-col items-center text-center space-y-4">
                    <p className="text-muted-foreground text-[10px] font-black uppercase tracking-[0.3em] opacity-70">
                        © 2026 QSTAKEbet. All Rights Reserved.
                    </p>
                    <p className="max-w-2xl text-[9px] text-muted-foreground font-bold uppercase leading-relaxed tracking-widest opacity-60">
                        QSTAKEbet is a sports betting and prediction platform. Please bet responsibly.
                    </p>
                </div>
            </div>
        </footer>
    )
}
