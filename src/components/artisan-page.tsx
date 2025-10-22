"use client";

import { useState } from "react";
import { ArtisanControls } from "@/components/artisan-controls";
import { ImageDisplay } from "@/components/image-display";
import { PlaceHolderImages } from "@/lib/placeholder-images";

export type ImageObject = {
  src: string;
  prompt?: string;
};

export function ArtisanPage() {
  const [images, setImages] = useState<ImageObject[]>([
    { src: PlaceHolderImages[0].imageUrl, prompt: "Welcome to Artisan AI" },
  ]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("generate");

  return (
    <div className="grid h-full min-h-[calc(100vh-4rem)] md:grid-cols-[380px_1fr] lg:grid-cols-[420px_1fr]">
      <ArtisanControls
        setImages={setImages}
        setLoading={setLoading}
        loading={loading}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />
      <ImageDisplay images={images} loading={loading} />
    </div>
  );
}
