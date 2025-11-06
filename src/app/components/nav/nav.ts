import { CommonModule } from '@angular/common';
import { Component, inject, Input } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatToolbarModule } from '@angular/material/toolbar';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { ConfirmationDialogService } from '../../services/confirmation-dialog.service';

@Component({
  selector: 'app-nav',
  standalone: true,
  imports: [
    CommonModule,
    MatButtonModule,
    MatDividerModule,
    MatIconModule,
    MatMenuModule,
    MatSnackBarModule,
    MatToolbarModule
  ],
  templateUrl: './nav.html',
  styleUrls: ['./nav.scss'],
})
export class Nav {
private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly snackBar = inject(MatSnackBar);
  private readonly confirmationService = inject(ConfirmationDialogService);

  @Input() title: string = 'Daily Tasks';
  @Input() userDisplayName: string = '';
  @Input() icon: string = 'assignment';
  @Input() showBackButton: boolean = false;
  @Input() showSignOut: boolean = true;
  @Input() backButtonTitle: string = 'Go back';

  goBack() {
    this.router.navigate(['/tasks']);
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
