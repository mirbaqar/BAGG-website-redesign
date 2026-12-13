import type { Session } from "@supabase/supabase-js";
import { useEffect, useState } from "react";

import { supabase } from "@/integrations/supabase/client";

/** The signed-in person and whether they are a club organizer. */
export function useAuth() {
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);
  const [isOrganizer, setIsOrganizer] = useState(false);
  const [roleChecked, setRoleChecked] = useState(false);

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_event, next) => {
      setSession(next);
    });
    void supabase.auth.getSession().then(({ data: current }) => {
      setSession(current.session);
      setReady(true);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  const userId = session?.user.id;
  useEffect(() => {
    if (!userId) {
      setIsOrganizer(false);
      setRoleChecked(false);
      return;
    }
    let cancelled = false;
    setRoleChecked(false);
    void supabase.rpc("has_role", { _user_id: userId, _role: "admin" }).then(({ data }) => {
      if (cancelled) return;
      setIsOrganizer(data === true);
      setRoleChecked(true);
    });
    return () => {
      cancelled = true;
    };
  }, [userId]);

  return {
    ready,
    session,
    email: session?.user.email ?? null,
    isSignedIn: Boolean(session),
    isOrganizer,
    roleChecked,
    signOut: () => supabase.auth.signOut(),
  };
}
