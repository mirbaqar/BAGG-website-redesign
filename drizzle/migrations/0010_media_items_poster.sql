ALTER TABLE public.media_items ADD COLUMN poster text;
COMMENT ON COLUMN public.media_items.poster IS 'Optional preview image shown for a video before it plays (link or uploaded file path).';