import NextAuth from "next-auth"

declare module "next-auth" {
  interface Session {
    accessToken?: string
    user: {
      id: string
      role: string
      adminType?: string
    } & DefaultSession["user"]
  }

  interface User {
    role: string
    adminType?: string
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    accessToken?: string
    role?: string
    userId?: string
    adminType?: string
  }
}


