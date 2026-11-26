import { BookOpenIcon as BookOpen, TrophyIcon as Trophy, BoltIcon as Zap, ViewfinderCircleIcon as Target, CheckCircleIcon as CheckCircle, UsersIcon as Users, ArrowTrendingUpIcon as TrendingUp, TicketIcon as Ticket } from "@heroicons/react/24/solid";

export default function HowToPlayPage() {
    return (
        <div className="min-h-screen bg-gradient-to-b from-background via-card to-background py-12 px-4">
            <div className="max-w-4xl mx-auto">
                {/* Header */}
                <div className="text-center mb-12">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/20 mb-4">
                        <BookOpen className="h-8 w-8 text-primary" />
                    </div>
                    <h1 className="text-4xl font-black text-foreground uppercase tracking-tight mb-3">How to Bet</h1>
                    <p className="text-muted-foreground text-lg font-medium">Your complete guide to betting on QSTAKEbet sports and campus tournaments</p>
                </div>

                {/* Steps */}
                <div className="space-y-8">
                    {/* Step 1 */}
                    <div className="bg-card/50 border border-border rounded-2xl p-6 hover:border-primary/30 transition-all">
                        <div className="flex items-start gap-4">
                            <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                                <span className="text-primary font-black text-lg">1</span>
                            </div>
                            <div className="flex-1">
                                <h3 className="text-xl font-black text-foreground uppercase mb-2">Create & Fund Your Account</h3>
                                <p className="text-muted-foreground mb-3">Register in seconds with your phone or email. Deposit funds into your GHS wallet via MoMo or card to instantly unlock betting balances and welcome bonuses.</p>
                                <div className="flex items-center gap-2 text-sm text-emerald-400">
                                    <CheckCircle className="h-4 w-4" />
                                    <span className="font-bold">Instant Mobile Money Deposits</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Step 2 */}
                    <div className="bg-card/50 border border-border rounded-2xl p-6 hover:border-primary/30 transition-all">
                        <div className="flex items-start gap-4">
                            <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                                <span className="text-primary font-black text-lg">2</span>
                            </div>
                            <div className="flex-1">
                                <h3 className="text-xl font-black text-foreground uppercase mb-2">Select Your Matches & Markets</h3>
                                <p className="text-muted-foreground mb-3">Browse live and upcoming fixtures from UDL campus leagues and major competitions. Tap on any odds to add selections to your bet slip.</p>
                                <div className="bg-background/50 border border-border/50 rounded-xl p-4 mt-3">
                                    <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-2">Popular Markets:</p>
                                    <ul className="space-y-2 text-sm text-foreground/80">
                                        <li className="flex items-start gap-2">
                                            <Target className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                                            <span><strong className="text-foreground">1X2 (Match Winner):</strong> Predict Home win (1), Draw (X), or Away win (2).</span>
                                        </li>
                                        <li className="flex items-start gap-2">
                                            <Target className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                                            <span><strong className="text-foreground">Over / Under Goals:</strong> Predict total goals scored (e.g. Over 2.5 means 3+ goals).</span>
                                        </li>
                                        <li className="flex items-start gap-2">
                                            <Target className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                                            <span><strong className="text-foreground">Both Teams to Score (BTTS):</strong> Bet on whether both teams find the net.</span>
                                        </li>
                                        <li className="flex items-start gap-2">
                                            <Target className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                                            <span><strong className="text-foreground">Double Chance & Handicap:</strong> Lower risk with 1X/X2 or back teams with goal advantages.</span>
                                        </li>
                                    </ul>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Step 3 */}
                    <div className="bg-card/50 border border-border rounded-2xl p-6 hover:border-primary/30 transition-all">
                        <div className="flex items-start gap-4">
                            <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                                <span className="text-primary font-black text-lg">3</span>
                            </div>
                            <div className="flex-1">
                                <h3 className="text-xl font-black text-foreground uppercase mb-2">Boost Payouts with Multi-Bets</h3>
                                <p className="text-muted-foreground mb-3">Combine multiple match selections on one slip for boosted payouts. The more events you add (3+ selections), the higher your multi-bet bonus percentage automatically climbs!</p>
                                <div className="flex items-center gap-2 text-sm text-emerald-400">
                                    <TrendingUp className="h-4 w-4" />
                                    <span className="font-bold">Multi-Bet Accumulator Boosts</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Step 4 */}
                    <div className="bg-card/50 border border-border rounded-2xl p-6 hover:border-primary/30 transition-all">
                        <div className="flex items-start gap-4">
                            <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                                <span className="text-primary font-black text-lg">4</span>
                            </div>
                            <div className="flex-1">
                                <h3 className="text-xl font-black text-foreground uppercase mb-2">Instant Payouts & Booking Codes</h3>
                                <p className="text-muted-foreground mb-3">Track your open bets in real time under <strong>My Bets</strong>. When your ticket wins, payouts are immediately credited to your wallet for fast withdrawal to your mobile money number. You can also generate <strong>Booking Codes</strong> to share slips with friends!</p>
                                <div className="flex items-center gap-2 text-sm text-emerald-400">
                                    <Ticket className="h-4 w-4" />
                                    <span className="font-bold">Direct MoMo Payouts</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* CTA */}
                <div className="mt-12 text-center">
                    <p className="text-muted-foreground mb-4">Need help or have questions about a bet? Our team is active 24/7!</p>
                    <a
                        href="https://wa.me/233276019798"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white font-black px-8 py-4 rounded-xl transition-all shadow-lg shadow-emerald-500/20 text-sm uppercase tracking-wider"
                    >
                        <Zap className="h-5 w-5" />
                        Contact Support on WhatsApp
                    </a>
                </div>
            </div>
        </div>
    )
}
