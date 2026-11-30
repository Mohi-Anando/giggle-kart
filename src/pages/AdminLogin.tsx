import { FormEvent, useState } from "react";
import { Navigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import "../admin.css";

export default function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [signedIn, setSignedIn] = useState(false);
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    const { error: authError } = await supabase.auth.signInWithPassword({ email, password });
    setBusy(false);
    if (authError) setError("লগইন করা যায়নি। ইমেইল ও পাসওয়ার্ড যাচাই করুন।");
    else setSignedIn(true);
  };
  if (signedIn) return <Navigate to="/admin" replace />;
  return <main className="admin-login"><form onSubmit={submit}><img src="/giggle-kart-logo.png" alt="Giggle Kart"/><p>ADMIN ACCESS</p><h1>Dashboard login</h1><label>Email<input required type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)}/></label><label>Password<input required type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)}/></label>{error && <div role="alert">{error}</div>}<button disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button></form></main>;
}
