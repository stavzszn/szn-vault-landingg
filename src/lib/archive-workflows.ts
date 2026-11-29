import imageGenWorkflow from "@/assets/wf-image-gen-workflow.png.asset.json";
import imageEdit from "@/assets/wf-image-edit-workflow.png.asset.json";
import faceswapWorkflow from "@/assets/wf-faceswap-workflow.png.asset.json";
import motionWorkflow from "@/assets/wf-motion-control-workflow.png.asset.json";
import carouselWorkflow from "@/assets/wf-carousel-workflow.png.asset.json";
import datasetWorkflow from "@/assets/wf-dataset-workflow.png.asset.json";
import imageToVideoWorkflow from "@/assets/wf-image-to-video-workflow.png.asset.json";
import genjutsuWorkflow from "@/assets/wf-genjutsu-workflow.png.asset.json";

type Workflow = {
  id: string;
  title: string;
  category: string;
  description: string;
  preview?: { src: string; kind: "image" | "video" };
};

export const archiveWorkflows: Workflow[] = [
  { id: "image-gen", title: "Image Generation", category: "Text to image", description: "Turn a prompt into your next character photo.", preview: { src: imageGenWorkflow.url, kind: "image" } },
  { id: "image-edit", title: "Image Edit", category: "Image to image", description: "Change outfits, settings and details without a reshoot.", preview: { src: imageEdit.url, kind: "image" } },
  { id: "faceswap", title: "Faceswap", category: "Face replacement", description: "A different face. The pose and scene stay the same.", preview: { src: faceswapWorkflow.url, kind: "image" } },
  { id: "carousel-gen", title: "Carousel Generation", category: "Photo sets", description: "One source portrait becomes a complete carousel.", preview: { src: carouselWorkflow.url, kind: "image" } },
  { id: "motion-control", title: "Motion Control", category: "Video to video", description: "Carry the movement into a new character video.", preview: { src: motionWorkflow.url, kind: "image" } },
  { id: "genjutsu-motion", title: "Genjutsu Motion", category: "Reference motion", description: "Motion control from a single reference photo of a person.", preview: { src: genjutsuWorkflow.url, kind: "image" } },
  { id: "image-to-video", title: "Image to Video", category: "Image to video", description: "Bring a still image into motion.", preview: { src: imageToVideoWorkflow.url, kind: "image" } },
  { id: "dataset-gen", title: "Dataset Generation", category: "Training sets", description: "Build a character set with varied poses and angles.", preview: { src: datasetWorkflow.url, kind: "image" } },
];
