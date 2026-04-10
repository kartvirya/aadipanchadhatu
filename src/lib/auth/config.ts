import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import { prisma } from "@/lib/db/client";
import bcrypt from "bcryptjs";
import { normalizeEmail } from "@/lib/auth/email";

const googleId = process.env.GOOGLE_CLIENT_ID?.trim();
const googleSecret = process.env.GOOGLE_CLIENT_SECRET?.trim();
const googleOAuthEnabled = Boolean(googleId && googleSecret);

export const authOptions: NextAuthOptions = {
  providers: [
    ...(googleOAuthEnabled
      ? [
          GoogleProvider({
            clientId: googleId!,
            clientSecret: googleSecret!,
            allowDangerousEmailAccountLinking: true,
          }),
        ]
      : []),
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        const email = normalizeEmail(credentials.email);

        const user = await prisma.user.findFirst({
          where: {
            email: { equals: email, mode: "insensitive" },
          },
        });

        if (!user || !user.isActive) {
          return null;
        }

        if (!user.passwordHash) {
          return null;
        }

        const isPasswordValid = await bcrypt.compare(
          credentials.password,
          user.passwordHash
        );

        if (!isPasswordValid) {
          return null;
        }

        return {
          id: user.id,
          email: user.email,
          name: user.fullName,
          role: user.role,
        };
      },
    }),
  ],
  session: {
    strategy: "jwt",
  },
  callbacks: {
    async signIn({ account, profile }) {
      if (account?.provider !== "google") {
        return true;
      }
      const p = profile as { email?: string | null } | undefined;
      if (!p?.email) {
        return false;
      }
      const email = normalizeEmail(p.email);
      const existing = await prisma.user.findFirst({
        where: { email: { equals: email, mode: "insensitive" } },
      });
      if (existing && !existing.isActive) {
        return false;
      }
      return true;
    },
    async jwt({ token, user, account, profile }) {
      if (account?.provider === "google") {
        const p = profile as {
          email?: string | null;
          name?: string | null;
          email_verified?: boolean;
        };
        const rawEmail = p?.email ?? user?.email;
        if (!rawEmail) {
          return token;
        }
        const email = normalizeEmail(rawEmail);
        let dbUser = await prisma.user.findFirst({
          where: { email: { equals: email, mode: "insensitive" } },
        });
        if (!dbUser) {
          try {
            dbUser = await prisma.user.create({
              data: {
                email,
                fullName: p?.name ?? user?.name ?? null,
                passwordHash: null,
                emailVerified: p?.email_verified === true,
                role: "customer",
                lastLoginAt: new Date(),
              },
            });
          } catch (e: unknown) {
            const code = (e as { code?: string })?.code;
            if (code === "P2002") {
              dbUser = await prisma.user.findFirst({
                where: { email: { equals: email, mode: "insensitive" } },
              });
            } else {
              throw e;
            }
          }
        } else {
          await prisma.user.update({
            where: { id: dbUser.id },
            data: {
              lastLoginAt: new Date(),
              ...(dbUser.emailVerified || p?.email_verified !== true
                ? {}
                : { emailVerified: true }),
            },
          });
        }
        if (!dbUser) {
          return token;
        }
        token.id = dbUser.id;
        token.role = dbUser.role;
        return token;
      }

      if (user) {
        token.id = user.id;
        token.role = (user as { role?: string }).role ?? token.role;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as string;
      }
      return session;
    },
  },
  pages: {
    signIn: "/signin",
  },
  secret: process.env.NEXTAUTH_SECRET,
};
