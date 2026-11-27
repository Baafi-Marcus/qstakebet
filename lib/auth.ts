import NextAuth from "next-auth"
import Credentials from "next-auth/providers/credentials"
import { db } from "@/lib/db"
import { users } from "@/lib/db/schema"
import { eq, or } from "drizzle-orm"
import bcrypt from "bcryptjs"
import { authConfig } from "./auth.config"

console.log("Auth Initialization - AUTH_SECRET exists:", !!process.env.AUTH_SECRET);
console.log("Auth Initialization - AUTH_URL:", process.env.AUTH_URL);

export const { handlers, signIn, signOut, auth } = NextAuth({
    ...authConfig,
    secret: process.env.AUTH_SECRET,
    trustHost: true,
    debug: true,
    providers: [
        Credentials({
            credentials: {
                phone: { label: "Phone Number", type: "tel" },
                password: { label: "Password", type: "password" }
            },
            async authorize(credentials) {
                try {
                    if (!credentials?.phone || !credentials?.password) {
                        return null
                    }

                    // Find user by phone (normalize input to standard 0XXXXXXXXX format or alternative prefixes)
                    const { formatPhoneNumber, formatToInternational } = await import("@/lib/phone-utils")
                    const rawPhone = (credentials.phone as string).replace(/\s+/g, "")
                    const cleanPhone = formatPhoneNumber(rawPhone)
                    const intlPhone = formatToInternational(rawPhone)
                    console.log("Auth Attempt - Phone:", cleanPhone);

                    const user = await db.select({
                        id: users.id,
                        email: users.email,
                        name: users.name,
                        phone: users.phone,
                        passwordHash: users.passwordHash,
                        status: users.status,
                        role: users.role
                    }).from(users).where(or(
                        eq(users.phone, cleanPhone),
                        eq(users.phone, rawPhone),
                        eq(users.phone, intlPhone)
                    )).limit(1)

                    if (!user || user.length === 0) {
                        console.error("Auth Failure - User not found:", cleanPhone);
                        return null
                    }

                    // Verify password
                    const isValid = await bcrypt.compare(credentials.password as string, user[0].passwordHash)

                    if (!isValid) {
                        console.error("Auth Failure - Invalid password for:", cleanPhone);
                        return null
                    }

                    // Check if user is active
                    if (user[0].status !== "active") {
                        console.error("Auth Failure - User not active:", cleanPhone);
                        return null
                    }

                    console.log("Auth Success - User authenticated:", cleanPhone);
                    // Return user object
                    return {
                        id: user[0].id,
                        email: user[0].email,
                        name: user[0].name,
                        phone: user[0].phone,
                        role: user[0].role
                    }
                } catch (error) {
                    console.error("CRITICAL AUTH ERROR:", error);
                    throw error;
                }
            }
        })
    ],
})
