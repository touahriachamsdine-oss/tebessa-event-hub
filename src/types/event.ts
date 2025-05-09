
export interface Event {
  id: string;
  title: string;
  date: string; // Store as YYYY-MM-DD string
  time: string; // Store as HH:MM string (24-hour format)
  location: string;
  description: string;
  imageUrl: string;
  imageHint?: string;
  capacity?: number;
}
