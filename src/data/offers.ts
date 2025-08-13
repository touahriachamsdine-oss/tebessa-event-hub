
import type { Offer, OfferType, AppUser } from '@/types';

const OFFERS_STORAGE_KEY = 'demoConnectOffers';

const initialSampleOffers: Offer[] = [];

export const getOffers = (): Offer[] => {
    if (typeof window === 'undefined') {
        return JSON.parse(JSON.stringify(initialSampleOffers));
    }
    try {
        const storedOffers = localStorage.getItem(OFFERS_STORAGE_KEY);
        return storedOffers ? JSON.parse(storedOffers) : [...initialSampleOffers];
    } catch (error) {
        console.error("Failed to parse offers from localStorage:", error);
        return [...initialSampleOffers];
    }
};

export const saveOffers = (offers: Offer[]): void => {
    if (typeof window !== 'undefined') {
        localStorage.setItem(OFFERS_STORAGE_KEY, JSON.stringify(offers));
        window.dispatchEvent(new CustomEvent('offersUpdated'));
    }
};

export const createOffer = (
    data: { title: string; description: string; price: number; photoUrls?: string[] },
    user: AppUser,
    type: OfferType
): Offer => {
    const offers = getOffers();
    const now = new Date().toISOString();
    const newOffer: Offer = {
        ...data,
        id: String(Date.now()),
        type: type,
        authorId: user.email,
        authorName: `${user.name} ${user.familyName}`,
        authorRole: user.role,
        authorFaculty: user.faculty, // Add faculty to the offer object
        authorAffiliation: user.startupAffiliation || '',
        createdAt: now,
    };
    saveOffers([newOffer, ...offers]);
    return newOffer;
};

export const deleteOffer = (offerId: string): void => {
    let offers = getOffers();
    offers = offers.filter(o => o.id !== offerId);
    saveOffers(offers);
};
