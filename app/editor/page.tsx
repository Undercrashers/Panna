import { Suspense } from "react";
import { cookies } from "next/headers";
import Link from "next/link";
import EditorForm from "./EditorForm";
import { lockEditor, unlockEditor } from "./actions";
import { EDITOR_COOKIE, validSession } from "./auth";

export default function EditorPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  return (
    <Suspense fallback={<main className="editor-lock"><p>Opening content studio…</p></main>}>
      <EditorGate searchParams={searchParams} />
    </Suspense>
  );
}

async function EditorGate({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const session = (await cookies()).get(EDITOR_COOKIE)?.value;
  if (validSession(session)) {
    return (
      <>
        <form action={lockEditor} className="editor-lock-control">
          <button type="submit">Lock editor</button>
        </form>
        <EditorForm />
      </>
    );
  }

  const { error } = await searchParams;
  return (
    <main className="editor-lock">
      <div className="editor-lock-card">
        <Link href="/" className="editor-back">← Back to invitation</Link>
        <p className="editor-kicker">PANNA · PRIVATE STUDIO</p>
        <h1>Welcome back.</h1>
        <p>Enter the editor password to update the invitation.</p>
        <form action={unlockEditor}>
          <label htmlFor="editor-password">Password</label>
          <input id="editor-password" name="password" type="password" autoComplete="current-password" required autoFocus />
          {error && <span role="alert" className="editor-lock-error">That password is not correct. Please try again.</span>}
          <button type="submit">Unlock editor <span aria-hidden="true">→</span></button>
        </form>
      </div>
    </main>
  );
}
