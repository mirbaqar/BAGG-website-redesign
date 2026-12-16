import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Images, Loader2, Play, Star, Trash2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { removeUnusedUploads, resolveMedia } from "@/lib/media";

import { uploadMedia } from "./resource-form";

interface Item {
  id: string;
  kind: string;
  src: string;
  path: string;
  caption: string;
}

export function AlbumMediaButton({ albumId, albumTitle }: { albumId: string; albumTitle: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button size="sm" onClick={() => setOpen(true)}>
        <Images aria-hidden="true" />
        Photos & videos
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>{albumTitle}</DialogTitle>
            <DialogDescription>Add photos and videos. They show on the site right away.</DialogDescription>
          </DialogHeader>
          {open ? <AlbumMedia albumId={albumId} /> : null}
        </DialogContent>
      </Dialog>
    </>
  );
}

function AlbumMedia({ albumId }: { albumId: string }) {
  const queryClient = useQueryClient();
  const [progress, setProgress] = useState<string | null>(null);
  const [videoLink, setVideoLink] = useState("");
  const key = ["admin", "media_items", albumId];

  const items = useQuery({
    queryKey: key,
    queryFn: async (): Promise<Item[]> => {
      const { data, error } = await supabase
        .from("media_items")
        .select("id, kind, src, caption")
        .eq("album_id", albumId)
        .order("sort_order")
        .order("created_at");
      if (error) throw new Error(error.message);
      const viewable = await resolveMedia(data, ["src"]);
      return data.map((row, i) => ({ ...row, path: row.src, src: viewable[i]?.src ?? row.src }));
    },
  });

  const refresh = () => queryClient.invalidateQueries();

  async function addFiles(files: FileList) {
    let failed = 0;
    const all = [...files];
    for (const [i, file] of all.entries()) {
      setProgress(`Uploading ${i + 1} of ${all.length}…`);
      try {
        const path = await uploadMedia(file, `albums/${albumId}`);
        const { error } = await supabase.from("media_items").insert({
          album_id: albumId,
          kind: file.type.startsWith("video/") ? "video" : "photo",
          src: path,
        });
        if (error) throw new Error(error.message);
      } catch {
        failed += 1;
      }
    }
    setProgress(null);
    if (failed > 0) toast.error(`${failed} file${failed === 1 ? "" : "s"} couldn't be uploaded. Each file can be up to 50 MB.`);
    else toast.success("Uploaded.");
    await refresh();
  }

  const addLink = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("media_items").insert({ album_id: albumId, kind: "video", src: videoLink.trim() });
      if (error) throw new Error(error.message);
    },
    onSuccess: async () => {
      setVideoLink("");
      toast.success("Video added.");
      await refresh();
    },
    onError: () => toast.error("That video link couldn't be added."),
  });

  const remove = useMutation({
    mutationFn: async (item: Item) => {
      const { error } = await supabase.from("media_items").delete().eq("id", item.id);
      if (error) throw new Error(error.message);
      // Keeps the file while the album cover still uses it.
      await removeUnusedUploads([item.path]);
    },
    onSuccess: refresh,
    onError: () => toast.error("That couldn't be removed."),
  });

  const setCover = useMutation({
    mutationFn: async (item: Item) => {
      const { error } = await supabase.from("albums").update({ cover_image: item.path }).eq("id", albumId);
      if (error) throw new Error(error.message);
    },
    onSuccess: async () => {
      toast.success("Album cover updated.");
      await refresh();
    },
    onError: () => toast.error("The cover couldn't be changed."),
  });

  function submitLink(e: FormEvent) {
    e.preventDefault();
    if (videoLink.trim()) addLink.mutate();
  }

  return (
    <div className="space-y-6">
      <div className="space-y-1.5">
        <Label htmlFor="album-files">Upload photos or videos</Label>
        <Input
          id="album-files"
          type="file"
          multiple
          accept="image/*,video/*"
          disabled={progress !== null}
          onChange={(e) => {
            const files = e.target.files;
            if (files && files.length > 0) void addFiles(files).then(() => (e.target.value = ""));
          }}
        />
        <p className="text-xs text-muted-foreground">
          {progress ? (
            <span className="inline-flex items-center gap-1.5">
              <Loader2 className="size-3 animate-spin" aria-hidden="true" />
              {progress}
            </span>
          ) : (
            "Choose several at once, straight from your phone. Up to 50 MB each."
          )}
        </p>
      </div>

      <form onSubmit={submitLink} className="space-y-1.5">
        <Label htmlFor="video-link">Or add a video link</Label>
        <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2">
          <Input id="video-link" type="url" placeholder="YouTube or Vimeo link" value={videoLink} onChange={(e) => setVideoLink(e.target.value)} />
          <Button type="submit" variant="outline" disabled={addLink.isPending}>
            Add video
          </Button>
        </div>
      </form>

      {items.isLoading ? <p className="text-sm text-muted-foreground">Loading…</p> : null}
      {items.data && items.data.length === 0 ? <p className="text-sm text-muted-foreground">No photos in this album yet.</p> : null}
      <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4">
        {(items.data ?? []).map((item) => (
          <li key={item.id} className="relative aspect-square overflow-hidden rounded-lg bg-secondary">
            {item.kind === "photo" ? (
              <img src={item.src} alt={item.caption} loading="lazy" className="size-full object-cover" />
            ) : (
              <span className="grid size-full place-items-center bg-fairway text-fairway-foreground">
                <Play className="size-6" aria-hidden="true" />
              </span>
            )}
            <span className="absolute inset-x-1 bottom-1 flex justify-between">
              {item.kind === "photo" ? (
                <button type="button" aria-label="Use as album cover" title="Use as album cover" onClick={() => setCover.mutate(item)} className="grid size-8 place-items-center rounded-full bg-card/90 text-foreground">
                  <Star className="size-4" aria-hidden="true" />
                </button>
              ) : (
                <span />
              )}
              <button type="button" aria-label="Remove" title="Remove" onClick={() => remove.mutate(item)} className="grid size-8 place-items-center rounded-full bg-card/90 text-destructive">
                <Trash2 className="size-4" aria-hidden="true" />
              </button>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
