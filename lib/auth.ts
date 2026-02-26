// lib/auth.ts
import NextAuth from "next-auth";
import { PrismaAdapter } from "@auth/prisma-adapter";
import GoogleProvider from "next-auth/providers/google";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { prisma } from "./prisma";
import type { NextAuthConfig } from "next-auth";

export const authConfig: NextAuthConfig = {
    adapter: PrismaAdapter(prisma),
    session: { strategy: "jwt" },
    pages: {
        signIn: "/login",
        error: "/login",
    },
    providers: [
        GoogleProvider({
            clientId: process.env.GOOGLE_CLIENT_ID!,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
            allowDangerousEmailAccountLinking: true,
        }),
        CredentialsProvider({
            name: "credentials",
            credentials: {
                email: { label: "Email", type: "email" },
                password: { label: "Password", type: "password" },
            },
            async authorize(credentials) {
                if (!credentials?.email || !credentials?.password) return null;

                const user = await prisma.user.findUnique({
                    where: { email: credentials.email as string },
                });

                if (!user || !user.password) return null;

                const isValid = await bcrypt.compare(
                    credentials.password as string,
                    user.password
                );

                if (!isValid) return null;

                if (!user.emailVerified) {
                    throw new Error("Please verify your email address first");
                }

                return {
                    id: user.id,
                    email: user.email,
                    name: user.name,
                    image: user.image,
                };
            },
        }),
    ],
    callbacks: {
        async signIn({ user, account, profile }) {
            if (account?.provider === "google" && user.email) {
                const existingUser = await prisma.user.findUnique({
                    where: { email: user.email },
                });

                if (!existingUser) {
                    const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
                    const otpExpiresAt = new Date(Date.now() + 10 * 60 * 1000);

                    await prisma.user.create({
                        data: {
                            email: user.email,
                            name: user.name,
                            image: user.image,
                            otpCode,
                            otpExpiresAt,
                        }
                    });

                    const { sendOtpEmail } = await import("./email");
                    await sendOtpEmail(user.email, otpCode);

                    return `/verify?email=${encodeURIComponent(user.email)}&provider=google`;
                } else if (!existingUser.emailVerified) {
                    const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
                    const otpExpiresAt = new Date(Date.now() + 10 * 60 * 1000);

                    await prisma.user.update({
                        where: { email: user.email },
                        data: { otpCode, otpExpiresAt },
                    });

                    const { sendOtpEmail } = await import("./email");
                    await sendOtpEmail(user.email, otpCode);

                    return `/verify?email=${encodeURIComponent(user.email)}&provider=google`;
                }
                return true;
            }
            return true;
        },
        async jwt({ token, user }) {
            if (user) {
                token.id = user.id;
                token.name = user.name;
                token.email = user.email;
            }
            return token;
        },
        async session({ session, token }) {
            if (token) {
                session.user.id = token.id as string;
                if (token.name) session.user.name = token.name as string;
                if (token.email) session.user.email = token.email as string;
            }
            return session;
        },
    },
};

export const { handlers, auth, signIn, signOut } = NextAuth(authConfig);
