
import type { Event } from '@/types/event';

const NEW_IMAGE_URL = "https://img.freepik.com/free-vector/startup-words-illustration_3107719.jpg";
const NEW_IMAGE_HINT = "startup illustration";

// This will be the "source of truth" for the demo.
// In a real app, this would be fetched from a database.
export const sampleEventsData: Event[] = [
  {
    id: "1",
    title: "Tech Innovators Meetup",
    date: "2024-10-26",
    time: "18:00",
    location: "Innovation Hub, Tebessa University",
    description: "Join us for an evening of networking and inspiring talks from local tech leaders.",
    imageUrl: NEW_IMAGE_URL,
    imageHint: NEW_IMAGE_HINT,
    capacity: 100,
  },
  {
    id: "2",
    title: "Startup Pitch Competition",
    date: "2024-11-05",
    time: "14:00",
    location: "Main Auditorium, City Center",
    description: "Witness the next generation of entrepreneurs pitch their groundbreaking ideas.",
    imageUrl: NEW_IMAGE_URL,
    imageHint: NEW_IMAGE_HINT,
    capacity: 150,
  },
  {
    id: "3",
    title: "AI & Future Tech Workshop",
    date: "2024-11-12",
    time: "09:00",
    location: "Faculty of Sciences, Tebessa",
    description: "A full-day hands-on workshop exploring the latest advancements in AI.",
    imageUrl: NEW_IMAGE_URL,
    imageHint: NEW_IMAGE_HINT,
    capacity: 50,
  },
];

// Function to simulate fetching all events
// Returns a deep copy to prevent direct mutation of the source array
// and to simulate fetching fresh data.
export const getEvents = (): Event[] => {
  // In a real app, an actual fetch would occur here.
  // For the demo, we use localStorage to persist modifications (add/delete/edit)
  // within the same session for a slightly more interactive demo.
  if (typeof window !== 'undefined') {
    const storedEvents = localStorage.getItem('demoEvents');
    if (storedEvents) {
      try {
        // Ensure existing events from localStorage have imageHint and correct image URL if they were old placeholders
        const parsedEvents: Event[] = JSON.parse(storedEvents);
        return parsedEvents.map(event => {
          const isPlaceholderImage = event.imageUrl?.includes('picsum.photos');
          return {
            ...event,
            imageUrl: isPlaceholderImage || !event.imageUrl ? NEW_IMAGE_URL : event.imageUrl,
            imageHint: event.imageHint || NEW_IMAGE_HINT,
          };
        });
      } catch (e) {
        console.error("Failed to parse events from localStorage", e);
        // Fallback to sampleEventsData if localStorage is corrupt
        const eventsWithDefaults = sampleEventsData.map(event => ({ ...event, imageUrl: NEW_IMAGE_URL, imageHint: NEW_IMAGE_HINT }));
        localStorage.setItem('demoEvents', JSON.stringify(eventsWithDefaults));
        return JSON.parse(JSON.stringify(eventsWithDefaults));
      }
    } else {
      const eventsWithDefaults = sampleEventsData.map(event => ({ ...event, imageUrl: NEW_IMAGE_URL, imageHint: NEW_IMAGE_HINT }));
      localStorage.setItem('demoEvents', JSON.stringify(eventsWithDefaults));
      return JSON.parse(JSON.stringify(eventsWithDefaults));
    }
  }
  // Fallback for server-side rendering or if window is not defined
  const eventsWithDefaultsSsr = sampleEventsData.map(event => ({ ...event, imageUrl: NEW_IMAGE_URL, imageHint: NEW_IMAGE_HINT }));
  return JSON.parse(JSON.stringify(eventsWithDefaultsSsr));
};

// Function to simulate fetching a single event by ID
export const getEventById = (id: string): Event | undefined => {
  const currentEvents = getEvents(); // Use getEvents to ensure we're checking the potentially modified list
  const event = currentEvents.find(event => event.id === id);
  if (event) {
    const isPlaceholderImage = event.imageUrl?.includes('picsum.photos');
    return { 
        ...event, 
        imageUrl: isPlaceholderImage || !event.imageUrl ? NEW_IMAGE_URL : event.imageUrl,
        imageHint: event.imageHint || NEW_IMAGE_HINT 
    };
  }
  return undefined;
};

// Function to simulate saving events (e.g., after add, edit, delete)
// In a real app, this would be separate API calls for add, update, delete.
export const saveEvents = (updatedEvents: Event[]): void => {
  if (typeof window !== 'undefined') {
    const eventsToSave = updatedEvents.map(event => {
       const isPlaceholderImage = event.imageUrl?.includes('picsum.photos');
      return {
        ...event,
        imageUrl: isPlaceholderImage || !event.imageUrl ? NEW_IMAGE_URL : event.imageUrl,
        imageHint: event.imageHint || NEW_IMAGE_HINT,
      }
    });
    localStorage.setItem('demoEvents', JSON.stringify(eventsToSave));
     // Dispatch a custom event that AdminEventsPage can listen to
    window.dispatchEvent(new CustomEvent('eventsUpdated'));
  }
  console.log("Events saved (simulated):", updatedEvents);
};
