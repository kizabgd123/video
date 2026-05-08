import localforage from 'localforage';

export interface SavedMediaItem {
  id: string; // Unique ID for the saved media
  generationId: string;
  type: 'image' | 'video';
  url: string;
  imageBytes?: string;
  sourceImage?: string;
  prompt: string;
  timestamp: string; // ISO string to safely serialize
}

localforage.config({
  name: 'ai-media-generator',
  storeName: 'gallery_items',
});

export const galleryStore = {
  async saveItem(item: SavedMediaItem): Promise<void> {
    const items = await this.getItems();
    // Don't save duplicates
    if (!items.find(i => i.id === item.id)) {
      items.unshift(item);
      await localforage.setItem('gallery_items', items);
    }
  },

  async removeItem(id: string): Promise<void> {
    const items = await this.getItems();
    const newItems = items.filter(item => item.id !== id);
    await localforage.setItem('gallery_items', newItems);
  },

  async getItems(): Promise<SavedMediaItem[]> {
    const items = await localforage.getItem<SavedMediaItem[]>('gallery_items');
    return items || [];
  },

  async isSaved(id: string): Promise<boolean> {
    const items = await this.getItems();
    return items.some(item => item.id === id);
  }
};
