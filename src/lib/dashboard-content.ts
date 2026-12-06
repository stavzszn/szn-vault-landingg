import { supabase } from "@/integrations/supabase/client";

export const ETHNICITIES = ["basic", "caucasian", "asian", "latina", "black"] as const;
export type Ethnicity = (typeof ETHNICITIES)[number];

export type Prompt = {
  id: string;
  category: string;
  text: string;
  sort_order: number;
  nsfw: boolean;
  ethnicity: string;
  image_url?: string | null;
  image_src?: string | null;
};

export type CourseModule = {
  id: string;
  number: string;
  title: string;
  duration: string;
  locked: boolean;
  sort_order: number;
  video_url?: string | null;
  video_description?: string | null;
};

export type Workflow = {
  id: string;
  name: string;
  tag: string;
  gb_size: string | null;
  download_url: string | null;
  storage_path: string | null;
  install_script: string | null;
  sort_order: number;
};

export type Guide = {
  id: string;
  title: string;
  description: string | null;
  url: string | null;
  storage_path: string | null;
  sort_order: number;
};

export const WORKFLOW_BUCKET = "WORKFLOWS";
export const GUIDE_BUCKET = "guide-files";
export const PROMPT_IMAGE_BUCKET = "prompt-images";

export const workflowFilesQuery = {
  queryKey: ["workflow-files"],
  queryFn: async (): Promise<string[]> => {
    const { data, error } = await supabase.storage.from(WORKFLOW_BUCKET).list("", { limit: 200, sortBy: { column: "name", order: "asc" } });
    if (error) throw error;
    return (data ?? []).filter((file) => file.id).map((file) => file.name);
  },
};

// Paid files are fetched with the member's own session (storage access rules are
// checked on every request) and handed to the browser as a local blob link, so
// no shareable signed link ever exists.
export async function workflowDownloadUrl(path: string): Promise<string> {
  const { data, error } = await supabase.storage.from(WORKFLOW_BUCKET).download(path);
  if (error) throw error;
  return URL.createObjectURL(data);
}

async function privateImageUrl(path: string): Promise<string | null> {
  const { data, error } = await supabase.storage.from(PROMPT_IMAGE_BUCKET).download(path);
  if (error || !data) return null;
  return URL.createObjectURL(data);
}

export async function guideFileUrl(path: string): Promise<string> {
  const { data, error } = await supabase.storage.from(GUIDE_BUCKET).download(path);
  if (error) throw error;
  return URL.createObjectURL(data);
}

export async function promptImageSrc(value: string): Promise<string | null> {
  if (!value) return null;
  if (/^https?:/i.test(value)) return value;
  return privateImageUrl(value);
}

export const guidesQuery = {
  queryKey: ["guides"],
  queryFn: async (): Promise<Guide[]> => {
    const { data, error } = await supabase.from("guides").select("id, title, description, url, storage_path, sort_order").order("sort_order");
    if (error) throw error;
    return data ?? [];
  },
};

export const promptsQuery = {
  queryKey: ["prompts"],
  queryFn: async (): Promise<Prompt[]> => {
    const { data, error } = await supabase.from("prompts").select("id, category, text, sort_order, nsfw, ethnicity, image_url").order("sort_order");
    if (error) throw error;
    const rows = data ?? [];
    const paths = rows.map((row) => row.image_url).filter((url): url is string => !!url && !/^https?:/i.test(url));
    const signed = new Map<string, string>();
    if (paths.length) {
      const urls = await Promise.all(paths.map(async (path) => [path, await privateImageUrl(path)] as const));
      for (const [path, url] of urls) if (url) signed.set(path, url);
    }
    return rows.map((row) => ({
      ...row,
      image_src: !row.image_url ? null : /^https?:/i.test(row.image_url) ? row.image_url : signed.get(row.image_url) ?? null,
    }));
  },
};

export const modulesWithVideoQuery = {
  queryKey: ["course_modules", "with-video"],
  queryFn: async (): Promise<CourseModule[]> => {
    const { data, error } = await supabase.from("course_modules").select("id, number, title, duration, locked, sort_order, video_url, video_description").order("sort_order");
    if (error) throw error;
    return data ?? [];
  },
};

export function youtubeEmbedUrl(url?: string | null): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  const patterns = [
    /(?:youtube\.com\/watch\?(?:.*&)?v=)([\w-]{6,})/i,
    /(?:youtu\.be\/)([\w-]{6,})/i,
    /(?:youtube\.com\/embed\/)([\w-]{6,})/i,
    /(?:youtube\.com\/shorts\/)([\w-]{6,})/i,
    /(?:youtube\.com\/live\/)([\w-]{6,})/i,
  ];
  for (const pattern of patterns) {
    const match = trimmed.match(pattern);
    if (match?.[1]) return `https://www.youtube.com/embed/${match[1]}`;
  }
  return null;
}

export const workflowsQuery = {
  queryKey: ["workflows"],
  queryFn: async (): Promise<Workflow[]> => {
    const { data, error } = await supabase.from("workflows").select("id, name, tag, gb_size, download_url, storage_path, install_script, sort_order").order("sort_order");
    if (error) throw error;
    return data ?? [];
  },
};
