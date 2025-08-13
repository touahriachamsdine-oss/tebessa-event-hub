
import type { Contract, Offer, AppUser } from '@/types';

const CONTRACTS_STORAGE_KEY = 'demoContracts';

const initialSampleContracts: Contract[] = [];

export const getContracts = (): Contract[] => {
    if (typeof window === 'undefined') {
        return JSON.parse(JSON.stringify(initialSampleContracts));
    }
    try {
        const storedContracts = localStorage.getItem(CONTRACTS_STORAGE_KEY);
        return storedContracts ? JSON.parse(storedContracts) : [...initialSampleContracts];
    } catch (error) {
        console.error("Failed to parse contracts from localStorage:", error);
        return [...initialSampleContracts];
    }
};

export const saveContracts = (contracts: Contract[]): void => {
    if (typeof window !== 'undefined') {
        localStorage.setItem(CONTRACTS_STORAGE_KEY, JSON.stringify(contracts));
        window.dispatchEvent(new CustomEvent('contractsUpdated'));
    }
};

export const getContractById = (id: string): Contract | undefined => {
    return getContracts().find(c => c.id === id);
};

export const createContractFromOffer = (offer: Offer, enterprise: AppUser): Contract => {
    const contracts = getContracts();
    const now = new Date().toISOString();
    const newContract: Contract = {
        id: String(Date.now()),
        studentId: offer.authorId,
        enterpriseId: enterprise.email,
        studentName: offer.authorName,
        enterpriseName: enterprise.startupAffiliation || enterprise.name,
        title: offer.title,
        requestDetails: offer.description,
        price: offer.price,
        status: 'pending_enterprise_fill',
        createdAt: now,
        updatedAt: now,
    };
    saveContracts([...contracts, newContract]);
    return newContract;
};

export const updateContract = (id: string, updates: Partial<Omit<Contract, 'id' | 'createdAt'>>): Contract | undefined => {
    const contracts = getContracts();
    const index = contracts.findIndex(c => c.id === id);
    if (index === -1) return undefined;

    contracts[index] = { ...contracts[index], ...updates, updatedAt: new Date().toISOString() };
    saveContracts(contracts);
    return contracts[index];
};
