"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { EDITOR_COOKIE, SESSION_AGE, sessionToken, validPassword } from "./auth";

export async function unlockEditor(formData: FormData) {
  const password = formData.get("password");
  if (typeof password !== "string" || password.length > 128 || !validPassword(password)) {
    redirect("/editor?error=1");
  }

  (await cookies()).set(EDITOR_COOKIE, sessionToken(), {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/editor",
    maxAge: SESSION_AGE,
  });
  redirect("/editor");
}

export async function lockEditor() {
  (await cookies()).delete(EDITOR_COOKIE);
  redirect("/editor");
}
