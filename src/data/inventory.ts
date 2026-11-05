
import type { InventoryItem, InventoryCategory } from '@/types/inventory';

const INVENTORY_STORAGE_KEY = 'demoLabInventory';

const initialSampleInventory: InventoryItem[] = [
  { id: 'item-1', name: 'Resistors (1K Ohm)', category: 'electrical', quantity: 100, unit: 'pcs', lastUpdatedAt: new Date().toISOString(), addedBy: 'admin@example.com', lastModifiedBy: 'admin@example.com' },
  { id: 'item-2', name: 'LEDs (Red)', category: 'electrical', quantity: 50, unit: 'pcs', lastUpdatedAt: new Date().toISOString(), addedBy: 'admin@example.com', lastModifiedBy: 'admin@example.com' },
  { id: 'item-3', name: 'Hydrochloric Acid (1M)', category: 'chemical', quantity: 500, unit: 'ml', lastUpdatedAt: new Date().toISOString(), addedBy: 'admin@example.com', lastModifiedBy: 'admin@example.com' },
  { id: 'item-4', name: 'Beakers (250ml)', category: 'other', quantity: 10, unit: 'pcs', lastUpdatedAt: new Date().toISOString(), addedBy: 'admin@example.com', lastModifiedBy: 'admin@example.com' },
];

export const getInventoryItems = (): InventoryItem[] => {
  if (typeof window !== 'undefined') {
    const storedItems = localStorage.getItem(INVENTORY_STORAGE_KEY);
    if (storedItems) {
      try {
        // Ensure all items have addedBy and lastModifiedBy
        const parsedItems = JSON.parse(storedItems) as InventoryItem[];
        return parsedItems.map(item => ({
          ...item,
          addedBy: item.addedBy || 'unknown@example.com', // Fallback for old data
          lastModifiedBy: item.lastModifiedBy || item.addedBy || 'unknown@example.com' // Fallback
        }));
      } catch (e) {
        console.error("Failed to parse inventory items from localStorage", e);
        localStorage.setItem(INVENTORY_STORAGE_KEY, JSON.stringify(initialSampleInventory));
        return JSON.parse(JSON.stringify(initialSampleInventory));
      }
    } else {
      localStorage.setItem(INVENTORY_STORAGE_KEY, JSON.stringify(initialSampleInventory));
      return JSON.parse(JSON.stringify(initialSampleInventory));
    }
  }
  return JSON.parse(JSON.stringify(initialSampleInventory));
};

export const saveInventoryItems = (items: InventoryItem[]): void => {
  if (typeof window !== 'undefined') {
    localStorage.setItem(INVENTORY_STORAGE_KEY, JSON.stringify(items));
    window.dispatchEvent(new CustomEvent('inventoryUpdated'));
  }
};

export const addInventoryItem = (
  itemData: { name: string; category: InventoryCategory; quantity: number; unit: string },
  addedByEmail: string
): InventoryItem => {
  const currentItems = getInventoryItems();
  const newItem: InventoryItem = {
    id: String(Date.now()) + Math.random().toString(36).substring(2, 7),
    ...itemData,
    lastUpdatedAt: new Date().toISOString(),
    addedBy: addedByEmail,
    lastModifiedBy: addedByEmail, // Initially, creator is also the last modifier
  };
  const updatedItems = [...currentItems, newItem];
  saveInventoryItems(updatedItems);
  return newItem;
};

export const updateInventoryItemQuantity = (itemId: string, change: number, updatedByEmail: string): InventoryItem | undefined => {
  const currentItems = getInventoryItems();
  const itemIndex = currentItems.findIndex(item => item.id === itemId);
  if (itemIndex === -1) return undefined;

  const newQuantity = currentItems[itemIndex].quantity + change;
  if (newQuantity < 0) {
    console.warn("Attempted to set negative quantity for item:", itemId);
    return undefined; 
  }

  currentItems[itemIndex].quantity = newQuantity;
  currentItems[itemIndex].lastUpdatedAt = new Date().toISOString();
  currentItems[itemIndex].lastModifiedBy = updatedByEmail; // Only update lastModifiedBy
  saveInventoryItems(currentItems);
  return currentItems[itemIndex];
};

export const removeInventoryItem = (itemId: string): boolean => {
  let currentItems = getInventoryItems();
  const initialLength = currentItems.length;
  currentItems = currentItems.filter(item => item.id !== itemId);
  if (currentItems.length < initialLength) {
    saveInventoryItems(currentItems);
    return true;
  }
  return false;
};
