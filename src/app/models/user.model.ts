export interface User {
  id?: string;
  uid: string; // Firebase Auth UID
  email: string;
  displayName?: string;
  firstName?: string;
  lastName?: string;
  photoURL?: string;
  createdAt: Date;
  updatedAt: Date;
  preferences?: {
    theme?: 'light' | 'dark';
    notifications?: boolean;
    timezone?: string;
  };
}

export interface CreateUserData {
  email: string;
  firstName?: string;
  lastName?: string;
  displayName?: string;
}
