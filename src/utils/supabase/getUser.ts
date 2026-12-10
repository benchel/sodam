

import { connection } from "next/server";
import { createClient } from "./server";
import { cache } from "react";

export const getUser = cache(async () => {
  await connection();

  const supabase = await createClient();

  const { data, error } = await supabase.auth.getUser();

  if (error && error.name !== "AuthSessionMissingError") {
    console.error(error);
  }

  return data.user
});

