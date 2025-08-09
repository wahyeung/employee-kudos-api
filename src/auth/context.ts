import type { IncomingMessage } from 'http';

export type Role = 'EMPLOYEE' | 'MANAGER' | 'HR' | 'ADMIN';

export interface CurrentUser {
  id: string;
  displayName: string;
  role: Role;
  teamIds: string[];
}

export interface GraphQLContext {
  currentUser: CurrentUser | null;
}

/**
 * Build request-scoped context.
 * Rule of thumb:
 * - Accept Bearer token like "user:<id>" for the mock phase.
 * - In real life, verify JWT and fetch user from DB/IdP.
 */
export function buildContext(req: IncomingMessage): GraphQLContext {
  const auth = req.headers?.authorization || '';
  // Very naive mock auth: "Authorization: Bearer user:u1"
  const token = auth.startsWith('Bearer ') ? auth.slice(7) : '';
  let currentUser: CurrentUser | null = null;

  if (token.startsWith('user:')) {
    const id = token.split(':')[1];
    // For the first run, just hardcode two users.
    const directory: Record<string, CurrentUser> = {
      u1: { id: 'u1', displayName: 'Alice', role: 'EMPLOYEE', teamIds: ['t-ml'] },
      u2: { id: 'u2', displayName: 'Bob', role: 'MANAGER', teamIds: ['t-ml'] },
    };
    currentUser = directory[id] ?? null;
  }

  return { currentUser };
}