import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import "../admin.css";

export default function Admin() {
  const [loading, setLoading] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setAuthenticated(Boolean(data.session));
      setLoading(false);
    });
    const { data } = supabase.auth.onAuthStateChange((_event, session) => setAuthenticated(Boolean(session)));
    return () => data.subscription.unsubscribe();
  }, []);
  if (loading) return <main className="admin-loading">Loading admin session…</main>;
  if (!authenticated) return <Navigate to="/admin/login" replace />;
  return <main className="admin-loading"><h1>Admin</h1><p>Admin access is authenticated. Order management is unavailable until the connected Supabase project is configured with the management schema and admin policy.</p><button onClick={() => supabase.auth.signOut()}>Sign out</button></main>;
}
