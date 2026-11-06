import type { Offer } from '@/types';
import { deleteDocument, listDocuments } from '@/lib/neon-client';

export const getOffers = () => listDocuments<Offer>('offers');

export const deleteOffer = (offerId: string) => deleteDocument('offers', offerId);
