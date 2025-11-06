import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatToolbarModule } from '@angular/material/toolbar';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';
import { Task } from '../../models/task.model';
import { AuthService } from '../../services/auth.service';
import { ConfirmationDialogService } from '../../services/confirmation-dialog.service';
import { TaskService } from '../../services/task.service';

@Component({
  selector: 'app-task-list',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatToolbarModule,
    MatIconModule,
    MatSnackBarModule,
    MatChipsModule,
    MatMenuModule
  ],
  template: `
    <mat-toolbar color="primary">
      <span>My Daily Tasks</span>
      <span class="spacer"></span>
      <button mat-icon-button (click)="signOut()">
        <mat-icon>logout</mat-icon>
      </button>
    </mat-toolbar>

    <div class="container">
      <div class="tasks-header">
        <h2>Today's Progress</h2>
        <p class="subtitle">Track and manage all your daily tasks</p>
      </div>

      <div class="tasks-container" *ngIf="tasks$ | async as tasks; else loading">
        <div *ngIf="tasks.length === 0" class="empty-state">
          <mat-icon class="empty-icon">assignment</mat-icon>
          <h3>No tasks yet</h3>
          <p>Start by adding your first daily task!</p>
          <button mat-raised-button color="primary" (click)="addTask()">
            <mat-icon>add</mat-icon>
            Add Your First Task
          </button>
        </div>

        <mat-card *ngFor="let task of tasks; trackBy: trackByTaskId" class="task-card">
          <mat-card-header>
            <mat-card-title>{{ task.title }}</mat-card-title>
            <mat-card-subtitle>
              {{ task.date | date:'fullDate' }}
            </mat-card-subtitle>
          </mat-card-header>

          <mat-card-content>
            <div class="task-details">
              <div class="time-info">
                <mat-chip-set>
                  <mat-chip color="primary" selected>
                    <mat-icon matChipAvatar>schedule</mat-icon>
                    {{ task.startTime }} - {{ task.endTime }}
                  </mat-chip>
                </mat-chip-set>
              </div>

              <div class="duration-info">
                <span class="duration-label">Duration:</span>
                <span class="duration-value">{{ calculateDuration(task.startTime, task.endTime) }}</span>
              </div>

              <div *ngIf="task.description" class="task-description">
                <span class="description-label">Description:</span>
                <span class="description-text">{{ task.description }}</span>
              </div>

              <div *ngIf="task.isHoliday && task.holidayType" class="holiday-info">
                <mat-chip color="accent" selected>
                  <mat-icon matChipAvatar>celebration</mat-icon>
                  {{ task.holidayType }}
                </mat-chip>
              </div>
            </div>
          </mat-card-content>

          <mat-card-actions>
            <div class="card-actions-container">
              <span class="created-date">
                Added: {{ task.createdAt | date:'short' }}
              </span>

              <div class="task-actions">
                <button mat-icon-button
                        [matMenuTriggerFor]="taskMenu"
                        aria-label="Task options"
                        class="task-menu-button">
                  <mat-icon>more_vert</mat-icon>
                </button>

                <mat-menu #taskMenu="matMenu">
                  <button mat-menu-item (click)="editTask(task)">
                    <mat-icon>edit</mat-icon>
                    <span>Edit Task</span>
                  </button>
                  <button mat-menu-item (click)="deleteTask(task)" class="delete-menu-item">
                    <mat-icon>delete</mat-icon>
                    <span>Delete Task</span>
                  </button>
                </mat-menu>
              </div>
            </div>
          </mat-card-actions>
        </mat-card>
      </div>

      <ng-template #loading>
        <div class="loading-state">
          <p>Loading your tasks...</p>
        </div>
      </ng-template>

      <button mat-fab color="primary" class="fab" (click)="addTask()"
              aria-label="Add new task">
        <mat-icon>add</mat-icon>
      </button>
    </div>
  `,
  styles: [`
    .container {
      padding: 20px;
      max-width: 800px;
      margin: 0 auto;
      position: relative;
      min-height: calc(100vh - 64px);
    }

    .tasks-header {
      text-align: center;
      margin: 20px 0 40px 0;
    }

    .tasks-header h2 {
      margin: 0;
      color: #333;
    }

    .subtitle {
      color: #666;
      margin: 8px 0 0 0;
    }

    .tasks-container {
      margin-bottom: 80px;
    }

    .task-card {
      margin-bottom: 16px;
      transition: transform 0.2s ease-in-out;
    }

    .task-card:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    }

    .task-details {
      margin: 16px 0;
    }

    .time-info {
      margin-bottom: 12px;
    }

    .duration-info {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .duration-label {
      font-weight: 500;
      color: #666;
    }

    .duration-value {
      color: #2196F3;
      font-weight: 600;
    }

    .created-date {
      color: #999;
      font-size: 0.875rem;
      margin-left: auto;
    }

    .fab {
      position: fixed;
      bottom: 20px;
      right: 20px;
      z-index: 1000;
    }

    .spacer {
      flex: 1 1 auto;
    }

    .empty-state {
      text-align: center;
      padding: 60px 20px;
      color: #666;
    }

    .empty-icon {
      font-size: 64px;
      width: 64px;
      height: 64px;
      color: #ccc;
      margin-bottom: 16px;
    }

    .empty-state h3 {
      margin: 16px 0 8px 0;
      color: #333;
    }

    .loading-state {
      text-align: center;
      padding: 40px;
      color: #666;
    }

    mat-card-actions {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .card-actions-container {
      display: flex;
      justify-content: space-between;
      align-items: center;
      width: 100%;
    }

    .task-actions {
      display: flex;
      align-items: center;
    }

    .task-menu-button {
      color: #666;
    }

    .task-menu-button:hover {
      color: #333;
    }

    .task-description {
      margin-top: 12px;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .description-label {
      font-weight: 500;
      color: #666;
      font-size: 0.875rem;
    }

    .description-text {
      color: #333;
      line-height: 1.4;
    }

    .holiday-info {
      margin-top: 12px;
    }

    .delete-menu-item {
      color: #f44336;
    }

    .delete-menu-item mat-icon {
      color: #f44336;
    }

    @media (max-width: 600px) {
      .container {
        padding: 16px;
      }

      .fab {
        bottom: 16px;
        right: 16px;
      }
    }
  `]
})
export class TaskListComponent implements OnInit {
  private readonly taskService = inject(TaskService);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly snackBar = inject(MatSnackBar);
  private readonly confirmationService = inject(ConfirmationDialogService);

  tasks$!: Observable<Task[]>;

  ngOnInit() {
    this.loadTasks();
  }

  loadTasks() {
    try {
      this.tasks$ = this.taskService.getUserTasks();
    } catch (error: any) {
      this.snackBar.open(error.message || 'Failed to load tasks', 'Close', { duration: 5000 });
    }
  }

  trackByTaskId(index: number, task: Task): string {
    return task.id || index.toString();
  }

  calculateDuration(startTime: string, endTime: string): string {
    const start = new Date(`2000-01-01T${startTime}`);
    const end = new Date(`2000-01-01T${endTime}`);
    const diffMs = end.getTime() - start.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffMinutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));

    if (diffHours > 0) {
      return `${diffHours}h ${diffMinutes}m`;
    }
    return `${diffMinutes}m`;
  }

  addTask() {
    this.router.navigate(['/add-task']);
  }

  editTask(task: Task) {
    // Navigate to edit page with task ID
    this.router.navigate(['/edit-task', task.id]);
  }

  deleteTask(task: Task) {
    // Show confirmation dialog before deleting
    this.confirmationService.confirmDeleteTask(task.title).subscribe(async (confirmed) => {
      if (confirmed) {
        try {
          await this.taskService.deleteTask(task.id!);
          this.snackBar.open('Task deleted successfully', 'Close', { duration: 3000 });
          // Reload tasks to refresh the list
          this.loadTasks();
        } catch (error: any) {
          this.snackBar.open(error.message || 'Failed to delete task', 'Close', { duration: 5000 });
        }
      }
    });
  }

  async signOut() {
    // Show confirmation dialog before signing out
    this.confirmationService.confirmLogout().subscribe(async (confirmed) => {
      if (confirmed) {
        try {
          await this.authService.signOut();
          this.router.navigate(['/signin']);
          this.snackBar.open('Successfully signed out', 'Close', { duration: 3000 });
        } catch (error: any) {
          this.snackBar.open(error.message || 'Failed to sign out', 'Close', { duration: 3000 });
        }
      }
    });
  }
}
