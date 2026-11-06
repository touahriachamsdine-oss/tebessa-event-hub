import type { Startup, ChangeLogEntry } from '@/types';
export type { Startup as DeepTechStartup, StartupPriority, StartupStatus } from './deeptech-startups';
export { STARTUPS } from './deeptech-startups';
import {
  createDocument,
  getDocument,
  listDocuments,
  updateDocument
} from '@/lib/neon-client';

type StartupCreationData = {
  name: string;
  description: string;
  website?: string;
  photoUrls?: { value: string }[];
  department: string;
  projectType: 'classic' | 'startup';
  studentIds: string[];
  teacherIds: string[];
};

export const getStartups = () => listDocuments<Startup>('startups');

export const getStartupById = (id: string) =>
  id ? getDocument<Startup>('startups', id) : Promise.resolve(null);

export async function getStartupByName(name: string): Promise<Startup | undefined> {
  const startups = await listDocuments<Startup>('startups', { name });
  return startups[0];
}

export async function addStartup(startupData: StartupCreationData): Promise<Startup> {
  return createDocument('startups', {
    name: startupData.name,
    description: startupData.description,
    website: startupData.website || '',
    photoUrls: (startupData.photoUrls || []).map((photo) => photo.value).filter(Boolean),
    status: 'pending_approval',
    submittedAt: new Date().toISOString(),
    studentIds: startupData.studentIds,
    teacherIds: startupData.teacherIds,
    department: startupData.department,
    projectType: startupData.projectType,
    changeLog: []
  }) as Promise<Startup>;
}

export async function updateStartup(
  startupId: string,
  updatedDetails: Partial<Startup>,
  userId: string
): Promise<Startup> {
  const originalData = await getDocument<Startup>('startups', startupId);
  if (!originalData) throw new Error('Startup not found');

  const changes: ChangeLogEntry['changes'] = {};
  for (const key of Object.keys(updatedDetails) as Array<keyof Startup>) {
    if (originalData[key] !== updatedDetails[key]) {
      changes[key] = { from: originalData[key], to: updatedDetails[key] };
    }
  }
  const changeLog = [
    ...(originalData.changeLog || []),
    { userId, timestamp: new Date().toISOString(), changes }
  ];
  return updateDocument('startups', startupId, { ...updatedDetails, changeLog }) as Promise<Startup>;
}

export async function saveStartups(updatedStartups: Startup[]): Promise<void> {
  await Promise.all(
    updatedStartups.map(({ id, ...startup }) => updateDocument('startups', id, startup))
  );
}
