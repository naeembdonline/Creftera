import { withAuth } from "next-auth/middleware";

export default withAuth({
  pages: {
    signIn: "/admin/login",
  },
});

export const config = {
  matcher: [
    /*
     * Match all admin paths except /admin/login
     */
    "/admin/((?!login).*)",
    "/admin", // Also match the root /admin path
  ],
};
