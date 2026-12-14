import type { JwtPayload } from "@supabase/supabase-js";

export function hasRecoveryAmr(claims: JwtPayload | null | undefined): boolean {
  return (
    claims?.amr?.some((item) =>
      typeof item === "string" ? item === "recovery" : item.method === "recovery"
    ) ?? false
  );
}
