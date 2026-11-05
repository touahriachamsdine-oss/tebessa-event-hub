
import type { AboutUsContent } from '@/types';

const ABOUT_US_STORAGE_KEY = 'demoAboutUsContent';

const defaultAboutUsContent: AboutUsContent = {
  description: "Welcome to the Tebessa University Incubator! We are dedicated to fostering innovation and supporting aspiring entrepreneurs within our university community. Our mission is to provide resources, mentorship, and a collaborative environment to help students and faculty turn their groundbreaking ideas into successful ventures. Explore our facilities and join us in building the future.",
  imageUrls: [
    "https://placehold.co/800x600.png",
    "https://placehold.co/800x600.png",
    "https://placehold.co/800x600.png",
  ],
  imageHints: [
    "modern workspace",
    "collaborative meeting",
    "innovation lab",
  ],
  imageDescriptions: [
    "Our state-of-the-art facilities provide a modern and inspiring workspace, designed to foster creativity and productivity among our entrepreneurs.",
    "Collaboration is at the heart of our incubator. This image captures a glimpse into one of our many collaborative meetings where ideas flourish and partnerships are formed.",
    "The innovation lab is where groundbreaking ideas come to life. Equipped with the latest technology, it's a space for students and faculty to experiment and develop their tech projects."
  ]
};

export const getAboutUsContent = (): Promise<AboutUsContent> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      if (typeof window !== 'undefined') {
        const storedContent = localStorage.getItem(ABOUT_US_STORAGE_KEY);
        if (storedContent) {
          try {
            const parsed = JSON.parse(storedContent) as AboutUsContent;
            
            const imageUrls = Array.isArray(parsed.imageUrls) && parsed.imageUrls.length > 0 
                              ? parsed.imageUrls.map(url => url || "https://placehold.co/800x600.png") // Replace empty/null URLs
                              : defaultAboutUsContent.imageUrls;

            const imageHints = Array.isArray(parsed.imageHints) && parsed.imageHints.length === imageUrls.length 
                              ? parsed.imageHints 
                              : defaultAboutUsContent.imageHints.slice(0, imageUrls.length);
            
            const imageDescriptions = Array.isArray(parsed.imageDescriptions) && parsed.imageDescriptions.length === imageUrls.length
                              ? parsed.imageDescriptions
                              : defaultAboutUsContent.imageDescriptions.slice(0, imageUrls.length);

            resolve({
              description: parsed.description || defaultAboutUsContent.description,
              imageUrls: imageUrls,
              imageHints: imageHints.map((hint, i) => hint || defaultAboutUsContent.imageHints[i] || "technology business"),
              imageDescriptions: imageDescriptions.map((desc, i) => desc || defaultAboutUsContent.imageDescriptions[i] || "Incubator activity."),
            });
          } catch (e) {
            console.error("Failed to parse About Us content from localStorage", e);
            localStorage.setItem(ABOUT_US_STORAGE_KEY, JSON.stringify(defaultAboutUsContent));
            resolve(JSON.parse(JSON.stringify(defaultAboutUsContent)));
          }
        } else {
          localStorage.setItem(ABOUT_US_STORAGE_KEY, JSON.stringify(defaultAboutUsContent));
          resolve(JSON.parse(JSON.stringify(defaultAboutUsContent)));
        }
      } else {
        resolve(JSON.parse(JSON.stringify(defaultAboutUsContent)));
      }
    }, 50); // Simulate async
  });
};

export const saveAboutUsContent = (content: AboutUsContent): Promise<void> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      if (typeof window !== 'undefined') {
        // Ensure URLs are not empty when saving
        const contentToSave: AboutUsContent = {
            ...content,
            imageUrls: content.imageUrls.map(url => url || "https://placehold.co/800x600.png"),
            imageHints: content.imageHints.map((hint, i) => hint || content.imageUrls[i]?.includes("placehold.co") ? "placeholder image" : "technology business"),
            imageDescriptions: content.imageDescriptions.map((desc, i) => desc || "Incubator activity.")
        };
        localStorage.setItem(ABOUT_US_STORAGE_KEY, JSON.stringify(contentToSave));
        window.dispatchEvent(new CustomEvent('aboutUsUpdated'));
      }
      console.log("About Us content saved (simulated):", content);
      resolve();
    }, 50); // Simulate async
  });
};
