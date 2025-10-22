"use client";

import type { ImageObject } from "./artisan-page";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import Image from "next/image";
import { Button } from "./ui/button";
import { Share2, ThumbsDown, ThumbsUp } from "lucide-react";
import { ScrollArea } from "./ui/scroll-area";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { ArtisanLogo } from "./icons";

type ImageDisplayProps = {
  images: ImageObject[];
  loading: boolean;
};

const MotionImage = ({ image }: { image: ImageObject }) => {
  return (
    <Card className="group relative w-full overflow-hidden border-0 bg-card/50 shadow-2xl shadow-black/50">
      <CardHeader>
        <CardTitle className="truncate text-base font-normal text-muted-foreground">
          {image.prompt}
        </CardTitle>
      </CardHeader>
      <CardContent className="aspect-square">
        <Image
          src={image.src}
          alt={image.prompt || "Generated image"}
          width={1024}
          height={1024}
          className="h-full w-full rounded-md object-cover transition-transform duration-300 group-hover:scale-105"
          data-ai-hint="abstract art"
        />
      </CardContent>
      <CardFooter className="flex justify-end gap-2">
        <Button variant="ghost" size="icon">
          <ThumbsUp />
        </Button>
        <Button variant="ghost" size="icon">
          <ThumbsDown />
        </Button>
        <Button variant="ghost" size="icon">
          <Share2 />
        </Button>
      </CardFooter>
    </Card>
  );
};

export function ImageDisplay({ images, loading }: ImageDisplayProps) {
  const imageCount = images.length > 1 ? images.length : 1;

  if (loading) {
    return (
      <ScrollArea className="h-full">
        <div className="grid grid-cols-1 gap-6 p-4 md:grid-cols-2 md:p-6 xl:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="space-y-4">
              <Skeleton className="h-10 w-3/4" />
              <Skeleton className="aspect-square w-full" />
              <div className="flex justify-end gap-2">
                <Skeleton className="h-10 w-10" />
                <Skeleton className="h-10 w-10" />
                <Skeleton className="h-10 w-10" />
              </div>
            </div>
          ))}
        </div>
      </ScrollArea>
    );
  }

  if (images.length === 0) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-4 p-4 text-center">
        <ArtisanLogo className="h-24 w-24 text-muted" />
        <h2 className="text-2xl font-bold">Your Creations Appear Here</h2>
        <p className="max-w-md text-muted-foreground">
          Use the controls on the left to generate new images, get prompt
          suggestions, or create variations from your photos.
        </p>
      </div>
    );
  }

  return (
    <ScrollArea className="h-full">
      <div
        className={`grid grid-cols-1 gap-6 p-4 md:p-6 ${
          images.length > 1 ? "md:grid-cols-2 xl:grid-cols-3" : ""
        }`}
      >
        {images.map((image, i) => (
          <MotionImage key={i} image={image} />
        ))}
      </div>
    </ScrollArea>
  );
}
