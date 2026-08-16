// authService.ts
// Firebase-ready authentication service stub
// Replace with Firebase Auth implementation when ready

export interface AuthUser {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  isPremium: boolean;
}

export interface AuthService {
  getCurrentUser(): AuthUser | null;
  signIn(email: string, password: string): Promise<AuthUser>;
  signUp(email: string, password: string, name: string): Promise<AuthUser>;
  signOut(): Promise<void>;
  onAuthStateChanged(callback: (user: AuthUser | null) => void): () => void;
}

// Mock implementation – replace with Firebase Auth
const mockUser: AuthUser = {
  uid: 'local-user-1',
  email: 'chaman.dhiman@email.com',
  displayName: 'Chaman Dhiman',
  isPremium: false,
};

export const authService: AuthService = {
  getCurrentUser() {
    return mockUser;
  },
  async signIn(_email, _password) {
    return mockUser;
  },
  async signUp(_email, _password, _name) {
    return mockUser;
  },
  async signOut() {
    // noop
  },
  onAuthStateChanged(callback) {
    callback(mockUser);
    return () => {};
  },
};
