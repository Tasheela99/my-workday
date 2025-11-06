import { CommonModule } from '@angular/common';
import { AfterViewInit, ChangeDetectorRef, Component, inject, OnInit, ViewChild } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatPaginator, MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Router } from '@angular/router';
import { Observable, startWith } from 'rxjs';
import { Nav } from "../../components/nav/nav";
import { Task } from '../../models/task.model';
import { AuthService } from '../../services/auth.service';
import { ConfirmationDialogService } from '../../services/confirmation-dialog.service';
import { TaskService } from '../../services/task.service';
import { UserService } from '../../services/user.service';
import { AddTask } from '../add-task/add-task';
import { EditTaskDialogComponent } from '../edit-task/edit-task-dialog.component';

@Component({
  selector: 'app-task-list',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatButtonModule,
    MatDialogModule,
    MatToolbarModule,
    MatIconModule,
    MatSnackBarModule,
    MatChipsModule,
    MatProgressSpinnerModule,
    MatTableModule,
    MatPaginatorModule,
    MatSelectModule,
    MatFormFieldModule,
    MatTooltipModule,
    Nav
],
  templateUrl: './task-list.html',
  styleUrl: './task-list.scss',
})
export class TaskList implements OnInit, AfterViewInit {
  private readonly taskService = inject(TaskService);
  private readonly authService = inject(AuthService);
  private readonly userService = inject(UserService);
  private readonly router = inject(Router);
  private readonly snackBar = inject(MatSnackBar);
  private readonly dialog = inject(MatDialog);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly confirmationService = inject(ConfirmationDialogService);

  @ViewChild(MatPaginator) paginator!: MatPaginator;

  tasks$!: Observable<Task[]>;
  loading = true;
  userDisplayName = '';

  // Table configuration
  displayedColumns: string[] = ['date', 'title', 'startTime', 'endTime', 'duration', 'overtime', 'holiday', 'createdAt', 'actions'];
  dataSource = new MatTableDataSource<Task>();

  // Pagination
  pageSize = 5;
  pageIndex = 0;
  totalTasks = 0;

  // Filtering
  monthFilter = new FormControl('');
  availableMonths: {value: string, label: string}[] = [];
  allTasks: Task[] = [];

  // Time tracking
  monthlyStats = {
    totalWorkTime: 0, // in minutes
    totalOvertimeMinutes: 0,
    workingDays: 0,
    averageHoursPerDay: 0
  };

  // Work settings
  readonly WORK_HOURS_PER_DAY = 8; // 8 hours per day
  readonly WORK_END_TIME = '16:15'; // 4:15 PM
  readonly OVERTIME_THRESHOLD = 15; // Minimum 15 minutes to count as overtime

  ngOnInit() {
    this.ensureUserDocument();
    this.loadUserProfile();
    this.loadTasks();
  }

  ngAfterViewInit() {
    // Connect paginator to data source after view initialization
    setTimeout(() => {
      this.dataSource.paginator = this.paginator;
    });
  }

  async ensureUserDocument() {
    try {
      const firebaseUser = this.authService.getCurrentUser();
      if (firebaseUser) {
        // Ensure user document exists (for cases where signup failed to create it)
        await this.userService.createUserDocument(firebaseUser);
      }
    } catch (error) {
      console.log('User document already exists or error creating it:', error);
      // Ignore errors here as document might already exist
    }
  }

  async loadUserProfile() {
    try {
      const userProfile = await this.authService.getCurrentUserProfile();
      if (userProfile?.displayName) {
        this.userDisplayName = userProfile.displayName;
      } else if (userProfile?.firstName) {
        this.userDisplayName = `${userProfile.firstName} ${userProfile.lastName || ''}`.trim();
      } else {
        // Fallback to Firebase user display name or email
        const firebaseUser = this.authService.getCurrentUser();
        this.userDisplayName = firebaseUser?.displayName || firebaseUser?.email?.split('@')[0] || 'User';
      }
      // Trigger change detection to prevent ExpressionChangedAfterItHasBeenCheckedError
      this.cdr.detectChanges();
    } catch (error) {
      console.error('Error loading user profile:', error);
      // Fallback to Firebase user
      const firebaseUser = this.authService.getCurrentUser();
      this.userDisplayName = firebaseUser?.displayName || firebaseUser?.email?.split('@')[0] || 'User';
      this.cdr.detectChanges();
    }
  }

  loadTasks() {
    try {
      this.tasks$ = this.taskService.getUserTasks();

      // Subscribe to tasks to set up table data and filtering
      this.tasks$.subscribe({
        next: (tasks) => {
          console.log('Tasks loaded:', tasks);
          console.log('Tasks count:', tasks.length);

          this.allTasks = tasks;
          this.setupAvailableMonths(tasks);

          // Initialize data source with tasks immediately
          this.dataSource.data = tasks;
          this.totalTasks = tasks.length;

          this.applyFilters();
          this.loading = false;

          // Force change detection
          this.cdr.detectChanges();

          console.log('DataSource after loading:', this.dataSource.data);
        },
        error: (error) => {
          console.error('Error loading tasks:', error);
          this.loading = false;
          this.snackBar.open(error.message || 'Failed to load tasks', 'Close', { duration: 5000 });
        }
      });

      // Set up month filter subscription
      this.monthFilter.valueChanges.pipe(
        startWith('')
      ).subscribe((value) => {
        console.log('Month filter changed to:', value);
        if (this.loading) {
          console.log('Still loading, skipping filter application');
          return;
        }
        console.log('Tasks loaded, applying filters...');
        this.applyFilters();
      });

    } catch (error: any) {
      console.error('Error in loadTasks:', error);
      this.loading = false;
      this.snackBar.open(error.message || 'Failed to load tasks', 'Close', { duration: 5000 });
    }
  }

  setupAvailableMonths(tasks: Task[]) {
    const monthsSet = new Set<string>();

    for (const task of tasks) {
      const date = new Date(task.date);
      const monthKey = `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}`;
      monthsSet.add(monthKey);
    }

    this.availableMonths = Array.from(monthsSet)
      .sort((a, b) => b.localeCompare(a)) // Latest months first
      .map(monthKey => {
        const [year, month] = monthKey.split('-');
        const date = new Date(Number.parseInt(year, 10), Number.parseInt(month, 10) - 1);
        return {
          value: monthKey,
          label: date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
        };
      });
  }

  applyFilters() {
    let filteredTasks = [...this.allTasks];

    console.log('=== APPLYING FILTERS ===');
    console.log('All tasks count:', filteredTasks.length);
    console.log('Selected month filter:', this.monthFilter.value);

    // Apply month filter
    const selectedMonth = this.monthFilter.value;
    if (selectedMonth) {
      filteredTasks = filteredTasks.filter(task => {
        const date = new Date(task.date);
        const taskMonth = `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}`;
        const matches = taskMonth === selectedMonth;
        if (!matches) {
          console.log(`Task ${task.title} (${taskMonth}) does not match filter ${selectedMonth}`);
        }
        return matches;
      });
      console.log('After month filter:', filteredTasks.length, 'tasks');
    }

    // Sort by date (newest first)
    filteredTasks.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    this.totalTasks = filteredTasks.length;

    // Force update the data source
    this.dataSource.data = filteredTasks;
    this.dataSource._updateChangeSubscription(); // Force table update

    // Calculate monthly statistics for filtered tasks
    console.log('About to calculate stats for', filteredTasks.length, 'filtered tasks');
    this.calculateMonthlyStats(filteredTasks);

    console.log('Final filtered tasks count:', this.totalTasks);

    // Reset paginator to first page when filtering
    if (this.paginator) {
      this.paginator.firstPage();
    }

    // Trigger change detection
    this.cdr.detectChanges();
    console.log('=== FILTERS APPLIED ===');
  }  onPageChange(event: PageEvent) {
    this.pageSize = event.pageSize;
    this.pageIndex = event.pageIndex;
  }

  clearMonthFilter() {
    console.log('Clearing month filter');
    this.monthFilter.setValue('');
  }

  calculateMonthlyStats(tasks: Task[]) {
    console.log('Calculating monthly stats for tasks:', tasks.length);

    // Reset stats if no tasks
    if (tasks.length === 0) {
      this.monthlyStats = {
        totalWorkTime: 0,
        totalOvertimeMinutes: 0,
        workingDays: 0,
        averageHoursPerDay: 0
      };
      console.log('No tasks - stats reset to zero');
      return;
    }

    // Group tasks by date to calculate daily totals
    const dailyTasks = new Map<string, Task[]>();

    for (const task of tasks) {
      const dateKey = new Date(task.date).toDateString();
      if (!dailyTasks.has(dateKey)) {
        dailyTasks.set(dateKey, []);
      }
      dailyTasks.get(dateKey)!.push(task);
    }

    let totalWorkMinutes = 0;
    let totalOvertimeMinutes = 0;
    let workingDays = dailyTasks.size;

    console.log('Processing', workingDays, 'working days');

    // Calculate daily work time and overtime for each day
    for (const [, dayTasks] of dailyTasks) {
      const dailyStats = this.calculateDailyStats(dayTasks);
      totalWorkMinutes += dailyStats.workMinutes;
      totalOvertimeMinutes += dailyStats.overtimeMinutes;
      console.log(`Day stats: ${dailyStats.workMinutes}min work, ${dailyStats.overtimeMinutes}min overtime`);
    }

    this.monthlyStats = {
      totalWorkTime: totalWorkMinutes,
      totalOvertimeMinutes,
      workingDays,
      averageHoursPerDay: workingDays > 0 ? totalWorkMinutes / (workingDays * 60) : 0
    };

    console.log('Final Monthly Stats:', this.monthlyStats);
    console.log('Formatted work time:', this.getMonthlyWorkTimeFormatted());
    console.log('Formatted overtime:', this.getMonthlyOvertimeFormatted());
  }

  calculateDailyStats(dayTasks: Task[]): { workMinutes: number; overtimeMinutes: number } {
    // Calculate total minutes worked in the day
    let totalDailyMinutes = 0;

    for (const task of dayTasks) {
      const taskMinutes = this.calculateTaskMinutes(task.startTime, task.endTime);
      totalDailyMinutes += taskMinutes;
    }

    // Check if any task in the day is marked as a holiday
    const isHolidayDay = dayTasks.some(task => task.isHoliday);

    if (isHolidayDay) {
      // If it's a holiday, overtime is calculated based on actual worked time
      // Holiday overtime = actual worked minutes (since all work on holidays is considered overtime)
      let overtimeMinutes = 0;

      if (totalDailyMinutes >= this.OVERTIME_THRESHOLD) {
        // Round down to nearest 15-minute interval
        overtimeMinutes = Math.floor(totalDailyMinutes / this.OVERTIME_THRESHOLD) * this.OVERTIME_THRESHOLD;
      }

      console.log(`Holiday day: ${totalDailyMinutes}min worked, overtime = ${overtimeMinutes}min (actual working hours)`);

      return {
        workMinutes: 0, // No regular work time on holidays
        overtimeMinutes
      };
    }

    // Standard work day is 8 hours (480 minutes)
    const standardWorkMinutes = this.WORK_HOURS_PER_DAY * 60;

    // Check if work extends beyond 4:15 PM
    const workEndMinutes = this.timeToMinutes(this.WORK_END_TIME);
    let lateWorkMinutes = 0;

    // Find the latest end time of the day
    const latestEndTime = dayTasks.reduce((latest, task) => {
      const taskEndMinutes = this.timeToMinutes(task.endTime);
      return taskEndMinutes > this.timeToMinutes(latest) ? task.endTime : latest;
    }, '00:00');

    const latestEndMinutes = this.timeToMinutes(latestEndTime);
    if (latestEndMinutes > workEndMinutes) {
      lateWorkMinutes = latestEndMinutes - workEndMinutes;
    }

    // Calculate overtime as either excess work time OR late work time (whichever is greater)
    const excessWorkMinutes = Math.max(0, totalDailyMinutes - standardWorkMinutes);
    const calculatedOvertimeMinutes = Math.max(excessWorkMinutes, lateWorkMinutes);

    // Round down overtime to nearest 15-minute interval and apply minimum threshold
    let overtimeMinutes = 0;
    if (calculatedOvertimeMinutes >= this.OVERTIME_THRESHOLD) {
      // Round down to nearest 15-minute interval (e.g., 284 minutes -> 270 minutes)
      overtimeMinutes = Math.floor(calculatedOvertimeMinutes / this.OVERTIME_THRESHOLD) * this.OVERTIME_THRESHOLD;
    }

    console.log(`Regular day: excess=${excessWorkMinutes}min, late=${lateWorkMinutes}min, calculated=${calculatedOvertimeMinutes}min, rounded=${overtimeMinutes}min`);

    return {
      workMinutes: totalDailyMinutes,
      overtimeMinutes
    };
  }

  calculateTaskMinutes(startTime: string, endTime: string): number {
    const start = this.timeToMinutes(startTime);
    const end = this.timeToMinutes(endTime);
    return Math.max(0, end - start);
  }

  timeToMinutes(time: string): number {
    const [hours, minutes] = time.split(':').map(Number);
    return hours * 60 + minutes;
  }

  minutesToHours(minutes: number): string {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;

    if (hours === 0) {
      return `${mins}m`;
    } else if (mins === 0) {
      return `${hours}h`;
    } else {
      return `${hours}h ${mins}m`;
    }
  }

  getMonthlyWorkTimeFormatted(): string {
    return this.minutesToHours(this.monthlyStats.totalWorkTime);
  }

  getMonthlyOvertimeFormatted(): string {
    return this.minutesToHours(this.monthlyStats.totalOvertimeMinutes);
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

  calculateTaskOvertime(task: Task): string {
    if (task.isHoliday) {
      // Holiday tasks get overtime based on actual worked time
      const taskMinutes = this.calculateTaskMinutes(task.startTime, task.endTime);
      let overtimeMinutes = 0;

      if (taskMinutes >= this.OVERTIME_THRESHOLD) {
        // Round down to nearest 15-minute interval
        overtimeMinutes = Math.floor(taskMinutes / this.OVERTIME_THRESHOLD) * this.OVERTIME_THRESHOLD;
      }

      if (overtimeMinutes === 0) {
        return '0m';
      }

      const hours = Math.floor(overtimeMinutes / 60);
      const minutes = overtimeMinutes % 60;

      if (hours > 0) {
        return `${hours}h ${minutes}m`;
      }
      return `${minutes}m`;
    }

    // For regular tasks, we need to check if this task contributes to daily overtime
    // Find all tasks for the same date
    const taskDate = new Date(task.date).toDateString();
    const dayTasks = this.dataSource.data.filter((t: Task) =>
      new Date(t.date).toDateString() === taskDate
    );

    // Calculate daily stats
    const dailyStats = this.calculateDailyStats(dayTasks);

    if (dailyStats.overtimeMinutes === 0) {
      return '0m';
    }

    // For regular days, distribute overtime proportionally among tasks
    const totalDayMinutes = dayTasks.reduce((total: number, t: Task) =>
      total + this.calculateTaskMinutes(t.startTime, t.endTime), 0
    );

    const taskMinutes = this.calculateTaskMinutes(task.startTime, task.endTime);
    const taskOvertimeMinutes = Math.floor((dailyStats.overtimeMinutes * taskMinutes) / totalDayMinutes);

    if (taskOvertimeMinutes === 0) {
      return '0m';
    }

    const hours = Math.floor(taskOvertimeMinutes / 60);
    const minutes = taskOvertimeMinutes % 60;

    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${minutes}m`;
  }

  isToday(date: Date): boolean {
    const today = new Date();
    const taskDate = new Date(date);
    return taskDate.toDateString() === today.toDateString();
  }

  addTask() {
    const dialogRef = this.dialog.open(AddTask, {
      width: '600px',
      maxHeight: '90vh',
      disableClose: false,
      autoFocus: true
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result === true) {
        // Task was created successfully, refresh the list
        this.loadTasks();
      }
    });
  }

  editTask(task: Task) {
    const dialogRef = this.dialog.open(EditTaskDialogComponent, {
      width: '600px',
      maxHeight: '90vh',
      disableClose: false,
      autoFocus: true,
      data: task
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result === true) {
        // Task was updated successfully, refresh the list
        this.loadTasks();
      }
    });
  }

  deleteTask(task: Task) {
    // Show confirmation dialog before deleting
    this.confirmationService.confirmDeleteTask(task.title).subscribe(async (confirmed) => {
      if (confirmed) {
        try {
          await this.taskService.deleteTask(task.id!);
          this.snackBar.open('Task deleted successfully', 'Close', { duration: 3000 });
          // Refresh the task list
          this.loadTasks();
        } catch (error: any) {
          this.snackBar.open(error.message || 'Failed to delete task', 'Close', { duration: 5000 });
        }
      }
    });
  }


}
