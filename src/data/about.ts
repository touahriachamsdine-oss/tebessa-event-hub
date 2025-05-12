
import type { AboutUsContent } from '@/types';

const ABOUT_US_STORAGE_KEY = 'demoAboutUsContent';

const defaultAboutUsContent: AboutUsContent = {
  description: "Welcome to the Tebessa University Incubator! We are dedicated to fostering innovation and supporting aspiring entrepreneurs within our university community. Our mission is to provide resources, mentorship, and a collaborative environment to help students and faculty turn their groundbreaking ideas into successful ventures. Explore our facilities and join us in building the future.",
  imageUrls: [
    "https://picsum.photos/seed/about1/800/600",
    "https://picsum.photos/seed/about2/800/600",
    "https://picsum.photos/seed/about3/800/600",
  ],
  imageHints: [
    "modern workspace",
    "collaborative meeting",
    "innovation lab",
  ]
};

export const getAboutUsContent = (): AboutUsContent => {
  if (typeof window !== 'undefined') {
    const storedContent = localStorage.getItem(ABOUT_US_STORAGE_KEY);
    if (storedContent) {
      try {
        const parsed = JSON.parse(storedContent) as AboutUsContent;
        // Ensure structure matches, especially if new fields are added later
        return {
          description: parsed.description || defaultAboutUsContent.description,
          imageUrls: Array.isArray(parsed.imageUrls) && parsed.imageUrls.length > 0 ? parsed.imageUrls : defaultAboutUsContent.imageUrls,
          imageHints: Array.isArray(parsed.imageHints) && parsed.imageHints.length === parsed.imageUrls.length ? parsed.imageHints : defaultAboutUsContent.imageHints,
        };
      } catch (e) {
        console.error("Failed to parse About Us content from localStorage", e);
        localStorage.setItem(ABOUT_US_STORAGE_KEY, JSON.stringify(defaultAboutUsContent));
        return JSON.parse(JSON.stringify(defaultAboutUsContent));
      }
    } else {
      localStorage.setItem(ABOUT_US_STORAGE_KEY, JSON.stringify(defaultAboutUsContent));
      return JSON.parse(JSON.stringify(defaultAboutUsContent));
    }
  }
  return JSON.parse(JSON.stringify(defaultAboutUsContent));
};

export const saveAboutUsContent = (content: AboutUsContent): void => {
  if (typeof window !== 'undefined') {
    localStorage.setItem(ABOUT_US_STORAGE_KEY, JSON.stringify(content));
    window.dispatchEvent(new CustomEvent('aboutUsUpdated'));
  }
  console.log("About Us content saved (simulated):", content);
};
