import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Subject, debounceTime, distinctUntilChanged } from 'rxjs';
import { Student } from '../../models/student';
import { NotificationService } from '../../services/notification.service';
import { StudentService } from '../../services/student.service';

@Component({
  selector: 'app-student-list',
  standalone: true,
  imports: [RouterLink, FormsModule],
  templateUrl: './student-list.component.html',
  styleUrl: './student-list.component.css'
})
export class StudentListComponent implements OnInit {
  private readonly studentService = inject(StudentService);
  private readonly notifications = inject(NotificationService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly searchSubject = new Subject<string>();

  readonly students = signal<Student[]>([]);
  readonly loading = signal<boolean>(true);
  readonly error = signal<string | null>(null);
  readonly searchTerm = signal<string>('');
  readonly studentToDelete = signal<Student | null>(null);
  readonly deleting = signal<boolean>(false);

  ngOnInit(): void {
    this.searchSubject
      .pipe(
        debounceTime(260),
        distinctUntilChanged(),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((term) => {
        this.loadStudents(term);
      });

    this.loadStudents();
  }

  onSearchChange(value: string): void {
    this.searchTerm.set(value);
    this.searchSubject.next(value);
  }

  clearSearch(): void {
    this.searchTerm.set('');
    this.loadStudents('');
  }

  loadStudents(query: string = this.searchTerm()): void {
    this.loading.set(true);
    this.error.set(null);

    this.studentService.getAllStudents(query).subscribe({
      next: (data) => {
        this.students.set(data);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set(this.studentService.parseError(err, 'Failed to fetch student records.').message);
        this.loading.set(false);
      }
    });
  }

  requestDelete(student: Student): void {
    this.studentToDelete.set(student);
  }

  cancelDelete(): void {
    if (!this.deleting()) {
      this.studentToDelete.set(null);
    }
  }

  confirmDelete(): void {
    const target = this.studentToDelete();
    if (!target) {
      return;
    }

    this.deleting.set(true);
    this.studentService.deleteStudent(target.id).subscribe({
      next: () => {
        this.deleting.set(false);
        this.studentToDelete.set(null);
        this.notifications.success(`Deleted ${target.fullName} (ID #${target.id}).`);
        this.loadStudents(this.searchTerm());
      },
      error: (err) => {
        this.deleting.set(false);
        const parsed = this.studentService.parseError(err, 'Failed to delete student record.');
        this.notifications.error(parsed.message);
        this.studentToDelete.set(null);
      }
    });
  }
}
