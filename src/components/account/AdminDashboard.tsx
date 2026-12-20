import { useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { Plus, Trash2, LogOut, Save, ImagePlus, FileUp } from "lucide-react";

import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/account/PageHeader";
import { supabase } from "@/integrations/supabase/client";
import {
  modulesWithVideoQuery,
  promptsQuery,
  promptImageSrc,
  PROMPT_IMAGE_BUCKET,
  guidesQuery,
  GUIDE_BUCKET,
  workflowsQuery,
  workflowFilesQuery,
  WORKFLOW_BUCKET,
  ETHNICITIES,
  type CourseModule,
  type Prompt,
  type Workflow,
} from "@/lib/dashboard-content";
import { grantManualAccess } from "@/lib/account/admin.functions";

const tabs = ["Prompts", "Course", "Workflows", "Guides", "Access"] as const;

function GuidesAdmin() {
  const qc = useQueryClient();
  const { data = [] } = useQuery(guidesQuery);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [url, setUrl] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [over, setOver] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function add() {
    if (!title.trim() || busy) return;
    setBusy(true);
    setErr(null);
    let path: string | null = null;
    try {
      if (file) {
        const filename = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
        path = `${crypto.randomUUID()}/${filename}`;
        const { error } = await supabase.storage.from(GUIDE_BUCKET).upload(path, file);
        if (error) throw error;
      }
      const { error } = await supabase.from("guides").insert({
        title: title.trim(),
        description: description.trim() || null,
        url: url.trim() || null,
        storage_path: path,
        sort_order: data.length,
      });
      if (error) {
        if (path) await supabase.storage.from(GUIDE_BUCKET).remove([path]);
        throw error;
      }
      setTitle(""); setDescription(""); setUrl(""); setFile(null);
      await qc.invalidateQueries({ queryKey: ["guides"] });
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Could not save guide.");
    } finally { setBusy(false); }
  }

  async function remove(id: string, path: string | null) {
    if (busy || !confirm("Remove this guide and its uploaded file?")) return;
    setBusy(true); setErr(null);
    try {
      const { error } = await supabase.from("guides").delete().eq("id", id);
      if (error) throw error;
      await qc.invalidateQueries({ queryKey: ["guides"] });
      if (path) {
        const { error: fileError } = await supabase.storage.from(GUIDE_BUCKET).remove([path]);
        if (fileError) throw new Error(`Guide removed, but its file could not be deleted: ${fileError.message}`);
      }
    } catch (e) { setErr(e instanceof Error ? e.message : "Could not remove guide."); }
    finally { setBusy(false); }
  }

  return (
    <div className="space-y-4">
      <div className="border-b border-border pb-6">
        <h2 className="text-sm font-semibold">Add a guide</h2>
        <div className="mt-4 grid gap-3">
          <input aria-label="Guide title" className={inputClass} placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} disabled={busy} />
          <label onDragOver={(e) => { e.preventDefault(); if (!busy) setOver(true); }} onDragLeave={() => setOver(false)}
            onDrop={(e) => { e.preventDefault(); setOver(false); if (!busy) setFile(e.dataTransfer.files[0] ?? null); }}
            className={`flex min-h-28 cursor-pointer items-center justify-center gap-3 rounded-lg border-2 border-dashed p-4 ${over ? "border-primary bg-primary/10" : "border-border"}`}>
            <FileUp className="h-6 w-6 shrink-0 text-muted-foreground" />
            <span className="min-w-0 break-all text-sm text-muted-foreground">{file ? file.name : "Drag & drop a guide file, or click to choose"}</span>
            <input aria-label="Guide file" type="file" className="sr-only" disabled={busy} onChange={(e) => { setFile(e.target.files?.[0] ?? null); e.target.value = ""; }} />
          </label>
          {file && <Button variant="ghost" className="w-fit" disabled={busy} onClick={() => setFile(null)}>Remove selected file</Button>}
          <textarea className={inputClass} rows={3} placeholder="Description (optional)" value={description} onChange={(e) => setDescription(e.target.value)} disabled={busy} />
          <input className={inputClass} placeholder="Link (optional, if no file)" value={url} onChange={(e) => setUrl(e.target.value)} disabled={busy} />
          <Button onClick={add} disabled={busy || !title.trim()} className="w-fit"><Plus />{busy ? "Saving…" : "Add guide"}</Button>
        </div>
      </div>
      {err && <p role="alert" className="text-sm text-destructive">{err}</p>}
      {data.map((g) => (
        <div key={g.id} className="flex items-start justify-between gap-3 rounded-lg border border-border bg-card p-4">
          <div className="min-w-0">
            <p className="font-medium">{g.title}</p>
            {g.description && <p className="mt-1 text-sm text-muted-foreground">{g.description}</p>}
            {(g.storage_path || g.url) && <p className="mt-1 break-all text-xs text-muted-foreground">{g.storage_path?.split("/").pop() || g.url}</p>}
          </div>
          <Button variant="ghost" size="icon" disabled={busy} onClick={() => remove(g.id, g.storage_path)} aria-label={`Remove guide ${g.title}`}><Trash2 /></Button>
        </div>
      ))}
    </div>
  );
}
type Tab = (typeof tabs)[number];

const inputClass =
  "w-full rounded-xl border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary/60";

export function AdminDashboard() {
  const [tab, setTab] = useState<Tab>("Prompts");
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data: isAdmin, isLoading: checkingRole } = useQuery({
    queryKey: ["is-admin"],
    queryFn: async () => {
      const { data: userData } = await supabase.auth.getUser();
      if (!userData.user) return false;
      const { data, error } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", userData.user.id)
        .eq("role", "admin")
        .maybeSingle();
      if (error) throw error;
      return !!data;
    },
  });

  async function signOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  }

  if (checkingRole) {
    return <p className="p-4 text-sm text-muted-foreground sm:p-8">Loading…</p>;
  }

  if (!isAdmin) {
    return (
      <div className="p-4 sm:p-8">
        <PageHeader title="Admin" />
        <p className="mt-4 text-sm text-muted-foreground">You don't have access to this area.</p>
        <button
          onClick={signOut}
          className="mt-6 rounded-full border border-border px-4 py-2 text-sm"
        >
          Sign out
        </button>
      </div>
    );
  }

  return (
    <div>
      <PageHeader title="Admin" />
      <div className="flex flex-col gap-3 border-b border-border px-4 py-4 sm:px-6 md:flex-row md:items-center md:justify-between md:px-8">
        <div className="flex max-w-full gap-2 overflow-x-auto pb-1">
          {tabs.map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`min-h-11 shrink-0 rounded-full px-4 py-2 text-sm transition-colors ${
                tab === t
                  ? "bg-primary text-primary-foreground"
                  : "border border-border text-muted-foreground hover:text-foreground"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
        <button
          onClick={signOut}
          className="inline-flex min-h-11 items-center justify-center gap-2 self-start rounded-full border border-border px-4 py-2 text-sm text-muted-foreground transition-colors hover:text-foreground md:self-auto"
        >
          <LogOut className="h-4 w-4" />
          Sign out
        </button>
      </div>

      <div className="p-4 sm:p-6 md:p-8">
        {tab === "Prompts" && <PromptsAdmin />}
        {tab === "Course" && <ModulesAdmin />}
        {tab === "Workflows" && <WorkflowsAdmin />}
        {tab === "Guides" && <GuidesAdmin />}
        {tab === "Access" && <AccessAdmin />}
      </div>
    </div>
  );
}

function Row({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-4 sm:p-5">{children}</div>
  );
}

function useTableAdmin(table: "prompts" | "course_modules" | "workflows", key: string) {
  const queryClient = useQueryClient();
  const [saving, setSaving] = useState<string | null>(null);

  async function save(id: string, values: Record<string, unknown>) {
    setSaving(id);
    const { error } = await supabase
      .from(table)
      .update(values as never)
      .eq("id", id);
    setSaving(null);
    if (error) alert(error.message);
    else queryClient.invalidateQueries({ queryKey: [key] });
  }

  async function remove(id: string) {
    if (!confirm("Delete this item?")) return;
    const { error } = await supabase.from(table).delete().eq("id", id);
    if (error) alert(error.message);
    else queryClient.invalidateQueries({ queryKey: [key] });
  }

  async function create(values: Record<string, unknown>) {
    const { error } = await supabase.from(table).insert(values as never);
    if (error) alert(error.message);
    else queryClient.invalidateQueries({ queryKey: [key] });
  }

  return { save, remove, create, saving };
}

function SaveButton({ onClick, busy }: { onClick: () => void; busy: boolean }) {
  return (
    <button
      onClick={onClick}
      disabled={busy}
      className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
    >
      <Save className="h-3.5 w-3.5" />
      {busy ? "Saving…" : "Save"}
    </button>
  );
}

function DeleteButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 text-xs text-muted-foreground transition-colors hover:text-foreground"
    >
      <Trash2 className="h-3.5 w-3.5" />
      Delete
    </button>
  );
}

function PromptsAdmin() {
  const { data = [] } = useQuery(promptsQuery);
  const { save, remove, create, saving } = useTableAdmin("prompts", "prompts");
  const [category, setCategory] = useState("");
  const [text, setText] = useState("");
  const [nsfw, setNsfw] = useState(false);
  const [ethnicity, setEthnicity] = useState<string>("basic");
  const [newImage, setNewImage] = useState("");
  const [uploading, setUploading] = useState(false);

  return (
    <div className="space-y-4">
      <Row>
        <h2 className="text-sm font-semibold">Add a prompt</h2>
        <ImageDrop
          imageUrl={newImage}
          uploading={uploading}
          onFile={async (f) => {
            if (!f) return;
            setUploading(true);
            try {
              setNewImage(await uploadPromptImage(f));
            } catch (e) {
              alert((e as Error).message);
            } finally {
              setUploading(false);
            }
          }}
        />
        <div className="mt-4 grid gap-3 md:grid-cols-[200px_1fr_auto]">
          <input
            className={inputClass}
            placeholder="Category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          />
          <input
            className={inputClass}
            placeholder="Prompt text"
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <div className="flex flex-wrap items-center gap-3">
            <select
              className={inputClass}
              value={ethnicity}
              onChange={(e) => setEthnicity(e.target.value)}
            >
              {ETHNICITIES.map((e) => (
                <option key={e} value={e} className="capitalize">
                  {e}
                </option>
              ))}
            </select>
            <label className="inline-flex items-center gap-2 text-xs text-muted-foreground">
              <input
                type="checkbox"
                checked={nsfw}
                onChange={(e) => setNsfw(e.target.checked)}
              />
              NSFW
            </label>
          </div>
          <button
            onClick={async () => {
              if (!category.trim() || !text.trim()) return;
              await create({
                category,
                text,
                nsfw,
                ethnicity,
                image_url: newImage || null,
                sort_order: data.length,
              });
              setNewImage("");
              setCategory("");
              setText("");
              setNsfw(false);
              setEthnicity("basic");
            }}
            className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
          >
            <Plus className="h-4 w-4" />
            Add
          </button>
        </div>
      </Row>

      {data.map((p: Prompt) => (
        <PromptRow key={p.id} prompt={p} save={save} remove={remove} saving={saving} />
      ))}
    </div>
  );
}

function PromptRow({
  prompt,
  save,
  remove,
  saving,
}: {
  prompt: Prompt;
  save: (id: string, v: Record<string, unknown>) => void;
  remove: (id: string) => void;
  saving: string | null;
}) {
  const [category, setCategory] = useState(prompt.category);
  const [text, setText] = useState(prompt.text);
  const [nsfw, setNsfw] = useState(prompt.nsfw);
  const [ethnicity, setEthnicity] = useState(prompt.ethnicity || "basic");
  const [imageUrl, setImageUrl] = useState(prompt.image_url ?? "");
  const [uploading, setUploading] = useState(false);

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadPromptImage(file);
      setImageUrl(url);
      save(prompt.id, { image_url: url });
    } catch (e) {
      alert((e as Error).message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <Row>
      <div className="grid gap-3 md:grid-cols-[200px_1fr]">
        <input
          className={inputClass}
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        />
        <textarea
          className={inputClass}
          rows={2}
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
      </div>
      <ImageDrop imageUrl={imageUrl} uploading={uploading} onFile={onFile} />
      <input
        className={`${inputClass} mt-3 w-full`}
        placeholder="…or paste an image link"
        value={imageUrl}
        onChange={(e) => setImageUrl(e.target.value)}
      />
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <select
          className={inputClass}
          value={ethnicity}
          onChange={(e) => setEthnicity(e.target.value)}
        >
          {ETHNICITIES.map((e) => (
            <option key={e} value={e} className="capitalize">
              {e}
            </option>
          ))}
          {!ETHNICITIES.includes(ethnicity as never) && (
            <option value={ethnicity}>{ethnicity}</option>
          )}
        </select>
        <label className="inline-flex items-center gap-2 text-xs text-muted-foreground">
          <input
            type="checkbox"
            checked={nsfw}
            onChange={(e) => setNsfw(e.target.checked)}
          />
          NSFW
        </label>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <SaveButton
          busy={saving === prompt.id}
          onClick={() =>
            save(prompt.id, {
              category,
              text,
              nsfw,
              ethnicity,
              image_url: imageUrl.trim() || null,
            })
          }
        />
        <DeleteButton onClick={() => remove(prompt.id)} />
      </div>
    </Row>
  );
}

/** Uploads a photo and returns its storage path (links are generated on read). */
async function uploadPromptImage(file: File): Promise<string> {
  if (!file.type.startsWith("image/")) throw new Error("Please drop an image file.");
  const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
  const path = `${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage
    .from(PROMPT_IMAGE_BUCKET)
    .upload(path, file, { contentType: file.type });
  if (error) throw error;
  return path;
}

function ImageDrop({
  imageUrl,
  uploading,
  onFile,
}: {
  imageUrl: string;
  uploading: boolean;
  onFile: (f: File | undefined) => void;
}) {
  const [over, setOver] = useState(false);
  const [src, setSrc] = useState<string | null>(null);
  useEffect(() => {
    let live = true;
    promptImageSrc(imageUrl).then((u) => live && setSrc(u));
    return () => {
      live = false;
    };
  }, [imageUrl]);
  return (
    <label
      onDragOver={(e) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        onFile(e.dataTransfer.files?.[0]);
      }}
      className={`mt-3 flex cursor-pointer items-center gap-4 rounded-xl border-2 border-dashed p-4 transition-colors ${
        over ? "border-primary bg-primary/10" : "border-border hover:border-primary/60"
      }`}
    >
      {imageUrl ? (
        <img src={src ?? undefined} alt="" loading="lazy" decoding="async" className="h-20 w-16 shrink-0 rounded-md object-cover" />
      ) : (
        <div className="flex h-20 w-16 shrink-0 items-center justify-center rounded-md bg-muted">
          <ImagePlus className="h-5 w-5 text-muted-foreground" />
        </div>
      )}
      <span className="text-sm text-muted-foreground">
        {uploading
          ? "Uploading…"
          : imageUrl
            ? "Drop a new photo here (or click) to replace it"
            : "Drag & drop a photo here, or click to choose"}
      </span>
      <input
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          onFile(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
    </label>
  );
}

function ModulesAdmin() {
  const { data = [] } = useQuery(modulesWithVideoQuery);
  const { save, remove, create, saving } = useTableAdmin("course_modules", "course_modules");
  const [number, setNumber] = useState("");
  const [title, setTitle] = useState("");
  const [duration, setDuration] = useState("");
  const [description, setDescription] = useState("");

  return (
    <div className="space-y-4">
      <Row>
        <h2 className="text-sm font-semibold">Add a module</h2>
        <div className="mt-4 grid gap-3 md:grid-cols-[100px_1fr_120px_auto]">
          <input
            className={inputClass}
            placeholder="No."
            value={number}
            onChange={(e) => setNumber(e.target.value)}
          />
          <input
            className={inputClass}
            placeholder="Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <input
            className={inputClass}
            placeholder="00:00"
            value={duration}
            onChange={(e) => setDuration(e.target.value)}
          />
          <button
            onClick={async () => {
              if (!title.trim()) return;
              await create({
                number: number || String(data.length),
                title,
                duration: duration || "00:00",
                video_description: description.trim() || null,
                sort_order: data.length,
              });
              setNumber("");
              setTitle("");
              setDuration("");
              setDescription("");
            }}
            className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
          >
            <Plus className="h-4 w-4" />
            Add
          </button>
        </div>
        <textarea aria-label="New module video description" className={`${inputClass} mt-3`} rows={4} placeholder="Video description" value={description} onChange={(e) => setDescription(e.target.value)} />
      </Row>

      {data.map((m: CourseModule) => (
        <ModuleRow key={m.id} module={m} save={save} remove={remove} saving={saving} />
      ))}
    </div>
  );
}

function ModuleRow({
  module: m,
  save,
  remove,
  saving,
}: {
  module: CourseModule;
  save: (id: string, v: Record<string, unknown>) => void;
  remove: (id: string) => void;
  saving: string | null;
}) {
  const [number, setNumber] = useState(m.number);
  const [title, setTitle] = useState(m.title);
  const [duration, setDuration] = useState(m.duration);
  const [locked, setLocked] = useState(m.locked);
  const [order, setOrder] = useState(m.sort_order);
  const [video, setVideo] = useState(m.video_url ?? "");
  const [description, setDescription] = useState(m.video_description ?? "");

  return (
    <Row>
      <div className="grid gap-3 md:grid-cols-[100px_1fr_120px_100px]">
        <input className={inputClass} value={number} onChange={(e) => setNumber(e.target.value)} />
        <input className={inputClass} value={title} onChange={(e) => setTitle(e.target.value)} />
        <input
          className={inputClass}
          value={duration}
          onChange={(e) => setDuration(e.target.value)}
        />
        <input
          className={inputClass}
          type="number"
          value={order}
          onChange={(e) => setOrder(Number(e.target.value))}
        />
      </div>
      <input
        className={`${inputClass} mt-3`}
        placeholder="YouTube link (e.g. https://youtu.be/abc123)"
        value={video}
        onChange={(e) => setVideo(e.target.value)}
      />
      <textarea aria-label={`Video description for ${m.title}`} className={`${inputClass} mt-3`} rows={4} placeholder="Video description" value={description} onChange={(e) => setDescription(e.target.value)} />
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-2 text-xs text-muted-foreground">
          <input
            type="checkbox"
            checked={locked}
            onChange={(e) => setLocked(e.target.checked)}
          />
          Members only
        </label>
        <SaveButton
          busy={saving === m.id}
          onClick={() =>
            save(m.id, {
              number,
              title,
              duration,
              locked,
              sort_order: order,
              video_url: video.trim() || null,
              video_description: description.trim() || null,
            })
          }
        />
        <DeleteButton onClick={() => remove(m.id)} />
      </div>
    </Row>
  );
}

function WorkflowsAdmin() {
  const { data = [] } = useQuery(workflowsQuery);
  const { save, remove, create, saving } = useTableAdmin("workflows", "workflows");
  const [name, setName] = useState("");
  const [tag, setTag] = useState("");
  const [nodes, setNodes] = useState("");

  return (
    <div className="space-y-4">
      <Row>
        <h2 className="text-sm font-semibold">Add a workflow</h2>
        <div className="mt-4 grid gap-3 md:grid-cols-[1fr_140px_120px_auto]">
          <input
            className={inputClass}
            placeholder="Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <input
            className={inputClass}
            placeholder="Tag"
            value={tag}
            onChange={(e) => setTag(e.target.value)}
          />
          <input
            className={inputClass}
            placeholder="GB size"
            value={nodes}
            onChange={(e) => setNodes(e.target.value)}
          />
          <button
            onClick={async () => {
              if (!name.trim()) return;
              await create({
                name,
                tag: tag || "Utility",
                gb_size: nodes.trim() || "0",
                sort_order: data.length,
              });
              setName("");
              setTag("");
              setNodes("");
            }}
            className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
          >
            <Plus className="h-4 w-4" />
            Add
          </button>
        </div>
      </Row>

      {data.map((w: Workflow) => (
        <WorkflowRow key={w.id} workflow={w} save={save} remove={remove} saving={saving} />
      ))}
    </div>
  );
}

function WorkflowRow({
  workflow: w,
  save,
  remove,
  saving,
}: {
  workflow: Workflow;
  save: (id: string, v: Record<string, unknown>) => void;
  remove: (id: string) => void;
  saving: string | null;
}) {
  const queryClient = useQueryClient();
  const { data: files = [] } = useQuery(workflowFilesQuery);
  const [name, setName] = useState(w.name);
  const [tag, setTag] = useState(w.tag);
  const [gbSize, setGbSize] = useState(w.gb_size ?? "");
  const [url, setUrl] = useState(w.download_url ?? "");
  const [path, setPath] = useState(w.storage_path ?? "");
  const [script, setScript] = useState(w.install_script ?? "");
  const [uploading, setUploading] = useState(false);
  const [deleting, setDeleting] = useState(false);

  async function upload(file: File) {
    setUploading(true);
    const { error } = await supabase.storage
      .from(WORKFLOW_BUCKET)
      .upload(file.name, file, { upsert: true });
    setUploading(false);
    if (error) {
      alert(error.message);
      return;
    }
    setPath(file.name);
    queryClient.invalidateQueries({ queryKey: ["workflow-files"] });
  }

  async function deleteFile() {
    if (!path) return;
    if (!confirm(`Delete "${path}" from storage? This cannot be undone.`)) return;
    setDeleting(true);
    const { error } = await supabase.storage.from(WORKFLOW_BUCKET).remove([path]);
    setDeleting(false);
    if (error) {
      alert(error.message);
      return;
    }
    setPath("");
    queryClient.invalidateQueries({ queryKey: ["workflow-files"] });
  }


  return (
    <Row>
      <div className="grid gap-3 md:grid-cols-[1fr_140px_120px]">
        <input className={inputClass} value={name} onChange={(e) => setName(e.target.value)} />
        <input className={inputClass} value={tag} onChange={(e) => setTag(e.target.value)} />
        <input
          className={inputClass}
          placeholder="GB size (e.g. 4.2 GB)"
          value={gbSize}
          onChange={(e) => setGbSize(e.target.value)}
        />
      </div>
      <div className="mt-3 grid gap-3 md:grid-cols-[1fr_auto_auto]">
        <select
          className={inputClass}
          value={path}
          onChange={(e) => setPath(e.target.value)}
        >
          <option value="">No stored file — use the link below</option>
          {path && !files.includes(path) && <option value={path}>{path}</option>}
          {files.map((f) => (
            <option key={f} value={f}>
              {f}
            </option>
          ))}
        </select>
        <label className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-full border border-border px-4 py-2 text-xs text-muted-foreground transition-colors hover:text-foreground">
          {uploading ? "Uploading…" : "Upload file"}
          <input
            type="file"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) upload(f);
              e.target.value = "";
            }}
          />
        </label>
        <button
          type="button"
          disabled={!path || deleting}
          onClick={deleteFile}
          className="inline-flex min-h-11 items-center justify-center rounded-full border border-destructive/40 px-4 py-2 text-xs text-destructive transition-colors hover:bg-destructive/10 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {deleting ? "Deleting…" : "Delete file"}
        </button>
      </div>
      <input
        className={`${inputClass} mt-3`}
        placeholder="Download link (only if no stored file is selected)"
        value={url}
        onChange={(e) => setUrl(e.target.value)}
      />
      <textarea
        className={`${inputClass} mt-3 min-h-[96px] font-mono text-xs`}
        placeholder="RunPod installer script (optional) — members get a Copy script button"
        value={script}
        onChange={(e) => setScript(e.target.value)}
      />
       <div className="mt-3 flex flex-wrap gap-2">
        <SaveButton
          busy={saving === w.id}
          onClick={() =>
            save(w.id, {
              name,
              tag,
              gb_size: gbSize.trim() || null,
              storage_path: path.trim() || null,
              download_url: url.trim() || null,
              install_script: script.trim() || null,
            })
          }
        />
        <DeleteButton onClick={() => remove(w.id)} />
      </div>
    </Row>
  );
}

type License = {
  id: string;
  email: string | null;
  source: string;
  status: string;
  claimed_at: string | null;
  created_at: string;
};

function AccessAdmin() {
  const queryClient = useQueryClient();
  const [email, setEmail] = useState("");
  const [send, setSend] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [filter, setFilter] = useState("");

  const { data = [], isLoading } = useQuery({
    queryKey: ["licenses"],
    queryFn: async (): Promise<License[]> => {
      const { data, error } = await supabase
        .from("licenses")
        .select("id, email, source, status, claimed_at, created_at")
        .order("created_at", { ascending: false })
        .limit(500);
      if (error) throw error;
      return data as License[];
    },
  });

  const rows = data.filter((l) => {
    const q = filter.trim().toLowerCase();
    if (!q) return true;
    return (l.email ?? "").toLowerCase().includes(q) || l.source.toLowerCase().includes(q) || l.status.toLowerCase().includes(q);
  });

  async function generate() {
    setBusy(true);
    try {
      const result = await grantManualAccess({ data: { email: email.trim(), sendEmail: send } });
      setNotice(
        !result.granted
          ? "This email already has active access."
          : result.emailed
            ? "Access granted and email sent."
            : result.emailSkipped
              ? "Access granted. No email was sent because nobody has confirmed an account with this address yet."
              : "Access granted.",
      );
      if (result.granted) setEmail("");
      queryClient.invalidateQueries({ queryKey: ["licenses"] });
    } catch (e) {
      alert(e instanceof Error ? e.message : "Could not grant access");
    }
    setBusy(false);
  }

  return (
    <div className="space-y-4">
      <Row>
        <h2 className="text-sm font-semibold">Grant access by email</h2>
        <div className="mt-4 grid gap-3 md:grid-cols-[1fr_auto_auto]">
          <input
            className={inputClass}
            placeholder="Buyer’s email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <label className="flex items-center gap-2 text-xs text-muted-foreground">
            <input type="checkbox" checked={send} onChange={(e) => setSend(e.target.checked)} />
            Email it
          </label>
          <button
            onClick={generate}
            disabled={busy}
            className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            <Plus className="h-4 w-4" />
            {busy ? "Granting…" : "Grant access"}
          </button>
        </div>
        {notice && <p role="status" className="mt-4 text-sm text-primary">{notice}</p>}
      </Row>

      <Row>
        <input
          className={inputClass}
          placeholder="Search by email or source"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        />
        <div className="mt-4 overflow-x-auto">
          <table className="min-w-[620px] w-full text-left text-sm">
            <thead className="text-xs uppercase tracking-widest text-muted-foreground">
              <tr>
                <th className="py-2 pr-4">Email</th>
                <th className="py-2 pr-4">Created</th>
                <th className="py-2 pr-4">Status</th>
              </tr>
            </thead>
            <tbody>
              {isLoading && (
                <tr>
                  <td className="py-3 text-muted-foreground" colSpan={3}>
                    Loading…
                  </td>
                </tr>
              )}
              {!isLoading && rows.length === 0 && (
                <tr>
                  <td className="py-3 text-muted-foreground" colSpan={3}>
                    No access records yet.
                  </td>
                </tr>
              )}
              {rows.map((l) => (
                <tr key={l.id} className="border-t border-border">
                  <td className="py-3 pr-4 text-muted-foreground">{l.email ?? "—"}</td>
                  <td className="py-3 pr-4 text-muted-foreground">
                    {new Date(l.created_at).toLocaleDateString()}
                  </td>
                  <td className="py-3 pr-4">
                    {l.status !== "active" ? (
                      <span className="text-muted-foreground">Revoked</span>
                    ) : l.claimed_at ? (
                      <span className="text-muted-foreground">
                        Used {new Date(l.claimed_at).toLocaleDateString()}
                      </span>
                    ) : (
                      <span className="text-primary">Active</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Row>
    </div>
  );
}
