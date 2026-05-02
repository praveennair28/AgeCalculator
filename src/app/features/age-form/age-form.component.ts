import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  AbstractControl,
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../../core/auth.service';

function notFutureDateValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value;
    if (!value) return null;
    // Parse YYYY-MM-DD as local time to avoid UTC midnight shifting the date
    const [year, month, day] = (value as string).split('-').map(Number);
    const inputDate = new Date(year, month - 1, day);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return inputDate > today ? { futureDate: true } : null;
  };
}

@Component({
  selector: 'app-age-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
  ],
  templateUrl: './age-form.component.html',
  styleUrl: './age-form.component.scss',
})
export class AgeFormComponent {
  ageForm: FormGroup;
  calculatedAge: number | null = null;
  submitted = false;

  constructor(private fb: FormBuilder, private auth: AuthService) {
    this.ageForm = this.buildForm();
  }

  buildForm(): FormGroup {
    return this.fb.group({
      name: [
        '',
        [
          Validators.required,
          Validators.minLength(2),
          Validators.maxLength(100),
          Validators.pattern(/^[a-zA-Z\s'-]+$/),
        ],
      ],
      dateOfBirth: ['', [Validators.required, notFutureDateValidator()]],
    });
  }

  onSubmit(): void {
    this.submitted = true;
    this.ageForm.markAllAsTouched();
    if (this.ageForm.invalid) {
      this.calculatedAge = null;
      return;
    }
    // Parse as local time to avoid UTC midnight shifting the date across timezones
    const [year, month, day] = (this.ageForm.value.dateOfBirth as string).split('-').map(Number);
    const dob = new Date(year, month - 1, day);
    this.calculatedAge = this.calculateAge(dob);
  }

  calculateAge(dob: Date): number {
    const today = new Date();
    let age = today.getFullYear() - dob.getFullYear();
    if (
      today.getMonth() < dob.getMonth() ||
      (today.getMonth() === dob.getMonth() && today.getDate() < dob.getDate())
    ) {
      age -= 1;
    }
    return age;
  }

  resetForm(): void {
    this.submitted = false;
    this.calculatedAge = null;
    this.ageForm.reset();
  }

  logout(): void {
    this.auth.logout();
  }

  get nameErrors() { return this.ageForm.get('name')?.errors; }
  get dobErrors() { return this.ageForm.get('dateOfBirth')?.errors; }
}
