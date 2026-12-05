import promptStudioHtml from "./studio-html/prompt-studio.html?raw";
import captionStudioHtml from "./studio-html/caption-studio.html?raw";

export type StudioKind = "prompt-studio" | "caption-studio";

export function getStudioDocument(kind: StudioKind): string {
  return kind === "prompt-studio" ? promptStudioHtml : captionStudioHtml;
}
