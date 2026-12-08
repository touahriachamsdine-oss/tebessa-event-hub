
import { z } from "zod";

export const eventFormSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters long."),
  description: z.string().min(10, "Description must be at least 10 characters long."),
  date: z.date({ required_error: "Event date is required." }),
  time: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, "Invalid time format (HH:MM e.g. 14:30)."),
  location: z.string().min(3, "Location is required."),
  category: z.enum(['workshop', 'meetup', 'competition', 'seminar', 'other'], { required_error: "Please select a category." }),
  materialsUrl: z.string().url({ message: "Please enter a valid URL for the materials." }).optional().or(z.literal('')),
  capacity: z.coerce.number().int().positive().optional(),
  imageUrl: z
    .string()
    .refine(
      (value) => value.startsWith('/api/images/') || z.string().url().safeParse(value).success,
      { message: "Please upload an image or enter a valid image URL." },
    )
    .optional()
    .or(z.literal('')),
  imageHint: z.string().max(50, "Hint should be 1-2 words and less than 50 characters.").optional().or(z.literal('')),
});

export type EventFormData = z.infer<typeof eventFormSchema>;
