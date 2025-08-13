
import type { Contract } from '@/types';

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

export const createContract = (data: Omit<Contract, 'id' | 'createdAt' | 'updatedAt' | 'status' | 'studentPaymentConfirmation' | 'enterprisePaymentConfirmation'>): Contract => {
    const contracts = getContracts();
    const now = new Date().toISOString();
    const newContract: Contract = {
        ...data,
        id: String(Date.now()),
        createdAt: now,
        updatedAt: now,
        status: 'pending_enterprise_fill',
        studentPaymentConfirmation: false,
        enterprisePaymentConfirmation: false,
    };
    saveContracts([...contracts, newContract]);
    return newContract;
};

export const updateContract = (id: string, updates: Partial<Contract>): Contract | undefined => {
    const contracts = getContracts();
    const index = contracts.findIndex(c => c.id === id);
    if (index === -1) return undefined;

    contracts[index] = { ...contracts[index], ...updates, updatedAt: new Date().toISOString() };
    saveContracts(contracts);
    return contracts[index];
};
