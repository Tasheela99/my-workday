import { Injectable, inject } from '@angular/core';
import { User as FirebaseUser } from '@angular/fire/auth';
import { Firestore, Timestamp, collection, doc, getDoc, setDoc, updateDoc } from '@angular/fire/firestore';
import { CreateUserData, User } from '../models/user.model';

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private readonly firestore = inject(Firestore);
  private readonly usersCollection = collection(this.firestore, 'users');

  async createUserDocument(firebaseUser: FirebaseUser, additionalData?: CreateUserData): Promise<void> {
    console.log('UserService.createUserDocument called with:', { uid: firebaseUser.uid, additionalData });

    const userDocRef = doc(this.firestore, 'users', firebaseUser.uid);

    try {
      // Check if user document already exists
      const userDoc = await getDoc(userDocRef);
      if (userDoc.exists()) {
        console.log('User document already exists, skipping creation');
        // Clean up any pending data
        localStorage.removeItem(`pending_user_data_${firebaseUser.uid}`);
        return; // User document already exists, no need to create
      }

      // Check for pending user data from localStorage
      let userData: CreateUserData | undefined = additionalData;
      if (!userData) {
        const pendingData = localStorage.getItem(`pending_user_data_${firebaseUser.uid}`);
        if (pendingData) {
          userData = JSON.parse(pendingData);
          console.log('Using pending user data from localStorage:', userData);
        }
      }

      const userDocData: Omit<User, 'id'> = {
        uid: firebaseUser.uid,
        email: firebaseUser.email || '',
        displayName: userData?.displayName || firebaseUser.displayName || '',
        firstName: userData?.firstName || '',
        lastName: userData?.lastName || '',
        photoURL: firebaseUser.photoURL || '',
        createdAt: Timestamp.now() as any,
        updatedAt: Timestamp.now() as any,
        preferences: {
          theme: 'light',
          notifications: true,
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone
        }
      };

      console.log('Creating user document with data:', userDocData);
      await setDoc(userDocRef, userDocData);
      console.log('User document created successfully');

      // Clean up pending data
      localStorage.removeItem(`pending_user_data_${firebaseUser.uid}`);
    } catch (error) {
      console.error('Error in UserService.createUserDocument:', error);
      throw error;
    }
  }

  async getUserDocument(uid: string): Promise<User | null> {
    const userDocRef = doc(this.firestore, 'users', uid);
    const userDoc = await getDoc(userDocRef);

    if (!userDoc.exists()) {
      return null;
    }

    const data = userDoc.data();
    return {
      id: userDoc.id,
      ...data,
      createdAt: data['createdAt']?.toDate(),
      updatedAt: data['updatedAt']?.toDate()
    } as User;
  }

  async updateUserDocument(uid: string, updateData: Partial<User>): Promise<void> {
    const userDocRef = doc(this.firestore, 'users', uid);
    const dataToUpdate = {
      ...updateData,
      updatedAt: Timestamp.now()
    };

    await updateDoc(userDocRef, dataToUpdate);
  }
}
