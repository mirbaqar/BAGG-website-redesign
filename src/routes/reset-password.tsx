import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Choose a new password | BAGG" },
      { name: "description", content: "Set a new password for your BAGG organizer account." },
      { property: "og:title", content: "Choose a new password | BAGG" },
      { property: "og:description", content: "Set a new password for your BAGG organizer account." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (error) {
      toast.error("That link has expired. Ask for a new reset link from the sign-in page.");
      return;
    }
    toast.success("Password updated.");
    void navigate({ to: "/admin" });
  }

  return (
    <div className="mx-auto max-w-sm px-4 py-14">
      <h1 className="text-3xl font-semibold">Choose a new password</h1>
      <form onSubmit={(e) => void submit(e)} className="mt-6 space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="new-password">New password</Label>
          <Input id="new-password" type="password" autoComplete="new-password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>
        <Button type="submit" className="h-11 w-full" disabled={busy}>
          Save password
        </Button>
      </form>
    </div>
  );
}
