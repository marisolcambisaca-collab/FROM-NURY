import { Component, signal } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, AbstractControl, ValidationErrors } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { UserService } from '../../../core/services/user.service';
import { UserType } from '../../../core/models/user.model';

function passwordMatchValidator(control: AbstractControl): ValidationErrors | null {
  const password = control.get('password');
  const rewritePassword = control.get('rewritePassword');
  if (password && rewritePassword && password.value !== rewritePassword.value) {
    rewritePassword.setErrors({ passwordMismatch: true });
    return { passwordMismatch: true };
  }
  return null;
}

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './register.component.html',
 styleUrls: ['./register.css']
})
export class RegisterComponent {
  form: FormGroup;
  loading = signal(false);
  error = signal<string | null>(null);
  success = signal(false);
  showPassword = signal(false);

  userTypes: { value: UserType; label: string; icon: string }[] = [
 { value: 'REGULAR', label: 'Regular', icon: 'bi bi-person' },
{ value: 'CONTENT_CREATOR', label: 'Creador de Contenido', icon: 'bi bi-camera-video' },
{ value: 'BUSINESS_ACCOUNT', label: 'Business', icon: 'bi bi-briefcase' },
{ value: 'ADMINISTRATOR', label: 'Administrador', icon: 'bi bi-shield-lock' }
  ];

  constructor(private fb: FormBuilder, private userService: UserService, private router: Router) {
    this.form = this.fb.group({
      nameUser: ['', [Validators.required, Validators.minLength(5), Validators.maxLength(50)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(200)]],
      rewritePassword: ['', Validators.required],
      typeUser: ['REGULAR', Validators.required],
      visibility: [true]
    }, { validators: passwordMatchValidator });
  }

  onSubmit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.loading.set(true);
    this.error.set(null);

    this.userService.createUser(this.form.value).subscribe({
      next: () => {
        this.loading.set(false);
        this.success.set(true);
        setTimeout(() => this.router.navigate(['/auth/login']), 2000);
      },
      error: (err) => {
        this.loading.set(false);
        const msg = err?.error?.errors?.[0] ?? err?.error?.message ?? 'Error al crear la cuenta';
        this.error.set(msg);
      }
    });
  }

  get nameCtrl() { return this.form.get('nameUser')!; }
  get emailCtrl() { return this.form.get('email')!; }
  get passwordCtrl() { return this.form.get('password')!; }
  get rewriteCtrl() { return this.form.get('rewritePassword')!; }
  get typeCtrl() { return this.form.get('typeUser')!; }
}
