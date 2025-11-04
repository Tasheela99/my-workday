import { inject, Injectable } from '@angular/core';
import { Auth, authState, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, User } from '@angular/fire/auth';
import { Observable } from 'rxjs';
import { CreateUserData } from '../models/user.model';
import { UserService } from './user.service';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly auth = inject(Auth);
  private readonly userService = inject(UserService);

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

  async signIn(email: string, password: string): Promise<void> {
    const credential = await signInWithEmailAndPassword(this.auth, email, password);

    // Create user document if it doesn't exist (for existing users who signed up before this feature)
    await this.userService.createUserDocument(credential.user);
  }

  async signOut(): Promise<void> {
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
}
