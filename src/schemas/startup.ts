
import { z } from "zod";

export const startupProfileSchema = z.object({
  description: z.string().min(10, { message: "Description must be at least 10 characters." }).max(1000, { message: "Description must be less than 1000 characters."}),
  website: z.string().url({ message: "Please enter a valid URL." }).optional().or(z.literal('')),
  photoUrls: z.array(
      z.string().url({ message: "Each photo URL must be a valid URL." })
    ).max(5, { message: "You can add a maximum of 5 photo URLs." }).optional(),
});

export type StartupProfileFormData = z.infer<typeof startupProfileSchema>;
