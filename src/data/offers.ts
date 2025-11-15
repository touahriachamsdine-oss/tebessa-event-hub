
import type { Offer, OfferType, AppUser } from '@/types';
import { addDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { collection, serverTimestamp } from 'firebase/firestore';
import { firestore } from '@/firebase/config';

// This file is now deprecated for data storage.
// It is kept for type definitions and potentially for seeding scripts in the future.
// All data operations are now performed directly with Firestore in the components.

export const createOffer = (
    data: { title: string; description: string; price: number; photoUrls?: string[] },
    user: AppUser,
    type: OfferType
): Promise<any> => {
    const offersCollectionRef = collection(firestore, 'offers');
    const newOffer = {
        ...data,
        type: type,
        authorId: user.email,
        authorName: `${user.name} ${user.familyName}`,
        authorRole: user.role,
        authorFaculty: user.faculty || null,
        authorAffiliation: user.startupAffiliation || null,
        createdAt: serverTimestamp(),
    };
    return addDocumentNonBlocking(offersCollectionRef, newOffer);
};

export const getOffers = (): Promise<Offer[]> => {
  console.warn("getOffers from mock data is deprecated. Data is now fetched from Firestore.");
  return Promise.resolve([]);
};

export const saveOffers = (offers: Offer[]): Promise<void> => {
  console.warn("saveOffers to mock data is deprecated. Data is now managed in Firestore.");
  return Promise.resolve();
};

export const deleteOffer = (offerId: string): Promise<void> => {
    console.warn("deleteOffer from mock data is deprecated. Data is now managed in Firestore.");
    return Promise.resolve();
}
