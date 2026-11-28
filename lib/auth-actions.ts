"use server"

import { db } from "@/lib/db"
import { users, wallets } from "@/lib/db/schema"
import { eq, or, sql } from "drizzle-orm"
import bcrypt from "bcryptjs"
import { signIn } from "@/lib/auth"
import { rateLimit } from "@/lib/rate-limit"
import { RegisterUserSchema, RegisterAdminSchema } from "@/lib/validators"
import { formatPhoneNumber, formatToInternational } from "@/lib/phone-utils"

const WELCOME_SMS = "Welcome to QSTAKEbet! Your account is active. Explore matches, build your betslip, and win big!"

export async function registerUser(data: {
    email: string
    password: string
    name: string
    username?: string
    phone: string
    referredBy?: string
    almaMater?: string
}) {
    // Rate limit: 10 registrations per hour per IP
    const limiter = await rateLimit("register-user", 10, 3600000);
    if (!limiter.success) {
        return { success: false, error: limiter.error };
    }

    // Zod Validation
    const validation = RegisterUserSchema.safeParse(data);
    if (!validation.success) {
        return { success: false, error: validation.error.issues[0].message };
    }

    const validatedData = validation.data;

    try {
        const { formatPhoneNumber, formatToInternational } = await import("@/lib/phone-utils");
        // Canonical format is always 0XXXXXXXXX (10 digits)
        const cleanPhone = formatPhoneNumber(data.phone);
        const intlPhone = formatToInternational(data.phone);
        const rawPhone = data.phone.replace(/\s+/g, "");
        const cleanEmail = data.email.trim().toLowerCase();

        // Check if user already exists (email or any representation of phone)
        const existingUser = await db.select({ id: users.id, email: users.email, phone: users.phone }).from(users)
            .where(or(
                eq(users.email, cleanEmail),
                eq(users.phone, cleanPhone),
                eq(users.phone, intlPhone),
                eq(users.phone, rawPhone)
            ))
            .limit(1)

        if (existingUser.length > 0) {
            const isPhoneMatch = [cleanPhone, intlPhone, rawPhone].includes(existingUser[0].phone);
            if (isPhoneMatch) {
                return { success: false, error: "This MoMo phone number is already registered. You cannot register twice with the same number." }
            }
            return { success: false, error: "Email or Phone already registered. Please sign in." }
        }

        // Check username availability (case-insensitive)
        if (data.username) {
            const taken = await db.select({ id: users.id }).from(users)
                .where(sql`lower(${users.username}) = ${data.username.toLowerCase()}`)
                .limit(1)
            if (taken.length > 0) {
                return { success: false, error: "That username is already taken" }
            }
        }

        // Hash password
        const passwordHash = await bcrypt.hash(data.password, 10)

        // Generate unique user ID and referral code
        const userId = `usr-${Math.random().toString(36).substr(2, 9)}`
        const displayName = data.name.trim();
        const referralPrefix = (displayName.length >= 3 ? displayName.substring(0, 3) : "QST").toUpperCase();
        const referralCode = `${referralPrefix}${Math.random().toString(36).substr(2, 6).toUpperCase()}`

        // Create user (NO OTP - immediate active verified account)
        const newUser = await db.insert(users).values({
            id: userId,
            email: cleanEmail,
            passwordHash,
            name: displayName,
            username: data.username || null,
            phone: cleanPhone,
            phoneVerified: new Date(),
            referralCode,
            referredBy: data.referredBy || null,
            almaMater: data.almaMater || null,
            role: cleanPhone === process.env.ADMIN_PHONE ? "admin" : "user",
            status: "active"
        }).returning()

        if (!newUser || newUser.length === 0) {
            return { success: false, error: "Failed to create user" }
        }

        // Initialize user wallet immediately upon creation
        try {
            await db.insert(wallets).values({
                id: `wlt-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
                userId: newUser[0].id,
                balance: 0,
                bonusBalance: 0,
                lockedBalance: 0,
                turnoverWagered: 0,
                currency: "GHS",
            })
        } catch (e) {
            console.error("Wallet init error on registration:", e)
        }

        // Auto sign in with canonical phone
        await signIn("credentials", {
            phone: cleanPhone,
            password: data.password,
            redirect: false
        })

        // Fire-and-forget welcome SMS (must never block or fail registration)
        try {
            const { vynfy } = await import("@/lib/vynfy-client")
            const { formatToInternational } = await import("@/lib/phone-utils")
            vynfy.sendSMS([formatToInternational(validatedData.phone)], WELCOME_SMS)
                .catch((e) => console.error("Welcome SMS failed:", e))
        } catch (e) {
            console.error("Welcome SMS init failed:", e)
        }

        return { success: true, user: newUser[0] }
    } catch (error) {
        console.error("Registration error:", error)
        return { success: false, error: "Registration failed" }
    }
}

export async function registerAdmin(data: {
    email: string
    password: string
    name: string
    phone: string
    adminToken: string
}) {
    // Rate limit: 2 admin registration attempts per hour per IP
    const limiter = await rateLimit("register-admin", 2, 3600000);
    if (!limiter.success) {
        return { success: false, error: limiter.error };
    }

    // Zod Validation
    const validation = RegisterAdminSchema.safeParse(data);
    if (!validation.success) {
        return { success: false, error: validation.error.issues[0].message };
    }

    // Verify the admin registration token
    if (!process.env.ADMIN_REGISTRATION_TOKEN || data.adminToken !== process.env.ADMIN_REGISTRATION_TOKEN) {
        return { success: false, error: "Invalid registration token" }
    }

    try {
        const existingUser = await db.select().from(users)
            .where(or(eq(users.email, data.email), eq(users.phone, data.phone)))
            .limit(1)

        if (existingUser.length > 0) {
            return { success: false, error: "Email or Phone already registered" }
        }

        const cleanPhone = formatPhoneNumber(data.phone)
        const passwordHash = await bcrypt.hash(data.password, 10)
        const userId = `adm-${Math.random().toString(36).substr(2, 9)}`
        const referralCode = `ADM-${data.name.substring(0, 3).toUpperCase()}${Math.random().toString(36).substr(2, 4).toUpperCase()}`

        const newUser = await db.insert(users).values({
            id: userId,
            email: data.email,
            passwordHash,
            name: data.name,
            phone: cleanPhone,
            referralCode,
            role: "admin",
            status: "active"
        }).returning()

        if (!newUser || newUser.length === 0) {
            return { success: false, error: "Failed to create admin" }
        }

        // Initialize admin wallet
        try {
            await db.insert(wallets).values({
                id: `wlt-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
                userId: newUser[0].id,
                balance: 0,
                bonusBalance: 0,
                lockedBalance: 0,
                turnoverWagered: 0,
                currency: "GHS",
            })
        } catch (e) {
            console.error("Admin wallet init error on registration:", e)
        }

        // Auto sign in with canonical phone
        await signIn("credentials", {
            phone: cleanPhone,
            password: data.password,
            redirect: false
        })

        return { success: true, user: newUser[0] }
    } catch (error) {
        console.error("Admin Registration error:", error)
        return { success: false, error: "Registration failed" }
    }
}

export async function getUserByEmail(email: string) {
    const user = await db.select().from(users).where(eq(users.email, email)).limit(1)
    return user.length > 0 ? user[0] : null
}

export async function resetPassword(data: {
    phone: string
    password: string
}) {
    // Rate limit password resets: 5 per hour per IP
    const limiter = await rateLimit("reset-password", 5, 3600000);
    if (!limiter.success) {
        return { success: false, error: limiter.error };
    }

    try {
        const { formatPhoneNumber, formatToInternational, isValidGhanaPhone } = await import("@/lib/phone-utils")
        const rawPhone = (data.phone || "").replace(/\s+/g, "")
        const cleanPhone = formatPhoneNumber(rawPhone)
        const intlPhone = formatToInternational(rawPhone)

        if (!isValidGhanaPhone(cleanPhone)) {
            return { success: false, error: "Please enter a valid Ghanaian Mobile Money phone number" }
        }

        if (!data.password || data.password.length < 6) {
            return { success: false, error: "Password must be at least 6 characters" }
        }

        // 1. Check if user exists across all standard phone representations
        const user = await db.query.users.findFirst({
            where: or(
                eq(users.phone, cleanPhone),
                eq(users.phone, rawPhone),
                eq(users.phone, intlPhone)
            )
        })

        if (!user) {
            return { success: false, error: "No account found with this phone number. Please check the number or register." }
        }

        // 2. Hash new password
        const passwordHash = await bcrypt.hash(data.password, 10)

        // 3. Update user password and ensure phone is in canonical format
        await db.update(users)
            .set({ 
                passwordHash,
                phone: cleanPhone,
                updatedAt: new Date()
            })
            .where(eq(users.id, user.id))

        // 4. Success
        return { success: true, message: "Password reset successfully. You can now log in." }

    } catch (error) {
        console.error("Password reset error:", error)
        return { success: false, error: "Failed to reset password. Please try again." }
    }
}
