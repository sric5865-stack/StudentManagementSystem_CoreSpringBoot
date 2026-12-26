import { Routes } from '@angular/router';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { StudentDetailsComponent } from './components/student-details/student-details.component';
import { StudentFormComponent } from './components/student-form/student-form.component';
import { StudentListComponent } from './components/student-list/student-list.component';

export const routes: Routes = [
  { path: '', component: DashboardComponent, title: 'Dashboard — Student Management System' },
  { path: 'students', component: StudentListComponent, title: 'Students — Student Management System' },
  { path: 'students/new', component: StudentFormComponent, title: 'Add Student — Student Management System' },
  { path: 'students/:id', component: StudentDetailsComponent, title: 'Student Details — Student Management System' },
  { path: 'students/:id/edit', component: StudentFormComponent, title: 'Edit Student — Student Management System' },
  { path: '**', redirectTo: '' }
];
