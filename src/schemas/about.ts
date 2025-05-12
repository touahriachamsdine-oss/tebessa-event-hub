
import { z } from "zod";

export const aboutUsFormSchema = z.object({
  description: z.string().min(50, "Description must be at least 50 characters.").max(2000, "Description cannot exceed 2000 characters."),
  imageUrls: z.array(
    z.string().url({ message: "Each image URL must be a valid URL." }).min(1, "Image URL cannot be empty.")
  ).min(1, "At least one image URL is required.").max(5, "You can add a maximum of 5 images."),
  imageHints: z.array(
    z.string().min(1, "Image hint cannot be empty.").max(50, "Hint should be 1-2 words and less than 50 characters.")
  ).min(1).max(5),
}).refine(data => data.imageUrls.length === data.imageHints.length, {
    message: "Number of image URLs and hints must match.",
    path: ["imageHints"], 
});

export type AboutUsFormData = z.infer<typeof aboutUsFormSchema>;
