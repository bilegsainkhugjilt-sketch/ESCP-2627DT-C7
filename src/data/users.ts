// Fictional demo accounts for sign-in (US-09). The two people are the proto-personas from evidence.md §5.
// Nothing here is real: the names, addresses and passwords are invented and never leave the browser (NFR-09, NFR-14).
import type { User } from '../types/domain';
import { DEPOT } from './seedData';

export const users: User[] = [
  { id: 'U-1', name: 'Stefan Keller', role: 'dispatcher', email: 'stefan@voltlane.example', password: 'depot-2026', depot: DEPOT, workingHours: '05:30–14:30' },
  { id: 'U-2', name: 'Claudia Maier', role: 'operations', email: 'claudia@voltlane.example', password: 'report-2026', depot: DEPOT, workingHours: '08:00–17:00' },
];

export const userById = (id: string | null | undefined) => users.find((u) => u.id === id);
