import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatNativeDateModule, provideNativeDateAdapter } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatToolbarModule } from '@angular/material/toolbar';
import { TaskService } from '../../services/task.service';

@Component({
  selector: 'app-add-task',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatToolbarModule,
    MatIconModule,
    MatButtonModule,
    MatCardModule,
    MatCheckboxModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatProgressSpinnerModule,
    MatSnackBarModule
  ],
  templateUrl: './add-task.html',
  styleUrl: './add-task.scss',
  providers: [provideNativeDateAdapter()]
})
export class AddTask implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly taskService = inject(TaskService);
  private readonly dialogRef = inject(MatDialogRef<AddTask>);
  private readonly snackBar = inject(MatSnackBar);

  taskForm!: FormGroup;
  isLoading = false;

  ngOnInit(): void {
    this.initializeForm();
  }

  private initializeForm(): void {
    // Set default times: current hour for start, next hour for end
    const now = new Date();
    const currentHour = now.getHours();
    const defaultStartTime = `${currentHour.toString().padStart(2, '0')}:00`;
    const defaultEndTime = `${(currentHour + 1).toString().padStart(2, '0')}:00`;

    this.taskForm = this.fb.group({
      date: [new Date(), Validators.required],
      startTime: [defaultStartTime, Validators.required],
      endTime: [defaultEndTime, Validators.required],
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

    // Listen to holiday checkbox changes to add/remove validation on holidayType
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

  private endTimeValidator(control: any) {
    if (!control?.get) return null;

    const startTime = control.get('startTime')?.value;
    const endTime = control.get('endTime')?.value;

    console.log('Validating times:', { startTime, endTime });

    if (startTime && endTime) {
      const start = this.timeToMinutes(startTime);
      const end = this.timeToMinutes(endTime);

      console.log('Time in minutes:', { start, end });

      if (end <= start) {
        console.log('End time is before or equal to start time');
        control.get('endTime')?.setErrors({ invalidEndTime: true });
        return { invalidEndTime: true };
      } else {
        // Clear the error if times are valid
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
    console.log('Form submission attempted');
    console.log('Form valid:', this.taskForm.valid);
    console.log('Form value:', this.taskForm.value);

    if (this.taskForm.invalid) {
      this.taskForm.markAllAsTouched();
      console.log('Form is invalid');

      // Show specific validation errors
      for (const key of Object.keys(this.taskForm.controls)) {
        const control = this.taskForm.get(key);
        if (control?.errors) {
          console.log(`${key} errors:`, control.errors);
        }
      }

      this.snackBar.open('Please fill in all required fields correctly', 'Close', { duration: 3000 });
      return;
    }

    this.isLoading = true;

    try {
      const formValue = this.taskForm.value;
      console.log('Submitting task:', formValue);

      const taskData = {
        title: formValue.description || '',
        description: formValue.description || '',
        date: formValue.date,
        startTime: formValue.startTime || '',
        endTime: formValue.endTime || '',
        isHoliday: formValue.isHoliday || false,
        holidayType: formValue.isHoliday ? (formValue.holidayType || '') : null
      };

      console.log('Task data being sent to service:', taskData);
      await this.taskService.addTask(taskData);

      console.log('Task created successfully');
      this.snackBar.open('Task created successfully! 🎉', 'Close', { duration: 3000 });

      // Close dialog and return success
      this.dialogRef.close(true);
    } catch (error: any) {
      console.error('Error adding task:', error);
      this.snackBar.open(error.message || 'Failed to create task', 'Close', { duration: 5000 });
    } finally {
      this.isLoading = false;
    }
  }

  goBack(): void {
    this.dialogRef.close();
  }
}
