import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-signup',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterLink,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatSnackBarModule,
    MatIconModule
  ],
  templateUrl: './signup.html',
  styleUrl: './signup.scss',
})
export class Signup {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly snackBar = inject(MatSnackBar);

  loading = false;
  hidePassword = true;
  hideConfirmPassword = true;

  testMethod() {
    console.log('Test method called - component is working!');
    this.snackBar.open('Test successful!', 'Close', { duration: 2000 });
  }

  signupForm: FormGroup = this.fb.nonNullable.group({
    firstName: ['', [Validators.required, Validators.minLength(2)]],
    lastName: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    confirmPassword: ['', Validators.required]
  }, { validators: this.passwordMatchValidator });

  passwordMatchValidator(control: any) {
    const password = control.get('password');
    const confirmPassword = control.get('confirmPassword');

    if (password && confirmPassword && password.value !== confirmPassword.value) {
      return { passwordMismatch: true };
    }
    return null;
  }

  async onSubmit() {
    console.log('=== SIGNUP FORM SUBMISSION ===');
    console.log('Signup form submitted:', this.signupForm.value);
    console.log('Form valid:', this.signupForm.valid);
    console.log('Form errors:', this.signupForm.errors);
    console.log('Loading state:', this.loading);

    // Prevent double submission
    if (this.loading) {
      console.log('Already loading, preventing double submission');
      return;
    }

    if (this.signupForm.valid) {
      this.loading = true;
      try {
        const { firstName, lastName, email, password } = this.signupForm.value;
        const displayName = `${firstName} ${lastName}`.trim();

        console.log('Attempting to sign up with:', { firstName, lastName, email, displayName });

        await this.authService.signUp(email, password, {
          firstName,
          lastName,
          displayName,
          email
        });

        console.log('Signup successful');
        this.snackBar.open('Account created successfully! Welcome! 🎉', 'Close', { duration: 3000 });
        this.router.navigate(['/tasks']);
      } catch (error: any) {
        console.error('Signup error:', error);
        this.snackBar.open(error.message || 'Failed to create account', 'Close', { duration: 5000 });
      } finally {
        this.loading = false;
      }
    } else {
      console.log('Form is invalid');
      console.log('Field errors:');
      Object.keys(this.signupForm.controls).forEach(key => {
        const control = this.signupForm.get(key);
        if (control?.errors) {
          console.log(`${key}:`, control.errors);
        }
      });
    }
  }
}
