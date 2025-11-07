import { inject, Injectable } from '@angular/core';
import { Auth, authState, browserLocalPersistence, browserSessionPersistence, createUserWithEmailAndPassword, setPersistence, signInWithEmailAndPassword, signOut, updatePassword, User } from '@angular/fire/auth';
import { Observable } from 'rxjs';
import { CreateUserData } from '../models/user.model';
import { UserService } from './user.service';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly auth = inject(Auth);
  private readonly userService = inject(UserService);
  private readonly REMEMBER_ME_KEY = 'remember_me_enabled';
  private readonly REMEMBER_ME_EXPIRY = 'remember_me_expiry';

  user$: Observable<User | null> = authState(this.auth);

  async signUp(email: string, password: string, additionalData?: CreateUserData): Promise<void> {
    console.log('AuthService.signUp called with:', { email, additionalData });

    try {
      const credential = await createUserWithEmailAndPassword(this.auth, email, password);
      console.log('Firebase Auth successful:', credential.user.uid);

      // Try to create user document, but don't fail signup if it fails
      try {
        // Wait a moment for auth state to propagate
        await new Promise(resolve => setTimeout(resolve, 500));
        await this.userService.createUserDocument(credential.user, additionalData);
        console.log('User document created successfully');
      } catch (docError: any) {
        console.warn('Failed to create user document during signup:', docError.message);
        console.log('User document will be created later when user accesses the app');
        // Store user data temporarily in localStorage as fallback
        if (additionalData) {
          localStorage.setItem(`pending_user_data_${credential.user.uid}`, JSON.stringify(additionalData));
        }
      }
    } catch (error) {
      console.error('Error in AuthService.signUp:', error);
      throw error;
    }
  }

  async signIn(email: string, password: string, rememberMe: boolean = false): Promise<void> {
    try {
      // Set persistence based on remember me option
      if (rememberMe) {
        await setPersistence(this.auth, browserLocalPersistence);
        // Store remember me preference with 30-day expiry
        const expiryDate = new Date();
        expiryDate.setDate(expiryDate.getDate() + 30);
        localStorage.setItem(this.REMEMBER_ME_KEY, 'true');
        localStorage.setItem(this.REMEMBER_ME_EXPIRY, expiryDate.toISOString());
      } else {
        await setPersistence(this.auth, browserSessionPersistence);
        // Clear remember me preference
        localStorage.removeItem(this.REMEMBER_ME_KEY);
        localStorage.removeItem(this.REMEMBER_ME_EXPIRY);
      }

      const credential = await signInWithEmailAndPassword(this.auth, email, password);

      // Create user document if it doesn't exist (for existing users who signed up before this feature)
      await this.userService.createUserDocument(credential.user);
    } catch (error) {
      // Clear remember me on failed login
      localStorage.removeItem(this.REMEMBER_ME_KEY);
      localStorage.removeItem(this.REMEMBER_ME_EXPIRY);
      throw error;
    }
  }

  async signOut(): Promise<void> {
    // Clear remember me preference on explicit sign out
    localStorage.removeItem(this.REMEMBER_ME_KEY);
    localStorage.removeItem(this.REMEMBER_ME_EXPIRY);
    await signOut(this.auth);
  }

  getCurrentUser(): User | null {
    return this.auth.currentUser;
  }

  async getCurrentUserProfile() {
    const firebaseUser = this.getCurrentUser();
    if (!firebaseUser) {
      return null;
    }

    return await this.userService.getUserDocument(firebaseUser.uid);
  }

  async changePassword(newPassword: string): Promise<void> {
    const user = this.getCurrentUser();
    if (!user) {
      throw new Error('No user is currently signed in');
    }

    await updatePassword(user, newPassword);
  }

  isRememberMeEnabled(): boolean {
    const rememberMe = localStorage.getItem(this.REMEMBER_ME_KEY);
    const expiry = localStorage.getItem(this.REMEMBER_ME_EXPIRY);

    if (!rememberMe || !expiry) {
      return false;
    }

    // Check if remember me has expired
    const expiryDate = new Date(expiry);
    const now = new Date();

    if (now > expiryDate) {
      // Clean up expired remember me
      localStorage.removeItem(this.REMEMBER_ME_KEY);
      localStorage.removeItem(this.REMEMBER_ME_EXPIRY);
      return false;
    }

    return rememberMe === 'true';
  }

  clearRememberMe(): void {
    localStorage.removeItem(this.REMEMBER_ME_KEY);
    localStorage.removeItem(this.REMEMBER_ME_EXPIRY);
  }
}
