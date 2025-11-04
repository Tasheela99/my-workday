import { Injectable, inject } from '@angular/core';
import { Firestore, Timestamp, addDoc, collection, getDocs, orderBy, query, where } from '@angular/fire/firestore';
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
}
