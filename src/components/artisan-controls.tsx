"use client";

import type { Dispatch, SetStateAction } from "react";
import { useRef, useState } from "react";
import {
  generateImageAction,
  generateVariationsFromDescriptionAction,
  generateVariationsFromPhotoAction,
  getStyleSuggestionsAction,
  refinePromptAction,
} from "@/app/actions";
import { useToast } from "@/hooks/use-toast";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Wand2, Sparkles, Bot, Images, Upload } from "lucide-react";
import type { ImageObject } from "./artisan-page";
import type { PromptRefinementOutput, StyleSuggestionsOutput } from "@/ai/flows";

type ArtisanControlsProps = {
  setImages: Dispatch<SetStateAction<ImageObject[]>>;
  setLoading: Dispatch<SetStateAction<boolean>>;
  loading: boolean;
  activeTab: string;
  setActiveTab: Dispatch<SetStateAction<string>>;
};

export function ArtisanControls({
  setImages,
  setLoading,
  loading,
  activeTab,
  setActiveTab,
}: ArtisanControlsProps) {
  const { toast } = useToast();
  const promptRef = useRef<HTMLTextAreaElement>(null);
  const photoFormRef = useRef<HTMLFormElement>(null);

  const [promptSuggestions, setPromptSuggestions] =
    useState<PromptRefinementOutput["suggestions"]>();
  const [styleSuggestions, setStyleSuggestions] =
    useState<StyleSuggestionsOutput["suggestions"]>();
  const [refineLoading, setRefineLoading] = useState(false);
  const [styleLoading, setStyleLoading] = useState(false);

  const handleAction =
    (
      action: (promptOrData: any) => Promise<any>,
      isVariation: boolean = false
    ) =>
    async (data: string | FormData) => {
      setLoading(true);
      setImages([]);
      try {
        const result = await action(data);
        if (result.error) {
          throw new Error(result.error);
        }
        const prompt = typeof data === "string" ? data : "Image Variation";
        const newImages = result.map((src: string) => ({
          src,
          prompt: isVariation ? `Variation of "${prompt}"` : prompt,
        }));
        setImages(newImages);
      } catch (error) {
        toast({
          variant: "destructive",
          title: "An error occurred",
          description: error instanceof Error ? error.message : "Please try again.",
        });
        setImages([]);
      } finally {
        setLoading(false);
      }
    };

  const handleGenerate = handleAction(generateImageAction);
  const handleGenerateVariations = handleAction(
    generateVariationsFromDescriptionAction,
    true
  );
  const handleGenerateFromPhoto = handleAction(
    generateVariationsFromPhotoAction,
    true
  );

  const onRefinePrompt = async () => {
    if (!promptRef.current?.value) return;
    setRefineLoading(true);
    setPromptSuggestions(undefined);
    try {
      const result = await refinePromptAction(promptRef.current.value);
      if (result.error) throw new Error(result.error);
      setPromptSuggestions(result);
    } catch (e) {
      toast({ variant: "destructive", title: "Failed to get suggestions." });
    } finally {
      setRefineLoading(false);
    }
  };

  const onGetStyles = async () => {
    if (!promptRef.current?.value) return;
    setStyleLoading(true);
    setStyleSuggestions(undefined);
    try {
      const result = await getStyleSuggestionsAction(promptRef.current.value);
      if (result.error) throw new Error(result.error);
      setStyleSuggestions(result.suggestions);
    } catch (e) {
      toast({ variant: "destructive", title: "Failed to get styles." });
    } finally {
      setStyleLoading(false);
    }
  };

  const applySuggestion = (suggestion: string) => {
    if (promptRef.current) {
      promptRef.current.value = suggestion;
    }
  };

  const applyStyle = (style: string) => {
    if (promptRef.current) {
      promptRef.current.value += `, in the style of ${style}`;
    }
  };

  return (
    <Card className="flex h-full flex-col overflow-hidden border-0 border-r md:rounded-none">
      <ScrollArea className="flex-1">
        <CardContent className="p-4 md:p-6">
          <Tabs
            value={activeTab}
            onValueChange={setActiveTab}
            className="w-full"
          >
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="generate">
                <Sparkles className="mr-2" />
                Generate
              </TabsTrigger>
              <TabsTrigger value="variations">
                <Images className="mr-2" />
                Variations
              </TabsTrigger>
            </TabsList>
            <TabsContent value="generate">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleGenerate(promptRef.current?.value ?? "");
                }}
                className="mt-4 space-y-4"
              >
                <div className="space-y-2">
                  <Label htmlFor="prompt">Prompt</Label>
                  <Textarea
                    id="prompt"
                    name="prompt"
                    ref={promptRef}
                    placeholder="e.g., A majestic lion wearing a crown, cinematic lighting"
                    rows={5}
                    className="text-base"
                    required
                  />
                </div>
                <Button
                  type="submit"
                  className="w-full font-bold"
                  disabled={loading}
                >
                  <Wand2 className="mr-2" />
                  Generate Image
                </Button>
              </form>
              <Accordion type="multiple" className="w-full mt-4">
                <AccordionItem value="refine">
                  <AccordionTrigger className="text-sm">
                    <Bot className="mr-2" /> Prompt Refinement
                  </AccordionTrigger>
                  <AccordionContent className="space-y-4">
                    <Button
                      variant="outline"
                      className="w-full"
                      onClick={onRefinePrompt}
                      disabled={refineLoading}
                    >
                      {refineLoading
                        ? "Getting suggestions..."
                        : "Get Suggestions"}
                    </Button>
                    {promptSuggestions && (
                      <div className="space-y-2">
                        {promptSuggestions.map((s, i) => (
                          <Button
                            key={i}
                            variant="ghost"
                            className="h-auto w-full justify-start text-left text-xs"
                            onClick={() => applySuggestion(s)}
                          >
                            {s}
                          </Button>
                        ))}
                      </div>
                    )}
                  </AccordionContent>
                </AccordionItem>
                <AccordionItem value="style">
                  <AccordionTrigger className="text-sm">
                    <Sparkles className="mr-2" /> Style Customization
                  </AccordionTrigger>
                  <AccordionContent className="space-y-4">
                    <Button
                      variant="outline"
                      className="w-full"
                      onClick={onGetStyles}
                      disabled={styleLoading}
                    >
                      {styleLoading ? "Finding styles..." : "Suggest Styles"}
                    </Button>
                    {styleSuggestions && (
                      <div className="space-y-2">
                        {styleSuggestions.map((s, i) => (
                          <div
                            key={i}
                            className="cursor-pointer rounded-md p-2 hover:bg-muted"
                            onClick={() => applyStyle(s.artist)}
                          >
                            <p className="font-semibold">
                              {s.style} by {s.artist}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {s.description}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </TabsContent>
            <TabsContent value="variations">
              <Tabs defaultValue="description" className="w-full mt-4">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="description">From Description</TabsTrigger>
                  <TabsTrigger value="photo">From Photo</TabsTrigger>
                </TabsList>
                <TabsContent value="description" className="mt-4">
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      const formData = new FormData(e.currentTarget);
                      const description = formData.get("description") as string;
                      handleGenerateVariations(description);
                    }}
                    className="space-y-4"
                  >
                    <div className="space-y-2">
                      <Label htmlFor="description">Description</Label>
                      <Textarea
                        id="description"
                        name="description"
                        placeholder="A character with vibrant pink hair..."
                        rows={5}
                        required
                      />
                    </div>
                    <Button
                      type="submit"
                      className="w-full font-bold"
                      disabled={loading}
                    >
                      <Sparkles className="mr-2" />
                      Generate 3 Variations
                    </Button>
                  </form>
                </TabsContent>
                <TabsContent value="photo" className="mt-4">
                  <form
                    ref={photoFormRef}
                    onSubmit={(e) => {
                      e.preventDefault();
                      const formData = new FormData(e.currentTarget);
                      if (!formData.get("photo") || (formData.get("photo") as File).size === 0) {
                        toast({ variant: 'destructive', title: 'No photo selected' });
                        return;
                      }
                      handleGenerateFromPhoto(formData);
                    }}
                    className="space-y-4"
                  >
                    <div className="space-y-2">
                      <Label htmlFor="photo">Upload Photo</Label>
                      <Input id="photo" name="photo" type="file" accept="image/*" required />
                    </div>
                    <Button type="submit" className="w-full font-bold" disabled={loading}>
                      <Upload className="mr-2" /> Generate 3 Variations
                    </Button>
                  </form>
                </TabsContent>
              </Tabs>
            </TabsContent>
          </Tabs>
        </CardContent>
      </ScrollArea>
    </Card>
  );
}
