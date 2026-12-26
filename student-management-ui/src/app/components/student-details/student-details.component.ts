import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Student } from '../../models/student';
import { NotificationService } from '../../services/notification.service';
import { StudentService } from '../../services/student.service';

@Component({
  selector: 'app-student-details',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './student-details.component.html',
  styleUrl: './student-details.component.css'
})
export class StudentDetailsComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly studentService = inject(StudentService);
  private readonly notifications = inject(NotificationService);

  readonly student = signal<Student | null>(null);
  readonly loading = signal<boolean>(true);
  readonly notFound = signal<boolean>(false);
  readonly error = signal<string | null>(null);
  readonly showDeleteModal = signal<boolean>(false);
  readonly deleting = signal<boolean>(false);

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    const id = Number(idParam);
    if (!idParam || !Number.isInteger(id) || id <= 0) {
      this.loading.set(false);
      this.notFound.set(true);
      return;
    }
    this.loadStudent(id);
  }

  private loadStudent(id: number): void {
    this.loading.set(true);
    this.error.set(null);
    this.notFound.set(false);

    this.studentService.getStudentById(id).subscribe({
      next: (data) => {
        this.student.set(data);
        this.loading.set(false);
      },
      error: (err) => {
        const parsed = this.studentService.parseError(err, 'Failed to fetch student details.');
        if (parsed.status === 404) {
          this.notFound.set(true);
        } else {
          this.error.set(parsed.message);
        }
        this.loading.set(false);
      }
    });
  }

  getInitials(name: string): string {
    return name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join('');
  }

  confirmDelete(): void {
    const current = this.student();
    if (!current) {
      return;
    }

    this.deleting.set(true);
    this.studentService.deleteStudent(current.id).subscribe({
      next: () => {
        this.deleting.set(false);
        this.showDeleteModal.set(false);
        this.notifications.success(`Deleted ${current.fullName} (ID #${current.id}).`);
        this.router.navigate(['/students']);
      },
      error: (err) => {
        this.deleting.set(false);
        this.showDeleteModal.set(false);
        this.notifications.error(this.studentService.parseError(err, 'Unable to delete student.').message);
      }
    });
  }
}
