import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatNativeDateModule, provideNativeDateAdapter } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { ActivatedRoute, Router } from '@angular/router';
import { Nav } from '../../components/nav/nav';
import { Task } from '../../models/task.model';
import { ConfirmationDialogService } from '../../services/confirmation-dialog.service';
import { TaskService } from '../../services/task.service';

@Component({
  selector: 'app-edit-task',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatButtonModule,
    MatCardModule,
    MatCheckboxModule,
    MatFormFieldModule,
    MatInputModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
    MatIconModule,
    Nav
  ],
  template: `
    <app-nav
      title="Edit Task"
      [showBackButton]="true"
      [showSignOut]="false"
      icon="edit">
    </app-nav>

    <div class="container">
      <mat-card class="edit-task-card">
        <mat-card-header>
          <mat-card-title>
            <mat-icon>edit</mat-icon>
            Edit Task
          </mat-card-title>
          <mat-card-subtitle>
            Update your task details
          </mat-card-subtitle>
        </mat-card-header>

        <mat-card-content>
          <form [formGroup]="taskForm" (ngSubmit)="onSubmit()" *ngIf="!isLoading">

            <!-- Date Field -->
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Date</mat-label>
              <input matInput [matDatepicker]="picker" formControlName="date" readonly>
              <mat-datepicker-toggle matIconSuffix [for]="picker"></mat-datepicker-toggle>
              <mat-datepicker #picker></mat-datepicker>
              <mat-error *ngIf="taskForm.get('date')?.hasError('required')">
                Date is required
              </mat-error>
            </mat-form-field>

            <!-- Start Time -->
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Start Time</mat-label>
              <input matInput type="time" formControlName="startTime" required>
              <mat-icon matSuffix>schedule</mat-icon>
              <mat-error *ngIf="taskForm.get('startTime')?.hasError('required')">
                Start time is required
              </mat-error>
            </mat-form-field>

            <!-- End Time -->
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>End Time</mat-label>
              <input matInput type="time" formControlName="endTime" required>
              <mat-icon matSuffix>schedule</mat-icon>
              <mat-error *ngIf="taskForm.get('endTime')?.hasError('required')">
                End time is required
              </mat-error>
              <mat-error *ngIf="taskForm.get('endTime')?.hasError('invalidEndTime')">
                End time must be after start time
              </mat-error>
            </mat-form-field>

            <!-- Duration Display -->
            <div class="duration-display" *ngIf="getDuration()">
              <mat-icon>timer</mat-icon>
              <span>Duration: {{ getDuration() }}</span>
            </div>

            <!-- Description -->
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Task Description</mat-label>
              <textarea matInput
                        formControlName="description"
                        rows="3"
                        placeholder="What task did you work on?"></textarea>
              <mat-icon matSuffix>description</mat-icon>
              <mat-error *ngIf="taskForm.get('description')?.hasError('required')">
                Description is required
              </mat-error>
              <mat-error *ngIf="taskForm.get('description')?.hasError('minlength')">
                Description must be at least 3 characters long
              </mat-error>
            </mat-form-field>

            <!-- Holiday Checkbox -->
            <div class="holiday-section">
              <mat-checkbox formControlName="isHoliday" color="primary">
                This is a holiday/special day
              </mat-checkbox>
            </div>

            <!-- Holiday Type (conditional) -->
            <mat-form-field appearance="outline" class="full-width" *ngIf="isHolidaySelected">
              <mat-label>Holiday/Special Day Type</mat-label>
              <input matInput
                     formControlName="holidayType"
                     placeholder="e.g., Christmas, Birthday, Vacation">
              <mat-icon matSuffix>celebration</mat-icon>
              <mat-error *ngIf="taskForm.get('holidayType')?.hasError('required')">
                Holiday type is required when marking as holiday
              </mat-error>
              <mat-error *ngIf="taskForm.get('holidayType')?.hasError('minlength')">
                Holiday type must be at least 2 characters long
              </mat-error>
            </mat-form-field>

          </form>

          <!-- Loading Spinner -->
          <div class="loading-container" *ngIf="isLoading">
            <mat-spinner diameter="50"></mat-spinner>
            <p>Loading task details...</p>
          </div>

        </mat-card-content>

        <mat-card-actions align="end" *ngIf="!isLoading">
          <button mat-button type="button" (click)="goBack()" [disabled]="isSaving">
            Cancel
          </button>
          <button mat-raised-button
                  color="primary"
                  type="submit"
                  (click)="onSubmit()"
                  [disabled]="taskForm.invalid || isSaving">
            <mat-icon *ngIf="!isSaving">save</mat-icon>
            <mat-spinner *ngIf="isSaving" diameter="20"></mat-spinner>
            {{ isSaving ? 'Saving...' : 'Save Changes' }}
          </button>
        </mat-card-actions>
      </mat-card>
    </div>
  `,
  styles: [`
    .container {
      padding: 20px;
      max-width: 600px;
      margin: 0 auto;
    }

    .edit-task-card {
      margin-top: 20px;
    }

    .full-width {
      width: 100%;
      margin-bottom: 16px;
    }

    .duration-display {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-bottom: 16px;
      padding: 12px;
      background-color: #f5f5f5;
      border-radius: 4px;
      color: #666;
    }

    .duration-display mat-icon {
      color: #2196F3;
    }

    .holiday-section {
      margin: 16px 0;
    }

    .loading-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 16px;
      padding: 40px 20px;
      text-align: center;
      color: #666;
    }

    mat-card-title {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    mat-card-actions {
      padding: 16px 24px;
      background-color: #fafafa;
      margin: 16px -24px -16px -24px;
    }

    @media (max-width: 600px) {
      .container {
        padding: 16px;
      }

      mat-card-actions {
        flex-direction: column-reverse;
        gap: 8px;
      }

      mat-card-actions button {
        width: 100%;
      }
    }
  `],
  providers: [provideNativeDateAdapter()]
})
export class EditTaskComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly taskService = inject(TaskService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly snackBar = inject(MatSnackBar);
  private readonly confirmationService = inject(ConfirmationDialogService);

  taskForm!: FormGroup;
  isLoading = true;
  isSaving = false;
  task: Task | null = null;
  taskId: string = '';

  ngOnInit(): void {
    this.taskId = this.route.snapshot.params['id'];
    this.initializeForm();
    this.loadTask();
  }

  private initializeForm(): void {
    this.taskForm = this.fb.group({
      date: ['', Validators.required],
      startTime: ['', Validators.required],
      endTime: ['', Validators.required],
      description: ['', [Validators.required, Validators.minLength(3)]],
      isHoliday: [false],
      holidayType: ['']
    });

    // Add custom validator for end time
    this.taskForm.setValidators(this.endTimeValidator.bind(this));

    // Listen to time changes to update validation
    this.taskForm.get('startTime')?.valueChanges.subscribe(() => {
      this.taskForm.updateValueAndValidity();
    });

    this.taskForm.get('endTime')?.valueChanges.subscribe(() => {
      this.taskForm.updateValueAndValidity();
    });

    // Listen to holiday checkbox changes
    this.taskForm.get('isHoliday')?.valueChanges.subscribe(isHoliday => {
      const holidayTypeControl = this.taskForm.get('holidayType');
      if (isHoliday) {
        holidayTypeControl?.setValidators([Validators.required, Validators.minLength(2)]);
      } else {
        holidayTypeControl?.clearValidators();
        holidayTypeControl?.setValue('');
      }
      holidayTypeControl?.updateValueAndValidity();
    });
  }

  private async loadTask(): Promise<void> {
    try {
      this.task = await this.taskService.getTaskById(this.taskId);

      if (!this.task) {
        this.snackBar.open('Task not found', 'Close', { duration: 3000 });
        this.router.navigate(['/tasks']);
        return;
      }

      // Populate form with task data
      this.taskForm.patchValue({
        date: this.task.date,
        startTime: this.task.startTime,
        endTime: this.task.endTime,
        description: this.task.description || this.task.title,
        isHoliday: this.task.isHoliday || false,
        holidayType: this.task.holidayType || ''
      });

    } catch (error: any) {
      console.error('Error loading task:', error);
      this.snackBar.open('Failed to load task details', 'Close', { duration: 3000 });
      this.router.navigate(['/tasks']);
    } finally {
      this.isLoading = false;
    }
  }

  private endTimeValidator(control: any) {
    if (!control?.get) return null;

    const startTime = control.get('startTime')?.value;
    const endTime = control.get('endTime')?.value;

    if (startTime && endTime) {
      const start = this.timeToMinutes(startTime);
      const end = this.timeToMinutes(endTime);

      if (end <= start) {
        control.get('endTime')?.setErrors({ invalidEndTime: true });
        return { invalidEndTime: true };
      } else {
        const endTimeControl = control.get('endTime');
        if (endTimeControl?.errors?.['invalidEndTime']) {
          delete endTimeControl.errors['invalidEndTime'];
          if (Object.keys(endTimeControl.errors).length === 0) {
            endTimeControl.setErrors(null);
          }
        }
      }
    }

    return null;
  }

  private timeToMinutes(time: string): number {
    const [hours, minutes] = time.split(':').map(Number);
    return hours * 60 + minutes;
  }

  getDuration(): string {
    const startTime = this.taskForm.get('startTime')?.value;
    const endTime = this.taskForm.get('endTime')?.value;

    if (!startTime || !endTime) {
      return '';
    }

    const start = this.timeToMinutes(startTime);
    const end = this.timeToMinutes(endTime);

    if (end <= start) {
      return '';
    }

    const durationMinutes = end - start;
    const hours = Math.floor(durationMinutes / 60);
    const minutes = durationMinutes % 60;

    if (hours === 0) {
      return `${minutes} minutes`;
    } else if (minutes === 0) {
      return `${hours} hour${hours > 1 ? 's' : ''}`;
    } else {
      return `${hours} hour${hours > 1 ? 's' : ''} ${minutes} minutes`;
    }
  }

  get isHolidaySelected(): boolean {
    return this.taskForm.get('isHoliday')?.value || false;
  }

  async onSubmit(): Promise<void> {
    if (this.taskForm.invalid || !this.task) {
      this.taskForm.markAllAsTouched();
      this.snackBar.open('Please fill in all required fields correctly', 'Close', { duration: 3000 });
      return;
    }

    // Show confirmation dialog before saving
    const formValue = this.taskForm.value;
    this.confirmationService.confirmUpdateTask(formValue.description || this.task.title).subscribe(async (confirmed) => {
      if (confirmed) {
        await this.saveTask();
      }
    });
  }

  private async saveTask(): Promise<void> {
    if (!this.task) return;

    this.isSaving = true;

    try {
      const formValue = this.taskForm.value;

      const updates = {
        title: formValue.description || '',
        description: formValue.description || '',
        date: formValue.date,
        startTime: formValue.startTime || '',
        endTime: formValue.endTime || '',
        isHoliday: formValue.isHoliday || false,
        holidayType: formValue.isHoliday ? (formValue.holidayType || '') : undefined
      };

      await this.taskService.updateTask(this.task.id!, updates);

      this.snackBar.open('Task updated successfully! 🎉', 'Close', { duration: 3000 });
      this.router.navigate(['/tasks']);

    } catch (error: any) {
      console.error('Error updating task:', error);
      this.snackBar.open(error.message || 'Failed to update task', 'Close', { duration: 5000 });
    } finally {
      this.isSaving = false;
    }
  }

  goBack(): void {
    // Check if form has changes
    if (this.taskForm.dirty) {
      this.confirmationService.openConfirmationDialog({
        title: 'Discard Changes',
        message: 'You have unsaved changes. Are you sure you want to go back without saving?',
        confirmText: 'Discard Changes',
        cancelText: 'Keep Editing',
        type: 'warning',
        icon: 'warning'
      }).subscribe((confirmed) => {
        if (confirmed) {
          this.router.navigate(['/tasks']);
        }
      });
    } else {
      this.router.navigate(['/tasks']);
    }
  }
}
