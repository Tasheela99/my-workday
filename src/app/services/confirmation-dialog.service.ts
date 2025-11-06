import { Injectable, inject } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Observable } from 'rxjs';
import { ConfirmationDialogComponent, ConfirmationDialogData } from '../components/confirmation-dialog/confirmation-dialog.component';

@Injectable({
  providedIn: 'root'
})
export class ConfirmationDialogService {
  private readonly dialog = inject(MatDialog);

  /**
   * Opens a confirmation dialog
   * @param data Configuration for the dialog
   * @returns Observable<boolean> - true if confirmed, false if cancelled
   */
  openConfirmationDialog(data: ConfirmationDialogData): Observable<boolean> {
    const dialogRef = this.dialog.open(ConfirmationDialogComponent, {
      width: '400px',
      maxWidth: '90vw',
      data: data,
      disableClose: true, // Prevent closing by clicking outside
      autoFocus: false    // Don't auto-focus the first button
    });

    return dialogRef.afterClosed();
  }

  /**
   * Quick method for logout confirmation
   */
  confirmLogout(): Observable<boolean> {
    return this.openConfirmationDialog({
      title: 'Sign Out',
      message: 'Are you sure you want to sign out? You will need to sign in again to access your tasks.',
      confirmText: 'Sign Out',
      cancelText: 'Stay Signed In',
      type: 'warning',
      icon: 'logout'
    });
  }

  /**
   * Quick method for delete task confirmation
   */
  confirmDeleteTask(taskTitle: string): Observable<boolean> {
    return this.openConfirmationDialog({
      title: 'Delete Task',
      message: `Are you sure you want to delete "${taskTitle}"? This action cannot be undone.`,
      confirmText: 'Delete',
      cancelText: 'Keep Task',
      type: 'danger',
      icon: 'delete_forever'
    });
  }

  /**
   * Quick method for update task confirmation
   */
  confirmUpdateTask(taskTitle: string): Observable<boolean> {
    return this.openConfirmationDialog({
      title: 'Update Task',
      message: `Are you sure you want to save the changes to "${taskTitle}"?`,
      confirmText: 'Save Changes',
      cancelText: 'Discard Changes',
      type: 'info',
      icon: 'save'
    });
  }

  /**
   * Quick method for general destructive actions
   */
  confirmDestructiveAction(title: string, message: string, actionText: string = 'Delete'): Observable<boolean> {
    return this.openConfirmationDialog({
      title: title,
      message: message,
      confirmText: actionText,
      cancelText: 'Cancel',
      type: 'danger',
      icon: 'warning'
    });
  }
}
