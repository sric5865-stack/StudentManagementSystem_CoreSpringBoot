import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Student } from '../../models/student';
import { StudentService } from '../../services/student.service';

interface CourseDistribution {
  course: string;
  count: number;
  percentage: number;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css'
})
export class DashboardComponent implements OnInit {
  private readonly studentService = inject(StudentService);

  readonly students = signal<Student[]>([]);
  readonly loading = signal<boolean>(true);
  readonly error = signal<string | null>(null);

  readonly totalStudents = computed(() => this.students().length);

  readonly courseDistribution = computed<CourseDistribution[]>(() => {
    const items = this.students();
    if (items.length === 0) {
      return [];
    }

    const counts = new Map<string, number>();
    for (const student of items) {
      counts.set(student.course, (counts.get(student.course) ?? 0) + 1);
    }

    return Array.from(counts.entries())
      .map(([course, count]) => ({
        course,
        count,
        percentage: Math.round((count / items.length) * 100)
      }))
      .sort((a, b) => b.count - a.count || a.course.localeCompare(b.course));
  });

  readonly activeCourses = computed(() => this.courseDistribution().length);

  readonly averageAge = computed(() => {
    const items = this.students();
    if (items.length === 0) {
      return '—';
    }
    const total = items.reduce((sum, s) => sum + s.age, 0);
    return (total / items.length).toFixed(1);
  });

  readonly recentStudents = computed(() =>
    [...this.students()]
      .sort((a, b) => b.id - a.id)
      .slice(0, 5)
  );

  ngOnInit(): void {
    this.loadOverview();
  }

  loadOverview(): void {
    this.loading.set(true);
    this.error.set(null);

    this.studentService.getAllStudents().subscribe({
      next: (data) => {
        this.students.set(data);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set(this.studentService.parseError(err, 'Failed to load student overview.').message);
        this.loading.set(false);
      }
    });
  }
}
