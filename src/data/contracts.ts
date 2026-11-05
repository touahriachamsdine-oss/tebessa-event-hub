
import type { Contract, Offer, AppUser } from '@/types';
import { collection, addDoc, serverTimestamp, doc, getDoc, updateDoc, query, where, getDocs } from 'firebase/firestore';
import { firestore } from '@/firebase/config';
import { addDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { updateDocumentNonBlocking } from '@/firebase/non-blocking-updates';

export const getContractsForUser = async (userId: string): Promise<Contract[]> => {
  if (!firestore) return [];
  const contractsRef = collection(firestore, 'contracts');
  const q1 = query(contractsRef, where('studentId', '==', userId));
  const q2 = query(contractsRef, where('enterpriseId', '==', userId));

  const [studentContractsSnap, enterpriseContractsSnap] = await Promise.all([
      getDocs(q1),
      getDocs(q2)
  ]);

  const contracts: Contract[] = [];
  const addContract = (doc: any) => {
      const data = doc.data();
      // Convert Firestore Timestamps to ISO strings if they exist
      const formattedData = {
        ...data,
        createdAt: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : data.createdAt,
        updatedAt: data.updatedAt?.toDate ? data.updatedAt.toDate().toISOString() : data.updatedAt,
      };
      contracts.push({ id: doc.id, ...formattedData } as Contract);
  };
  
  studentContractsSnap.forEach(addContract);
  enterpriseContractsSnap.forEach(addContract);
  
  return contracts.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(b.updatedAt).getTime());
};

export const getContractById = async (id: string): Promise<Contract | null> => {
    if (!firestore) return null;
    const contractRef = doc(firestore, 'contracts', id);
    const docSnap = await getDoc(contractRef);

    if (docSnap.exists()) {
        const data = docSnap.data();
        return {
            id: docSnap.id,
            ...data,
            createdAt: data.createdAt.toDate().toISOString(),
            updatedAt: data.updatedAt.toDate().toISOString(),
        } as Contract;
    }
    return null;
};


export const createContractFromOffer = async (offer: Offer, enterprise: AppUser): Promise<Contract> => {
    const newContractData = {
        studentId: offer.authorId,
        enterpriseId: enterprise.email,
        studentName: offer.authorName,
        enterpriseName: enterprise.startupAffiliation || enterprise.name,
        title: offer.title,
        requestDetails: offer.description,
        price: offer.price,
        status: 'pending_enterprise_fill' as const,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
    };
    const docRef = await addDocumentNonBlocking(collection(firestore, 'contracts'), newContractData);
    return { id: docRef.id, ...newContractData, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
};

export const updateContract = (id: string, updates: Partial<Omit<Contract, 'id' | 'createdAt'>>): void => {
    const docRef = doc(firestore, 'contracts', id);
    const dataToUpdate = { ...updates, updatedAt: serverTimestamp() };
    updateDocumentNonBlocking(docRef, dataToUpdate);
};

export const getContracts = getContractsForUser; // Alias for backward compatibility
