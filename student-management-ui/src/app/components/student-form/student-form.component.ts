import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { StudentPayload } from '../../models/student';
import { NotificationService } from '../../services/notification.service';
import { StudentService } from '../../services/student.service';

@Component({
  selector: 'app-student-form',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './student-form.component.html',
  styleUrl: './student-form.component.css'
})
export class StudentFormComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly studentService = inject(StudentService);
  private readonly notifications = inject(NotificationService);

  readonly isEditMode = signal<boolean>(false);
  readonly studentId = signal<number | null>(null);
  readonly loadingStudent = signal<boolean>(false);
  readonly submitting = signal<boolean>(false);
  readonly serverError = signal<string | null>(null);
  readonly successMessage = signal<string | null>(null);
  readonly notFound = signal<boolean>(false);
  readonly backendFieldErrors = signal<Record<string, string>>({});

  readonly suggestedCourses = [
    'Java',
    'Spring Boot',
    'Angular',
    'Full-Stack Web Development',
    'PostgreSQL',
    'Cloud Computing',
    'Data Science'
  ];

  readonly form = this.fb.nonNullable.group({
    fullName: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(150)]],
    course: ['', [Validators.required, Validators.maxLength(100)]],
    age: [null as number | null, [Validators.required, Validators.min(16), Validators.max(100)]]
  });

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam !== null) {
      const parsedId = Number(idParam);
      if (!Number.isInteger(parsedId) || parsedId <= 0) {
        this.notFound.set(true);
        return;
      }
      this.isEditMode.set(true);
      this.studentId.set(parsedId);
      this.loadExistingStudent(parsedId);
    }

    this.form.valueChanges.subscribe(() => {
      if (Object.keys(this.backendFieldErrors()).length > 0) {
        this.backendFieldErrors.set({});
      }
      if (this.serverError()) {
        this.serverError.set(null);
      }
    });
  }

  private loadExistingStudent(id: number): void {
    this.loadingStudent.set(true);
    this.serverError.set(null);

    this.studentService.getStudentById(id).subscribe({
      next: (student) => {
        this.form.patchValue({
          fullName: student.fullName,
          email: student.email,
          course: student.course,
          age: student.age
        });
        this.loadingStudent.set(false);
      },
      error: (err) => {
        const parsed = this.studentService.parseError(err, 'Unable to load student record.');
        if (parsed.status === 404) {
          this.notFound.set(true);
        } else {
          this.serverError.set(parsed.message);
        }
        this.loadingStudent.set(false);
      }
    });
  }

  getFieldError(field: 'fullName' | 'email' | 'course' | 'age'): string | null {
    const backendMsg = this.backendFieldErrors()[field];
    if (backendMsg) {
      return backendMsg;
    }

    const control = this.form.controls[field];
    if (!control.touched && !control.dirty) {
      return null;
    }

    if (control.hasError('required')) {
      const labels: Record<string, string> = {
        fullName: 'Full name is required.',
        email: 'Email address is required.',
        course: 'Course is required.',
        age: 'Age is required.'
      };
      return labels[field];
    }

    if (control.hasError('minlength')) {
      return 'Full name must have at least 2 characters.';
    }

    if (control.hasError('maxlength')) {
      return field === 'email'
        ? 'Email must not exceed 150 characters.'
        : 'Maximum length is 100 characters.';
    }

    if (control.hasError('email')) {
      return 'Please enter a valid email address.';
    }

    if (control.hasError('min')) {
      return 'Age must be at least 16.';
    }

    if (control.hasError('max')) {
      return 'Age must not exceed 100.';
    }

    return null;
  }

  onSubmit(): void {
    this.serverError.set(null);
    this.successMessage.set(null);
    this.backendFieldErrors.set({});

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const raw = this.form.getRawValue();
    const payload: StudentPayload = {
      fullName: raw.fullName.trim(),
      email: raw.email.trim(),
      course: raw.course.trim(),
      age: Number(raw.age)
    };

    if (!payload.fullName || !payload.email || !payload.course || Number.isNaN(payload.age)) {
      this.form.markAllAsTouched();
      return;
    }

    this.submitting.set(true);
    const id = this.studentId();

    const request$ = this.isEditMode() && id !== null
      ? this.studentService.updateStudent(id, payload)
      : this.studentService.addStudent(payload);

    request$.subscribe({
      next: (saved) => {
        this.submitting.set(false);
        if (this.isEditMode()) {
          this.notifications.success(`Updated ${saved.fullName} successfully.`);
          this.router.navigate(['/students', saved.id]);
        } else {
          this.successMessage.set(`Registered ${saved.fullName} (ID #${saved.id}) in PostgreSQL.`);
          this.notifications.success(`Student ${saved.fullName} registered successfully.`);
          this.form.reset({
            fullName: '',
            email: '',
            course: '',
            age: null
          });
        }
      },
      error: (err) => {
        this.submitting.set(false);
        const parsed = this.studentService.parseError(err, 'Unable to save student record.');
        this.serverError.set(parsed.message);
        if (Object.keys(parsed.fieldErrors).length > 0) {
          this.backendFieldErrors.set(parsed.fieldErrors);
        }
      }
    });
  }

  resetForm(): void {
    this.form.reset({
      fullName: '',
      email: '',
      course: '',
      age: null
    });
    this.serverError.set(null);
    this.successMessage.set(null);
    this.backendFieldErrors.set({});
  }
}
