import NextAuth from "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      email: string;
      name: string;
      slug: string;
      phone: string;
      role: "merchant" | "admin";
    };
  }

  interface User {
    id: string;
    email: string;
    name: string;
    slug: string;
    phone: string;
    role: "merchant" | "admin";
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    slug: string;
    phone: string;
    role: "merchant" | "admin";
  }
}