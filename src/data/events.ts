
import type { Event } from '@/types/event';

const NEW_IMAGE_URL = "https://img.freepik.com/free-vector/startup-words-illustration_3107719.jpg";
const NEW_IMAGE_HINT = "startup illustration";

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

export const getEvents = (): Promise<Event[]> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      if (typeof window !== 'undefined') {
        const storedEvents = localStorage.getItem('demoEvents');
        if (storedEvents) {
          try {
            const parsedEvents: Event[] = JSON.parse(storedEvents);
            resolve(parsedEvents.map(event => {
              const isPlaceholderImage = event.imageUrl?.includes('picsum.photos');
              return {
                ...event,
                imageUrl: isPlaceholderImage || !event.imageUrl ? NEW_IMAGE_URL : event.imageUrl,
                imageHint: event.imageHint || NEW_IMAGE_HINT,
              };
            }));
          } catch (e) {
            console.error("Failed to parse events from localStorage", e);
            const eventsWithDefaults = sampleEventsData.map(event => ({ ...event, imageUrl: NEW_IMAGE_URL, imageHint: NEW_IMAGE_HINT }));
            localStorage.setItem('demoEvents', JSON.stringify(eventsWithDefaults));
            resolve(JSON.parse(JSON.stringify(eventsWithDefaults)));
          }
        } else {
          const eventsWithDefaults = sampleEventsData.map(event => ({ ...event, imageUrl: NEW_IMAGE_URL, imageHint: NEW_IMAGE_HINT }));
          localStorage.setItem('demoEvents', JSON.stringify(eventsWithDefaults));
          resolve(JSON.parse(JSON.stringify(eventsWithDefaults)));
        }
      } else {
        const eventsWithDefaultsSsr = sampleEventsData.map(event => ({ ...event, imageUrl: NEW_IMAGE_URL, imageHint: NEW_IMAGE_HINT }));
        resolve(JSON.parse(JSON.stringify(eventsWithDefaultsSsr)));
      }
    }, 50);
  });
};

export const getEventById = async (id: string): Promise<Event | undefined> => {
  const currentEvents = await getEvents();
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

export const saveEvents = (updatedEvents: Event[]): Promise<void> => {
  return new Promise((resolve) => {
    setTimeout(() => {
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
        window.dispatchEvent(new CustomEvent('eventsUpdated'));
      }
      console.log("Events saved (simulated):", updatedEvents);
      resolve();
    }, 50);
  });
};
