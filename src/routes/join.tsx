import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState, type FormEvent } from "react";
import { PageIntro } from "@/components/site-chrome";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { membershipQuestions, membershipSchema, type MembershipInput } from "@/lib/membership";
import { submitMembershipRequest } from "@/lib/membership.functions";

export const Route = createFileRoute("/join")({
  head: () => ({ meta: [
    { title: "Join BAGG | Membership request" },
    { name: "description", content: "Interested in joining Bay Area Golf Group? Send a membership request to the BAGG organizers." },
    { property: "og:title", content: "Join BAGG | Membership request" },
    { property: "og:description", content: "Old and new friends, friendly competition and lasting memories. Request to join BAGG." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: JoinPage,
});

const initial: MembershipInput = { first_name: "", last_name: "", name: "", email: "", phone: "", city: "", golf_background: "", message: "", trap: "", introduction: "", joining_reason: "", handicap_details: "", play_frequency: "", playing_duration: "", other_club: "", sponsor: "" };

function JoinPage() {
  const [values, setValues] = useState(initial);
  const [validation, setValidation] = useState("");
  const submit = useServerFn(submitMembershipRequest);
  const queryClient = useQueryClient();
  const request = useMutation({
    mutationFn: submit,
    onSuccess: async (result) => {
      if (result.ok) await queryClient.invalidateQueries({ queryKey: ["admin", "membership_requests"] });
    },
  });
  function send(event: FormEvent) {
    event.preventDefault();
    if (request.isPending) return;
    const parsed = membershipSchema.safeParse({ ...values, name: `${values.first_name.trim()} ${values.last_name.trim()}`.trim() });
    if (!parsed.success) { setValidation(parsed.error.issues[0]?.message ?? "Please check your details."); return; }
    setValidation("");
    request.mutate({ data: parsed.data });
  }
  function change(key: keyof MembershipInput, value: string) { setValues((current) => ({ ...current, [key]: value })); }
  return <div>
    <PageIntro eyebrow="New Member Form" title="Membership Form">Enjoy golf together, a little friendly competition and a lifetime of memories.</PageIntro>
    <div className="mx-auto max-w-2xl px-4 py-10">
      {request.isSuccess && request.data.ok ? <section role="status" className="rounded-2xl border border-border bg-card p-6">
        <h2 className="text-2xl font-semibold">Your membership request has been received</h2>
        <p className="mt-3 text-muted-foreground">Thank you for your interest in BAGG. Your details are saved for the organizers to review. This request does not create a member account or confirm membership.</p>
        <Button asChild className="mt-6"><Link to="/">Back to the clubhouse</Link></Button>
      </section> : <form onSubmit={send} className="space-y-5 rounded-2xl border border-border bg-card p-5 sm:p-8">
        <div><h2 className="text-2xl font-semibold">New member request</h2><p className="mt-2 text-sm text-muted-foreground">All fields are required, as on the original BAGG membership form. Only BAGG organizers can view your request.</p></div>
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-2"><Label htmlFor="join-first">First name</Label><Input id="join-first" autoComplete="given-name" required maxLength={50} value={values.first_name} onChange={(e) => change("first_name", e.target.value)} /></div>
          <div className="space-y-2"><Label htmlFor="join-last">Last name</Label><Input id="join-last" autoComplete="family-name" required maxLength={50} value={values.last_name} onChange={(e) => change("last_name", e.target.value)} /></div>
        </div>
        <div className="space-y-2"><Label htmlFor="join-email">Email</Label><Input id="join-email" type="email" autoComplete="email" required maxLength={255} value={values.email} onChange={(e) => change("email", e.target.value)} /></div>
        <div className="space-y-2"><Label htmlFor="join-phone">Phone</Label><Input id="join-phone" type="tel" autoComplete="tel" required maxLength={40} value={values.phone} onChange={(e) => change("phone", e.target.value)} /></div>
        {membershipQuestions.map((question) => <div key={question.name} className="space-y-2">
          <Label htmlFor={`join-${question.name}`}>{question.label}</Label>
          {question.help ? <p id={`help-${question.name}`} className="text-sm text-muted-foreground">{question.help}</p> : null}
          {question.multiline ? <Textarea id={`join-${question.name}`} aria-describedby={question.help ? `help-${question.name}` : undefined} required maxLength={question.max} rows={4} value={values[question.name]} onChange={(e) => change(question.name, e.target.value)} /> : <Input id={`join-${question.name}`} aria-describedby={question.help ? `help-${question.name}` : undefined} required maxLength={question.max} value={values[question.name]} onChange={(e) => change(question.name, e.target.value)} />}
        </div>)}
        <div hidden aria-hidden="true"><Label htmlFor="join-website">Website</Label><Input id="join-website" tabIndex={-1} autoComplete="off" value={values.trap} onChange={(e) => change("trap", e.target.value)} /></div>
        {validation || request.isError || (request.isSuccess && !request.data.ok) ? <p role="alert" className="text-sm text-destructive">{validation || "Your request couldn’t be saved. Please try again."}</p> : null}
        <Button type="submit" disabled={request.isPending}>{request.isPending ? "Submitting…" : "Submit"}</Button>
      </form>}
    </div>
  </div>;
}