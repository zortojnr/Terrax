import type { User, RegisterData, Permission, UserRole } from '../contexts/AuthContext'

const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  admin: [
    'users.create',
    'users.read',
    'users.update',
    'users.delete',
    'properties.create',
    'properties.read',
    'properties.update',
    'properties.delete',
    'clients.create',
    'clients.read',
    'clients.update',
    'clients.delete',
    'analytics.read',
    'settings.update',
    'marketing.manage',
  ],
  agent: [
    'properties.create',
    'properties.read',
    'properties.update',
    'properties.delete',
    'clients.create',
    'clients.read',
    'clients.update',
    'clients.delete',
    'analytics.read',
    'marketing.manage',
  ],
  client: ['properties.read', 'clients.read'],
}

const mockUsers: User[] = [
  {
    id: '1',
    email: 'admin@demo.com',
    firstName: 'Admin',
    lastName: 'Director',
    role: 'admin',
    permissions: ROLE_PERMISSIONS.admin,
    lastActivity: new Date(),
  },
  {
    id: '2',
    email: 'agent@demo.com',
    firstName: 'Elena',
    lastName: 'Vance',
    role: 'agent',
    permissions: ROLE_PERMISSIONS.agent,
    lastActivity: new Date(),
  },
  {
    id: '3',
    email: 'client@demo.com',
    firstName: 'Jordan',
    lastName: 'Taylor',
    role: 'client',
    permissions: ROLE_PERMISSIONS.client,
    lastActivity: new Date(),
  },
]

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

export const forgotPasswordApi = async (email: string): Promise<{ message: string }> => {
  await delay(500)
  const clean = email.trim().toLowerCase()
  if (!clean || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) {
    throw new Error('Please enter a valid email address.')
  }
  return {
    message: 'If an account matches this email, password reset instructions have been dispatched.',
  }
}

export const getMockUsers = (): User[] => [...mockUsers]

export const createMockUser = async (
  userData: Omit<RegisterData, 'password'> & { role: UserRole }
): Promise<User> => {
  await delay(400)
  const newUser: User = {
    id: (mockUsers.length + 1).toString(),
    email: userData.email.trim().toLowerCase(),
    firstName: userData.firstName.trim(),
    lastName: userData.lastName.trim(),
    role: userData.role,
    permissions: ROLE_PERMISSIONS[userData.role],
    lastActivity: new Date(),
  }
  mockUsers.push(newUser)
  return newUser
}
