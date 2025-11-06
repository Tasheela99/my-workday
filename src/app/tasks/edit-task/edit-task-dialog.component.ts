import { CommonModule } from '@angular/common';
import { Component, Inject, OnInit, inject } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatNativeDateModule, provideNativeDateAdapter } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { Task } from '../../models/task.model';
import { ConfirmationDialogService } from '../../services/confirmation-dialog.service';
import { TaskService } from '../../services/task.service';

@Component({
  selector: 'app-edit-task-dialog',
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
    MatDialogModule
  ],
  templateUrl: './edit-task-dialog.html',
  styleUrl: './edit-task-dialog.scss',
  providers: [provideNativeDateAdapter()]
})
export class EditTaskDialogComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly taskService = inject(TaskService);
  private readonly snackBar = inject(MatSnackBar);
  private readonly confirmationService = inject(ConfirmationDialogService);
  private readonly dialogRef = inject(MatDialogRef<EditTaskDialogComponent>);

  taskForm!: FormGroup;
  isLoading = true;
  isSaving = false;

  constructor(@Inject(MAT_DIALOG_DATA) public task: Task) {}

  ngOnInit(): void {
    this.initializeForm();
    this.loadTaskData();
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

  private loadTaskData(): void {
    try {
      // Populate form with task data
      this.taskForm.patchValue({
        date: this.task.date,
        startTime: this.task.startTime,
        endTime: this.task.endTime,
        description: this.task.description || this.task.title,
        isHoliday: this.task.isHoliday || false,
        holidayType: this.task.holidayType || ''
      });

      this.isLoading = false;
    } catch (error: any) {
      console.error('Error loading task data:', error);
      this.snackBar.open('Failed to load task details', 'Close', { duration: 3000 });
      this.dialogRef.close(false);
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
    if (this.taskForm.invalid) {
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
      this.dialogRef.close(true); // Return true to indicate success

    } catch (error: any) {
      console.error('Error updating task:', error);
      this.snackBar.open(error.message || 'Failed to update task', 'Close', { duration: 5000 });
    } finally {
      this.isSaving = false;
    }
  }

  onCancel(): void {
    // Check if form has changes
    if (this.taskForm.dirty) {
      this.confirmationService.openConfirmationDialog({
        title: 'Discard Changes',
        message: 'You have unsaved changes. Are you sure you want to cancel without saving?',
        confirmText: 'Discard Changes',
        cancelText: 'Keep Editing',
        type: 'warning',
        icon: 'warning'
      }).subscribe((confirmed) => {
        if (confirmed) {
          this.dialogRef.close(false);
        }
      });
    } else {
      this.dialogRef.close(false);
    }
  }
}
