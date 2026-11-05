
import { z } from "zod";

export const inventoryItemFormSchema = z.object({
  name: z.string().min(2, { message: "Item name must be at least 2 characters." }).max(100, { message: "Item name must be less than 100 characters." }),
  category: z.enum(['electrical', 'chemical', 'other'], { required_error: "Please select a category." }),
  quantity: z.coerce.number({invalid_type_error: "Quantity must be a number."}).int("Quantity must be a whole number.").min(0, "Quantity cannot be negative."),
  unit: z.string().min(1, { message: "Unit is required (e.g., pcs, ml, g)." }).max(20, { message: "Unit must be less than 20 characters." }),
});

export type InventoryItemFormData = z.infer<typeof inventoryItemFormSchema>;

// Schema for adjusting quantity (not directly used in a form, but for validation logic if needed)
export const adjustQuantitySchema = z.object({
  change: z.coerce.number().int("Change amount must be a whole number."),
});
export type AdjustQuantityData = z.infer<typeof adjustQuantitySchema>;
