import type { SupabaseClient } from "@supabase/supabase-js";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { useState, type FormEvent, type ReactNode } from "react";
import { toast } from "sonner";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { MEDIA_BUCKET, removeUnusedUploads } from "@/lib/media";
import { uploadedFilePaths } from "@/lib/media-access";

import { ResourceForm, toFormValues, toRowValues, type Field, type FormValues } from "./resource-form";

/** Table names are chosen by the screens below, so the loosely typed client is enough here. */
export const db = supabase as unknown as SupabaseClient;

export type Row = Record<string, unknown> & { id: string };

export function ResourceManager({
  table,
  singular,
  intro,
  fields,
  orderBy,
  ascending,
  titleOf,
  subtitleOf,
  defaults,
  rowActions,
  linkedFiles,
}: {
  table: string;
  singular: string;
  intro: string;
  fields: Field[];
  orderBy: string;
  ascending: boolean;
  titleOf: (row: Row) => string;
  subtitleOf: (row: Row) => string;
  defaults?: Record<string, unknown>;
  rowActions?: (row: Row) => ReactNode;
  /** Stored files that belong to a row beyond its own photo fields, removed with it. */
  linkedFiles?: (row: Row) => Promise<unknown[]>;
}) {
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState<Row | "new" | null>(null);
  const [values, setValues] = useState<FormValues>({});
  const [deleting, setDeleting] = useState<Row | null>(null);

  const list = useQuery({
    queryKey: ["admin", table],
    queryFn: async (): Promise<Row[]> => {
      const { data, error } = await db.from(table).select("*").order(orderBy, { ascending, nullsFirst: false });
      if (error) throw new Error(error.message);
      return (data ?? []) as Row[];
    },
  });

  const save = useMutation({
    mutationFn: async () => {
      const row = toRowValues(fields, values);
      const result =
        editing && editing !== "new"
          ? await db.from(table).update(row).eq("id", editing.id)
          : await db.from(table).insert(row);
      if (result.error) throw new Error(result.error.message);
      // A replaced or cleared photo takes its old file with it, so links to it stop working at once.
      if (editing && editing !== "new") {
        const previous = editing;
        await removeUnusedUploads(fields.filter((f) => f.type === "image" && previous[f.name] !== row[f.name]).map((f) => previous[f.name]));
      }
    },
    onSuccess: async () => {
      toast.success("Saved. The site is updated.");
      setEditing(null);
      await queryClient.invalidateQueries();
    },
    onError: () => toast.error("That didn't save. Please check the fields and try again."),
  });

  const remove = useMutation({
    mutationFn: async (row: Row) => {
      const stored = [...fields.filter((f) => f.type === "image").map((f) => row[f.name]), ...((await linkedFiles?.(row)) ?? [])];
      const { error } = await db.from(table).delete().eq("id", row.id);
      if (error) throw new Error(error.message);
      // Withdrawn content takes its uploaded files with it, so old links stop working at once.
      const files = uploadedFilePaths(stored);
      if (files.length > 0) await supabase.storage.from(MEDIA_BUCKET).remove(files);
    },
    onSuccess: async () => {
      toast.success("Removed.");
      setDeleting(null);
      await queryClient.invalidateQueries();
    },
    onError: () => toast.error("That couldn't be removed."),
  });

  function open(row: Row | "new") {
    setValues(toFormValues(fields, row === "new" ? (defaults ?? null) : row));
    setEditing(row);
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    save.mutate();
  }

  const rows = list.data ?? [];

  return (
    <section>
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
        <p className="min-w-0 text-sm text-muted-foreground">{intro}</p>
        <Button onClick={() => open("new")} className="shrink-0">
          <Plus aria-hidden="true" />
          Add {singular}
        </Button>
      </div>

      {list.isLoading ? <p className="mt-6 text-sm text-muted-foreground">Loading…</p> : null}
      {list.isError ? <p className="mt-6 text-sm text-destructive">This list couldn't be loaded. Refresh to try again.</p> : null}
      {!list.isLoading && !list.isError && rows.length === 0 ? (
        <p className="mt-6 rounded-xl border border-dashed border-border p-6 text-sm text-muted-foreground">
          Nothing here yet. Use “Add {singular}” to create the first one.
        </p>
      ) : null}

      <ul className="mt-4 divide-y divide-border rounded-xl border border-border bg-card empty:hidden">
        {rows.map((row) => (
          <li key={row.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 p-4">
            <div className="min-w-0">
              <p className="truncate font-medium">{titleOf(row)}</p>
              <p className="truncate text-sm text-muted-foreground">{subtitleOf(row)}</p>
            </div>
            <div className="flex shrink-0 flex-wrap justify-end gap-1">
              {rowActions?.(row)}
              <Button variant="outline" size="sm" onClick={() => open(row)}>
                <Pencil aria-hidden="true" />
                Edit
              </Button>
              <Button variant="ghost" size="icon" aria-label={`Delete ${titleOf(row)}`} onClick={() => setDeleting(row)}>
                <Trash2 aria-hidden="true" />
              </Button>
            </div>
          </li>
        ))}
      </ul>

      <Dialog open={editing !== null} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{editing === "new" ? `Add ${singular}` : `Edit ${singular}`}</DialogTitle>
            <DialogDescription>Changes appear on the site as soon as you save.</DialogDescription>
          </DialogHeader>
          <form onSubmit={submit} className="space-y-6">
            <ResourceForm fields={fields} values={values} onChange={setValues} idPrefix={table} />
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setEditing(null)}>
                Cancel
              </Button>
              <Button type="submit" disabled={save.isPending}>
                Save
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleting !== null} onOpenChange={(o) => !o && setDeleting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this {singular}?</AlertDialogTitle>
            <AlertDialogDescription>
              “{deleting ? titleOf(deleting) : ""}” will be removed from the site. This can't be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep it</AlertDialogCancel>
            <AlertDialogAction onClick={() => deleting && remove.mutate(deleting)}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}
