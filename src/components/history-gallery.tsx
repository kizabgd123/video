"use client";

import { useState, useEffect, useMemo } from "react";
import { ImageGrid } from "@/components/image-grid";
import { VideoGrid } from "@/components/video-grid";
import { FocusedMediaView } from "@/components/focused-media-view";
import { historyStore, HistoryGeneration } from "@/lib/history-store";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Trash2Icon } from "lucide-react";

export function HistoryGallery() {
  const [historyItems, setHistoryItems] = useState<HistoryGeneration[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [focusedView, setFocusedView] = useState<{
    isOpen: boolean;
    mediaItems: Array<{
      id: string;
      type: 'image' | 'video';
      url: string;
      prompt: string;
      timestamp: Date;
      sourceImage?: string;
    }>;
    initialIndex: number;
  }>({ isOpen: false, mediaItems: [], initialIndex: 0 });

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    try {
      const items = await historyStore.getItems();
      setHistoryItems(items);
    } catch (error) {
      console.error("Failed to load generation history", error);
    } finally {
      setIsLoading(false);
    }
  };

  const clearHistory = async () => {
    if (confirm("Are you sure you want to clear your entire generation history?")) {
      await historyStore.clearHistory();
      setHistoryItems([]);
    }
  };

  const generations = useMemo(() => {
    return historyItems.map(item => {
      if (item.type === 'image') {
        return {
          id: item.id,
          prompt: item.prompt,
          type: 'image' as const,
          timestamp: new Date(item.timestamp),
          isLoading: false,
          images: item.images || []
        };
      } else {
        return {
          id: item.id,
          prompt: item.prompt,
          type: 'video' as const,
          timestamp: new Date(item.timestamp),
          isLoading: false,
          videos: item.videos || [],
          sourceImage: item.sourceImage,
        };
      }
    });
  }, [historyItems]);

  const openFocusedView = (generationId: string, itemIndex: number) => {
    const mediaItems: Array<{
      id: string;
      type: 'image' | 'video';
      url: string;
      prompt: string;
      timestamp: Date;
      sourceImage?: string;
    }> = [];

    let globalIndex = 0;
    
    for (let i = 0; i < generations.length; i++) {
      const gen = generations[i];
      if (gen.isLoading) continue;
      
      let itemsCount = 0;
      if (gen.type === 'image' && gen.images) {
        gen.images.forEach((img, idx) => {
          mediaItems.push({
            id: `${gen.id}-img-${idx}`,
            type: 'image',
            url: img.url,
            prompt: gen.prompt,
            timestamp: gen.timestamp,
          });
        });
        itemsCount = gen.images.length;
      } else if (gen.type === 'video' && gen.videos) {
        gen.videos.forEach((vid, idx) => {
          mediaItems.push({
            id: `${gen.id}-vid-${idx}`,
            type: 'video',
            url: vid,
            prompt: gen.prompt,
            timestamp: gen.timestamp,
            sourceImage: gen.sourceImage,
          });
        });
        itemsCount = gen.videos.length;
      }

      if (gen.id === generationId) {
        globalIndex = mediaItems.length - itemsCount + itemIndex;
      }
    }

    setFocusedView({
      isOpen: true,
      mediaItems,
      initialIndex: globalIndex,
    });
  };

  if (isLoading) {
    return <div className="text-center py-10 text-muted-foreground animate-pulse">Loading history...</div>;
  }

  if (generations.length === 0) {
    return (
      <div className="p-12 text-center rounded-xl border border-dashed border-border/60 bg-muted/20">
        <h3 className="text-xl border-none font-medium text-muted-foreground">No history yet</h3>
        <p className="text-sm text-muted-foreground mt-2">Your past generations will appear here.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-end pr-2">
        <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-destructive" onClick={clearHistory}>
          <Trash2Icon className="w-4 h-4 mr-2" />
          Clear History
        </Button>
      </div>

      <div className="space-y-8">
        {generations.map((generation) => (
          <motion.div
             key={generation.id}
             initial={{ opacity: 0, y: 20 }}
             animate={{ opacity: 1, y: 0 }}
             transition={{ duration: 0.5 }}
          >
            {generation.type === "image" ? (
               <ImageGrid generation={generation} onViewFullscreen={openFocusedView} />
            ) : (
               <VideoGrid generation={generation} onViewFullscreen={openFocusedView} />
            )}
          </motion.div>
        ))}
      </div>

      <FocusedMediaView
        isOpen={focusedView.isOpen}
        onClose={() => setFocusedView(prev => ({ ...prev, isOpen: false }))}
        mediaItems={focusedView.mediaItems}
        initialIndex={focusedView.initialIndex}
      />
    </div>
  );
}
