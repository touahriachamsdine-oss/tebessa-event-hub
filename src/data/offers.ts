
import { collection, getDocs, deleteDoc, doc } from 'firebase/firestore';
import { firestore } from '@/firebase/config';
import type { Offer } from '@/types';
import { deleteDocumentNonBlocking } from '@/firebase/non-blocking-updates';

export const getOffers = async (): Promise<Offer[]> => {
    const offersCollectionRef = collection(firestore, 'offers');
    const querySnapshot = await getDocs(offersCollectionRef);
    const offers: Offer[] = [];
    querySnapshot.forEach((doc) => {
        offers.push({ id: doc.id, ...doc.data() } as Offer);
    });
    return offers;
};

export const deleteOffer = (offerId: string): void => {
    const offerDocRef = doc(firestore, 'offers', offerId);
    deleteDocumentNonBlocking(offerDocRef);
};
