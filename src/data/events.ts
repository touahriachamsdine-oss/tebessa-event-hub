
import type { Event } from '@/types/event';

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
    imageUrl: "https://picsum.photos/seed/event1/400/250",
    imageHint: "technology conference",
    capacity: 100,
  },
  {
    id: "2",
    title: "Startup Pitch Competition",
    date: "2024-11-05",
    time: "14:00",
    location: "Main Auditorium, City Center",
    description: "Witness the next generation of entrepreneurs pitch their groundbreaking ideas.",
    imageUrl: "https://picsum.photos/seed/event2/400/250",
    imageHint: "startup pitch",
    capacity: 150,
  },
  {
    id: "3",
    title: "AI & Future Tech Workshop",
    date: "2024-11-12",
    time: "09:00",
    location: "Faculty of Sciences, Tebessa",
    description: "A full-day hands-on workshop exploring the latest advancements in AI.",
    imageUrl: "https://picsum.photos/seed/event3/400/250",
    imageHint: "AI workshop",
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
        return JSON.parse(storedEvents);
      } catch (e) {
        console.error("Failed to parse events from localStorage", e);
        // Fallback to sampleEventsData if localStorage is corrupt
        localStorage.setItem('demoEvents', JSON.stringify(sampleEventsData));
        return JSON.parse(JSON.stringify(sampleEventsData));
      }
    } else {
      localStorage.setItem('demoEvents', JSON.stringify(sampleEventsData));
      return JSON.parse(JSON.stringify(sampleEventsData));
    }
  }
  // Fallback for server-side rendering or if window is not defined
  return JSON.parse(JSON.stringify(sampleEventsData));
};

// Function to simulate fetching a single event by ID
export const getEventById = (id: string): Event | undefined => {
  const currentEvents = getEvents(); // Use getEvents to ensure we're checking the potentially modified list
  return currentEvents.find(event => event.id === id);
};

// Function to simulate saving events (e.g., after add, edit, delete)
// In a real app, this would be separate API calls for add, update, delete.
export const saveEvents = (updatedEvents: Event[]): void => {
  if (typeof window !== 'undefined') {
    localStorage.setItem('demoEvents', JSON.stringify(updatedEvents));
     // Dispatch a custom event that AdminEventsPage can listen to
    window.dispatchEvent(new CustomEvent('eventsUpdated'));
  }
  console.log("Events saved (simulated):", updatedEvents);
};
