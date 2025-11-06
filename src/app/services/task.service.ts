import { Injectable, inject } from '@angular/core';
import { Firestore, Timestamp, addDoc, collection, deleteDoc, doc, getDocs, orderBy, query, updateDoc, where } from '@angular/fire/firestore';
import { Observable, from, map } from 'rxjs';
import { Task } from '../models/task.model';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class TaskService {
  private readonly firestore = inject(Firestore);
  private readonly authService = inject(AuthService);
  private readonly tasksCollection = collection(this.firestore, 'tasks');

  async addTask(task: Omit<Task, 'id' | 'userId' | 'createdAt' | 'updatedAt'>): Promise<void> {
    const user = this.authService.getCurrentUser();
    if (!user) {
      throw new Error('User must be authenticated to add tasks');
    }

    // Ensure no undefined values for Firestore
    const taskData: any = {
      title: task.title || '',
      startTime: task.startTime || '',
      endTime: task.endTime || '',
      isHoliday: task.isHoliday || false,
      userId: user.uid,
      date: Timestamp.fromDate(task.date),
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now()
    };

    // Only add optional fields if they have values
    if (task.description !== undefined && task.description !== null && task.description !== '') {
      taskData.description = task.description;
    }

    if (task.isHoliday && task.holidayType !== undefined && task.holidayType !== null && task.holidayType !== '') {
      taskData.holidayType = task.holidayType;
    } else if (task.isHoliday) {
      // If it's a holiday but no type specified, set empty string
      taskData.holidayType = '';
    }

    console.log('Saving task to Firestore:', taskData);
    await addDoc(this.tasksCollection, taskData);
  }

  getUserTasks(): Observable<Task[]> {
    const user = this.authService.getCurrentUser();
    if (!user) {
      throw new Error('User must be authenticated to get tasks');
    }

    const q = query(
      this.tasksCollection,
      where('userId', '==', user.uid),
      orderBy('date', 'desc')
    );

    return from(getDocs(q)).pipe(
      map(snapshot =>
        snapshot.docs.map(doc => {
          const data = doc.data();
          return {
            id: doc.id,
            title: data['title'] || '',
            description: data['description'] || undefined,
            startTime: data['startTime'] || '',
            endTime: data['endTime'] || '',
            isHoliday: data['isHoliday'] || false,
            holidayType: data['holidayType'] || undefined,
            userId: data['userId'],
            date: data['date'].toDate(),
            createdAt: data['createdAt']?.toDate(),
            updatedAt: data['updatedAt']?.toDate()
          } as Task;
        })
      )
    );
  }

  async updateTask(taskId: string, updates: Partial<Omit<Task, 'id' | 'userId' | 'createdAt'>>): Promise<void> {
    const user = this.authService.getCurrentUser();
    if (!user) {
      throw new Error('User must be authenticated to update tasks');
    }

    const taskRef = doc(this.firestore, 'tasks', taskId);

    // Prepare update data
    const updateData: any = {
      updatedAt: Timestamp.now()
    };

    // Add fields that are being updated
    if (updates.title !== undefined) updateData.title = updates.title;
    if (updates.description !== undefined) updateData.description = updates.description;
    if (updates.startTime !== undefined) updateData.startTime = updates.startTime;
    if (updates.endTime !== undefined) updateData.endTime = updates.endTime;
    if (updates.isHoliday !== undefined) updateData.isHoliday = updates.isHoliday;
    if (updates.holidayType !== undefined) updateData.holidayType = updates.holidayType;
    if (updates.date !== undefined) updateData.date = Timestamp.fromDate(updates.date);

    console.log('Updating task in Firestore:', updateData);
    await updateDoc(taskRef, updateData);
  }

  async deleteTask(taskId: string): Promise<void> {
    const user = this.authService.getCurrentUser();
    if (!user) {
      throw new Error('User must be authenticated to delete tasks');
    }

    const taskRef = doc(this.firestore, 'tasks', taskId);
    console.log('Deleting task from Firestore:', taskId);
    await deleteDoc(taskRef);
  }

  async getTaskById(taskId: string): Promise<Task | null> {
    const user = this.authService.getCurrentUser();
    if (!user) {
      throw new Error('User must be authenticated to get task');
    }

    // Since we need to get a single document, we'll use the getUserTasks and filter
    // This ensures we only get tasks that belong to the current user
    return new Promise((resolve, reject) => {
      this.getUserTasks().subscribe({
        next: (tasks) => {
          const task = tasks.find(t => t.id === taskId);
          resolve(task || null);
        },
        error: (error) => reject(error)
      });
    });
  }
}
