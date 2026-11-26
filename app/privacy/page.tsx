"use client"

import React from "react"
import { ShieldCheckIcon as Shield, EyeIcon as Eye, LockClosedIcon as Lock, DocumentTextIcon as FileText, CheckBadgeIcon as UserCheck, CircleStackIcon as Cookie, ArrowLeftIcon as ArrowLeft } from "@heroicons/react/24/solid";
import Link from "next/link"

export default function PrivacyPolicy() {
    return (
        <div className="min-h-screen bg-background text-foreground/80 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-4xl mx-auto">
                {/* Header Section */}
                <div className="text-center mb-16">
                    <div className="inline-flex items-center justify-center p-3 bg-emerald-500/10 rounded-2xl mb-6">
                        <Lock className="h-10 w-10 text-emerald-500" />
                    </div>
                    <h1 className="text-4xl md:text-5xl font-black text-foreground uppercase tracking-tighter mb-4">
                        Privacy <span className="text-emerald-500">Policy</span>
                    </h1>
                    <p className="text-muted-foreground text-sm font-bold uppercase tracking-[0.2em]">
                        Last Updated: August 23, 2026
                    </p>
                </div>

                {/* Main Content Card */}
                <div className="bg-card/40 border border-border/50 rounded-[2rem] p-8 md:p-12 shadow-2xl backdrop-blur-xl">
                    <p className="text-lg text-muted-foreground mb-10 leading-relaxed italic">
                        This Privacy Policy explains how QSTAKEbet collects, uses, and protects personal data in compliance with the <strong className="text-emerald-500 italic">Data Protection Act, 2012 (Act 843) of Ghana</strong>. QSTAKEbet is a sports betting and prediction platform. We prioritize your privacy and account security at all times.
                    </p>

                    <div className="space-y-12">
                        {/* 1. INFORMATION COLLECTED */}
                        <section>
                            <div className="flex items-center gap-3 mb-4">
                                <div className="p-2 bg-emerald-500/10 rounded-lg">
                                    <Eye className="h-5 w-5 text-emerald-500" />
                                </div>
                                <h2 className="text-2xl font-black text-foreground uppercase tracking-tight">1. Information Collected</h2>
                            </div>
                            <div className="space-y-4 text-muted-foreground leading-relaxed">
                                <p>We collect and process the following types of data:</p>
                                <ul className="list-disc pl-6 space-y-2">
                                    <li><strong className="text-foreground">Account data</strong>: Your name, email address, phone number, and alma mater or department, provided during registration.</li>
                                    <li><strong className="text-foreground">Activity data</strong>: Your placed bets, transaction history, wallet balances, and referral activity.</li>
                                    <li><strong className="text-foreground">Technical data</strong>: IP address, device type, and browser settings, used for security and rate limiting.</li>
                                </ul>
                                <p>We do <strong className="text-foreground">not</strong> collect any payment card or mobile money details.</p>
                            </div>
                        </section>

                        {/* 2. PURPOSE */}
                        <section>
                            <div className="flex items-center gap-3 mb-4">
                                <div className="p-2 bg-emerald-500/10 rounded-lg">
                                    <FileText className="h-5 w-5 text-emerald-500" />
                                </div>
                                <h2 className="text-2xl font-black text-foreground uppercase tracking-tight">2. Purpose of Data Collection</h2>
                            </div>
                            <div className="space-y-4 text-muted-foreground leading-relaxed">
                                <p>Your data is used strictly to:</p>
                                <ul className="list-disc pl-6 space-y-2">
                                    <li>Create and manage your account and authenticate you.</li>
                                    <li>Operate the platform: manage accounts, settle bets, process wallet transactions, and maintain user records.</li>
                                    <li>Send essential service messages, for example, a one-time SMS welcoming you after sign-up.</li>
                                    <li>Prevent fraud, abuse, and unauthorized access.</li>
                                    <li>Meet legal obligations required by Ghanaian law.</li>
                                </ul>
                            </div>
                        </section>

                        {/* 3. DATA SECURITY */}
                        <section>
                            <div className="flex items-center gap-3 mb-4">
                                <div className="p-2 bg-emerald-500/10 rounded-lg">
                                    <Shield className="h-5 w-5 text-emerald-500" />
                                </div>
                                <h2 className="text-2xl font-black text-foreground uppercase tracking-tight">3. Data Security</h2>
                            </div>
                            <div className="space-y-4 text-muted-foreground leading-relaxed">
                                <p>3.1 Passwords are stored only as cryptographic hashes. We implement robust technical and organizational measures (including encryption in transit) to protect your personal data against unauthorized access, alteration, or disclosure.</p>
                                <p>3.2 Access to user data is restricted to authorized personnel only, strictly on a need-to-know basis.</p>
                            </div>
                        </section>

                        {/* 4. DATA SHARING */}
                        <section>
                            <h2 className="text-2xl font-black text-foreground uppercase tracking-tight mb-4">4. Data Sharing</h2>
                            <div className="space-y-4 text-muted-foreground leading-relaxed">
                                <p>4.1 QSTAKEbet <strong className="text-foreground">does not sell or rent</strong> your personal data to third parties.</p>
                                <p>4.2 We share limited data with service providers who help us operate the Platform: our SMS gateway (to deliver your welcome message), our hosting provider, and our database provider. These providers process data only on our instructions.</p>
                                <p>4.3 Data may also be shared with authorities where expressly required by Ghanaian law.</p>
                            </div>
                        </section>

                        {/* 5. COOKIES */}
                        <section>
                            <div className="flex items-center gap-3 mb-4">
                                <div className="p-2 bg-emerald-500/10 rounded-lg">
                                    <Cookie className="h-5 w-5 text-emerald-500" />
                                </div>
                                <h2 className="text-2xl font-black text-foreground uppercase tracking-tight">5. Cookies</h2>
                            </div>
                            <div className="space-y-4 text-muted-foreground leading-relaxed">
                                <p>5.1 We use cookies solely to maintain your login session and keep you signed in.</p>
                                <p>5.2 Disabling cookies in your browser may significantly affect the platform&apos;s functionality.</p>
                            </div>
                        </section>

                        {/* 6. USER RIGHTS */}
                        <section>
                            <div className="flex items-center gap-3 mb-4">
                                <div className="p-2 bg-emerald-500/10 rounded-lg">
                                    <UserCheck className="h-5 w-5 text-emerald-500" />
                                </div>
                                <h2 className="text-2xl font-black text-foreground uppercase tracking-tight">6. User Rights</h2>
                            </div>
                            <div className="space-y-4 text-muted-foreground leading-relaxed">
                                <p>Under the Data Protection Act (2012), you have the right to:</p>
                                <ul className="list-disc pl-6 space-y-2">
                                    <li>Access the personal data we hold about you.</li>
                                    <li>Request correction of any inaccuracies in your record.</li>
                                    <li>Request deletion of your data, subject to minimal retention for security and audit purposes.</li>
                                </ul>
                            </div>
                        </section>

                        {/* 7. RETENTION */}
                        <section>
                            <h2 className="text-2xl font-black text-foreground uppercase tracking-tight mb-4">7. Data Retention</h2>
                            <p className="text-muted-foreground leading-relaxed">
                                Account and gameplay data are retained for as long as your account is active. If you request deletion, we remove your data except for the minimum records necessary for security, fraud prevention, or legal compliance.
                            </p>
                        </section>
                    </div>

                    {/* Footer Nav */}
                    <div className="mt-16 flex flex-col sm:flex-row items-center justify-between gap-6 border-t border-border/50 pt-8">
                        <Link href="/terms" className="flex items-center gap-2 text-emerald-500 hover:text-foreground font-bold transition-all uppercase tracking-widest text-xs">
                            <ArrowLeft className="h-3 w-3" /> Read Terms & Conditions
                        </Link>
                        <Link href="/" className="px-8 py-3 bg-accent/5 hover:bg-accent/10 border border-border rounded-xl text-foreground font-bold transition-all text-xs uppercase tracking-widest">
                            Back to Home
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    )
}
