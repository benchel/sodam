import { cache } from "react";
import { createClient } from "./server";
import { hasRecoveryAmr } from "./hasRecoveryAmr";

export const isRecoverySession = cache(async (): Promise<boolean | null> => {
  const supabase = await createClient();

  const { data, error } = await supabase.auth.getClaims();

  if (error) {
    console.error("인증 정보 확인 실패:", error.message);
    return null;
  }

  return hasRecoveryAmr(data?.claims);
});
