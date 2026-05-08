"use client";

import { useMemo } from "react";
import { ImageGrid } from "@/components/image-grid";
import { VideoGrid } from "@/components/video-grid";
import { useGallery } from "@/hooks/use-gallery";
import { motion } from "framer-motion";

interface ImageGeneration {
  id: string;
  prompt: string;
  images: Array<{
    url: string;
    imageBytes?: string;
    isSample?: boolean;
  }>;
  timestamp: Date;
  isLoading: boolean;
}

interface VideoGeneration {
  id: string;
  prompt: string;
  videos: string[];
  timestamp: Date;
  isLoading: boolean;
  sourceImage?: string;
}

type Generation = ImageGeneration | VideoGeneration;

export function SavedGallery() {
  const { savedItems, isLoading } = useGallery();
  
  // Group by generationId to easily reuse ImageGrid and VideoGrid
  const generations = useMemo(() => {
    const map = new Map<string, Generation>();
    
    savedItems.forEach(item => {
      if (!map.has(item.generationId)) {
        if (item.type === 'image') {
          map.set(item.generationId, {
            id: item.generationId,
            prompt: item.prompt,
            images: [],
            timestamp: new Date(item.timestamp),
            isLoading: false,
          } as ImageGeneration);
        } else {
          map.set(item.generationId, {
            id: item.generationId,
            prompt: item.prompt,
            videos: [],
            timestamp: new Date(item.timestamp),
            isLoading: false,
            sourceImage: item.sourceImage,
          } as VideoGeneration);
        }
      }
      
      const gen = map.get(item.generationId);
      if (!gen) return;

      if (item.type === 'image' && 'images' in gen) {
        gen.images.push({ url: item.url, imageBytes: item.imageBytes });
      } else if (item.type === 'video' && 'videos' in gen) {
        gen.videos.push(item.url);
      }
    });

    return Array.from(map.values()).sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
  }, [savedItems]);

  if (isLoading) {
    return <div className="text-center py-10 text-muted-foreground animate-pulse">Loading gallery...</div>;
  }

  if (generations.length === 0) {
    return (
      <div className="p-12 text-center rounded-xl border border-dashed border-border/60 bg-muted/20">
        <h3 className="text-xl border-none font-medium text-muted-foreground">Your gallery is empty</h3>
        <p className="text-sm text-muted-foreground mt-2">Generate some media and hit the heart button to save them here.</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {generations.map((generation) => (
        <motion.div
           key={generation.id}
           initial={{ opacity: 0, y: 20 }}
           animate={{ opacity: 1, y: 0 }}
           transition={{ duration: 0.5 }}
        >
          {'images' in generation ? (
             <ImageGrid generation={generation} />
          ) : (
             <VideoGrid generation={generation} />
          )}
        </motion.div>
      ))}
    </div>
  );
}
