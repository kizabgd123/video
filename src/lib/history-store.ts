import localforage from 'localforage';

export interface HistoryGeneration {
  id: string;
  type: 'image' | 'video';
  prompt: string;
  images?: Array<{ url: string; imageBytes?: string; isSample?: boolean }>;
  videos?: string[];
  sourceImage?: string;
  timestamp: string; // ISO string
}

localforage.config({
  name: 'ai-media-generator',
  storeName: 'generation_history',
});

export const historyStore = {
  async saveItem(item: HistoryGeneration): Promise<void> {
    const items = await this.getItems();
    // Don't save duplicates
    if (!items.find(i => i.id === item.id)) {
      items.unshift(item);
      // Keep last 50 generations to avoid using too much storage
      if (items.length > 50) {
        items.length = 50;
      }
      await localforage.setItem('generation_history', items);
    }
  },

  async getItems(): Promise<HistoryGeneration[]> {
    const items = await localforage.getItem<HistoryGeneration[]>('generation_history');
    return items || [];
  },

  async clearHistory(): Promise<void> {
    await localforage.removeItem('generation_history');
  }
};
