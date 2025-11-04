import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatNativeDateModule } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatToolbarModule } from '@angular/material/toolbar';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { TaskService } from '../../services/task.service';

@Component({
  selector: 'app-add-task',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatSnackBarModule,
    MatToolbarModule,
    MatIconModule
  ],
  template: `
    <mat-toolbar color="primary">
      <button mat-icon-button (click)="goBack()">
        <mat-icon>arrow_back</mat-icon>
      </button>
      <span>Add New Task</span>
      <span class="spacer"></span>
      <button mat-icon-button (click)="signOut()">
        <mat-icon>logout</mat-icon>
      </button>
    </mat-toolbar>

    <div class="container">
      <mat-card class="task-card">
        <mat-card-header>
          <mat-card-title>Create Daily Task</mat-card-title>
          <mat-card-subtitle>Track your daily progress</mat-card-subtitle>
        </mat-card-header>

        <mat-card-content>
          <form [formGroup]="taskForm" (ngSubmit)="onSubmit()">
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Task Title</mat-label>
              <input matInput formControlName="title" placeholder="Enter task title">
              <mat-error *ngIf="taskForm.get('title')?.hasError('required')">
                Task title is required
              </mat-error>
            </mat-form-field>

            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Date</mat-label>
              <input matInput [matDatepicker]="picker" formControlName="date" placeholder="Select date">
              <mat-datepicker-toggle matSuffix [for]="picker"></mat-datepicker-toggle>
              <mat-datepicker #picker></mat-datepicker>
              <mat-error *ngIf="taskForm.get('date')?.hasError('required')">
                Date is required
              </mat-error>
            </mat-form-field>

            <div class="time-fields">
              <mat-form-field appearance="outline" class="time-field">
                <mat-label>Start Time</mat-label>
                <input matInput type="time" formControlName="startTime">
                <mat-error *ngIf="taskForm.get('startTime')?.hasError('required')">
                  Start time is required
                </mat-error>
              </mat-form-field>

              <mat-form-field appearance="outline" class="time-field">
                <mat-label>End Time</mat-label>
                <input matInput type="time" formControlName="endTime">
                <mat-error *ngIf="taskForm.get('endTime')?.hasError('required')">
                  End time is required
                </mat-error>
                <mat-error *ngIf="taskForm.hasError('timeOrder')">
                  End time must be after start time
                </mat-error>
              </mat-form-field>
            </div>

            <div class="button-group">
              <button mat-button type="button" (click)="goBack()">Cancel</button>
              <button mat-raised-button color="primary" type="submit"
                      [disabled]="taskForm.invalid || loading">
                {{ loading ? 'Adding Task...' : 'Add Task' }}
              </button>
            </div>
          </form>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .container {
      padding: 20px;
      max-width: 600px;
      margin: 0 auto;
    }

    .task-card {
      margin-top: 20px;
    }

    .full-width {
      width: 100%;
      margin-bottom: 16px;
    }

    .time-fields {
      display: flex;
      gap: 16px;
      margin-bottom: 16px;
    }

    .time-field {
      flex: 1;
    }

    .button-group {
      display: flex;
      gap: 16px;
      justify-content: flex-end;
      margin-top: 24px;
    }

    .spacer {
      flex: 1 1 auto;
    }

    mat-card-header {
      margin-bottom: 20px;
    }

    @media (max-width: 600px) {
      .time-fields {
        flex-direction: column;
        gap: 0;
      }

      .button-group {
        flex-direction: column;
      }
    }
  `]
})
export class AddTaskComponent {
  private readonly fb = inject(FormBuilder);
  private readonly taskService = inject(TaskService);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly snackBar = inject(MatSnackBar);

  loading = false;

  taskForm: FormGroup = this.fb.nonNullable.group({
    title: ['', Validators.required],
    date: [new Date(), Validators.required],
    startTime: ['', Validators.required],
    endTime: ['', Validators.required]
  }, { validators: this.timeOrderValidator });

  timeOrderValidator(control: any) {
    const startTime = control.get('startTime')?.value;
    const endTime = control.get('endTime')?.value;

    if (startTime && endTime && startTime >= endTime) {
      return { timeOrder: true };
    }
    return null;
  }

  async onSubmit() {
    if (this.taskForm.valid) {
      this.loading = true;
      try {
        const formValue = this.taskForm.value;
        await this.taskService.addTask({
          title: formValue.title,
          date: formValue.date,
          startTime: formValue.startTime,
          endTime: formValue.endTime
        });
        this.snackBar.open('Task added successfully!', 'Close', { duration: 3000 });
        this.router.navigate(['/tasks']);
      } catch (error: any) {
        this.snackBar.open(error.message || 'Failed to add task', 'Close', { duration: 5000 });
      } finally {
        this.loading = false;
      }
    }
  }

  goBack() {
    this.router.navigate(['/tasks']);
  }

  async signOut() {
    try {
      await this.authService.signOut();
      this.router.navigate(['/signin']);
    } catch (error: any) {
      this.snackBar.open(error.message || 'Failed to sign out', 'Close', { duration: 3000 });
    }
  }
}
