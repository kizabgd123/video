"use client";

import { useState, useEffect } from "react";
import { galleryStore, SavedMediaItem } from "@/lib/gallery-store";

export function useGallery() {
  const [savedItemIds, setSavedItemIds] = useState<Set<string>>(new Set());
  const [savedItems, setSavedItems] = useState<SavedMediaItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadSavedItems();
  }, []);

  const loadSavedItems = async () => {
    try {
      const items = await galleryStore.getItems();
      setSavedItems(items);
      setSavedItemIds(new Set(items.map(i => i.id)));
    } catch (error) {
      console.error("Failed to load gallery items", error);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleSave = async (item: SavedMediaItem) => {
    try {
      if (savedItemIds.has(item.id)) {
        await galleryStore.removeItem(item.id);
        const newIds = new Set(savedItemIds);
        newIds.delete(item.id);
        setSavedItemIds(newIds);
        setSavedItems(prev => prev.filter(i => i.id !== item.id));
      } else {
        await galleryStore.saveItem(item);
        const newIds = new Set(savedItemIds);
        newIds.add(item.id);
        setSavedItemIds(newIds);
        setSavedItems(prev => [item, ...prev]);
      }
    } catch (error) {
      console.error("Failed to toggle save item", error);
    }
  };

  return {
    savedItemIds,
    savedItems,
    isLoading,
    toggleSave,
    loadSavedItems,
    isSaved: (id: string) => savedItemIds.has(id),
  };
}
