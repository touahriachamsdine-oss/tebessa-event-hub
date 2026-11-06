import type { Contract, Offer, AppUser } from '@/types';
import { createDocument, getDocument, listDocuments, updateDocument } from '@/lib/neon-client';

export async function getContractsForUser(userId: string): Promise<Contract[]> {
  const [asStudent, asEnterprise] = await Promise.all([
    listDocuments<Contract>('contracts', { studentId: userId }),
    listDocuments<Contract>('contracts', { enterpriseId: userId })
  ]);
  return [...new Map([...asStudent, ...asEnterprise].map((contract) => [contract.id, contract])).values()]
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
}

export const getContractById = (id: string) => getDocument<Contract>('contracts', id);

export async function createContractFromOffer(offer: Offer, enterprise: AppUser): Promise<Contract> {
  const now = new Date().toISOString();
  return createDocument('contracts', {
    offerId: offer.id,
    studentId: offer.authorId,
    enterpriseId: enterprise.email,
    studentName: offer.authorName,
    enterpriseName: enterprise.startupAffiliation || enterprise.name,
    title: offer.title,
    requestDetails: offer.description,
    price: offer.price,
    status: 'pending_enterprise_fill',
    createdAt: now,
    updatedAt: now
  }) as Promise<Contract>;
}

export async function updateContract(
  id: string,
  updates: Partial<Omit<Contract, 'id' | 'createdAt'>>
): Promise<void> {
  await updateDocument('contracts', id, {
    ...updates,
    updatedAt: new Date().toISOString()
  });
}

export const getContracts = getContractsForUser;
