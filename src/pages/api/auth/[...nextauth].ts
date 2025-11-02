import NextAuth from "next-auth";
import { authOptions } from "../../../lib/auth/nextauth.config";

export default NextAuth(authOptions);
