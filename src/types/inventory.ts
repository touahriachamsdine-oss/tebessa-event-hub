
export type InventoryCategory = 'electrical' | 'chemical' | 'other';

export interface InventoryItem {
  id: string;
  name: string;
  category: InventoryCategory;
  quantity: number;
  unit: string; // e.g., pcs, ml, g, meters
  lastUpdatedAt: string; // ISO date string
  addedBy: string; // User email or ID of the creator
  lastModifiedBy: string; // User email or ID of the last modifier
}
