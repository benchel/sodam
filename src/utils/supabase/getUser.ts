import { connection } from "next/server";
import { createClient } from "./server";
import { cache } from "react";
import { isRecoverySession } from "./isRecoverySession";

export const getUser = cache(async () => {
  await connection();

  const supabase = await createClient();

  const { data, error } = await supabase.auth.getUser();

  if (error && error.name !== "AuthSessionMissingError") {
    console.error(error);
  }

  if (!data.user) {
    return null;
  }
  
  const isRecovery = await isRecoverySession();

  if (isRecovery !== false) {
    return null;
  }

  return data.user;
});
