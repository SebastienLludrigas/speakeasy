import { Navigate, Outlet } from "react-router";
import { useSession } from "./session";

/** Lets a signed-in user through and sends anyone else to the sign-in screen. */
export function RequireAuth() {
  const session = useSession();
  if (session.status === "loading") return null;
  if (session.status === "signedOut") return <Navigate to="/signin" replace />;
  return <Outlet />;
}
