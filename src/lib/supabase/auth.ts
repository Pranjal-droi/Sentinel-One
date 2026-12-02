import { createServerFn } from "@tanstack/react-start";
import { createSupabaseServerClient } from "./server";

/**
 * Return only the verified identity fields needed for the route session gate.
 * getUser() validates the session with Supabase Auth instead of trusting
 * user data supplied by the browser.
 */
export const getAuthenticatedUser = createServerFn({ method: "GET" }).handler(
  async () => {
    const supabase = createSupabaseServerClient();
    const { data, error } = await supabase.auth.getUser();

    if (error) {
      if (error.name === "AuthSessionMissingError") {
        return null;
      }

      throw new Error("Unable to verify the Supabase session.");
    }

    if (!data.user) {
      return null;
    }

    return {
      id: data.user.id,
      email: data.user.email ?? null,
    };
  },
);
