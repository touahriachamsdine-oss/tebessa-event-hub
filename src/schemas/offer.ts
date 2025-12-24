
import { z } from "zod";

export const offerFormSchema = z.object({
  title: z.string().min(5, "Title must be at least 5 characters.").max(100, "Title cannot exceed 100 characters."),
  description: z.string().min(20, "Description must be at least 20 characters.").max(1500, "Description cannot exceed 1500 characters."),
  price: z.coerce.number({invalid_type_error: "Price must be a number."}).positive("Price must be a positive number."),
  photoUrls: z.array(
    z.string().url({ message: "Each photo URL must be a valid URL." }).min(1, "URL cannot be empty.")
  ).max(3, "You can add a maximum of 3 photos.").optional(),
});

export type OfferFormData = z.infer<typeof offerFormSchema>;
