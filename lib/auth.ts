import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error("Email and password are required");
        }

        // Check Admin table first
        const admin = await prisma.admin.findUnique({
          where: { email: credentials.email },
        });

        if (admin) {
          if (!admin.isActive) {
            throw new Error("Your admin account has been deactivated.");
          }

          const isValid = await bcrypt.compare(
            credentials.password,
            admin.password
          );

          if (!isValid) {
            throw new Error("Invalid email or password");
          }

          return {
            id: admin.id,
            email: admin.email,
            name: admin.name,
            role: "admin",
            slug: "",
            phone: admin.phone,
          };
        }

        // Check Merchant table
        const merchant = await prisma.merchant.findUnique({
          where: { email: credentials.email },
        });

        if (!merchant) {
          throw new Error("Invalid email or password");
        }

        if (!merchant.isActive) {
          throw new Error("Account suspended. Please contact support.");
        }

        const isPasswordValid = await bcrypt.compare(
          credentials.password,
          merchant.password
        );

        if (!isPasswordValid) {
          throw new Error("Invalid email or password");
        }

        return {
          id: merchant.id,
          email: merchant.email,
          name: merchant.storeName,
          role: "merchant",
          slug: merchant.slug,
          phone: merchant.phone || "",
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = (user as any).role;
        token.slug = (user as any).slug;
        token.phone = (user as any).phone;
      }
      return token;
    },
    async session({ session, token }) {
      if (token) {
        session.user.id = token.id as string;
        session.user.slug = token.slug as string;
        session.user.phone = token.phone as string;
        (session.user as any).role = token.role;
      }
      return session;
    },
  },
  pages: {
    signIn: "/login",
  },
  session: {
    strategy: "jwt",
  },
  secret: process.env.NEXTAUTH_SECRET,
};