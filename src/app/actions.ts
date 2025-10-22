"use server";

import * as flows from "@/ai/flows";

async function handleAction<T, R>(
  flow: (input: T) => Promise<R>,
  input: T,
  transform?: (result: R) => any
): Promise<any> {
  try {
    const result = await flow(input);
    return transform ? transform(result) : result;
  } catch (error) {
    console.error("Action failed:", error);
    return { error: error instanceof Error ? error.message : "An unexpected error occurred." };
  }
}

export async function generateImageAction(prompt: string) {
  return handleAction(flows.generateImageFromPrompt, { prompt }, (res) => [res.imageUrl]);
}

export async function refinePromptAction(prompt: string) {
  return handleAction(flows.getPromptRefinementSuggestions, { prompt }, (res) => res.suggestions);
}

export async function getStyleSuggestionsAction(prompt: string) {
  return handleAction(flows.getStyleSuggestions, { prompt });
}

export async function generateVariationsFromDescriptionAction(description: string) {
  return handleAction(flows.generateVariationsFromDescription, { description }, (res) => res.imageUrls);
}

export async function generateVariationsFromPhotoAction(formData: FormData) {
  const file = formData.get("photo") as File | null;

  if (!file || file.size === 0) {
    return { error: "No photo provided." };
  }
  if (!file.type.startsWith("image/")) {
    return { error: "Invalid file type. Please upload an image." };
  }

  try {
    const buffer = Buffer.from(await file.arrayBuffer());
    const dataUri = `data:${file.type};base64,${buffer.toString("base64")}`;

    return await handleAction(flows.generateVariationsFromPhoto, { photoDataUri: dataUri }, (res) => [
      res.image1DataUri,
      res.image2DataUri,
      res.image3DataUri,
    ]);
  } catch (error) {
    console.error("Photo processing failed:", error);
    return { error: "Failed to process the photo." };
  }
}
