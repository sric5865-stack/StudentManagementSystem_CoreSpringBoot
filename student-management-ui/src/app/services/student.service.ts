import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiErrorResponse, ParsedApiError, Student, StudentPayload } from '../models/student';

@Injectable({
  providedIn: 'root'
})
export class StudentService {
  private readonly apiUrl = 'http://localhost:8080/api/students';

  constructor(private readonly http: HttpClient) {}

  getAllStudents(search?: string): Observable<Student[]> {
    let params = new HttpParams();
    if (search && search.trim().length > 0) {
      params = params.set('search', search.trim());
    }
    return this.http.get<Student[]>(this.apiUrl, { params });
  }

  getStudentById(id: number): Observable<Student> {
    return this.http.get<Student>(`${this.apiUrl}/${id}`);
  }

  addStudent(student: StudentPayload): Observable<Student> {
    return this.http.post<Student>(this.apiUrl, student);
  }

  updateStudent(id: number, student: StudentPayload): Observable<Student> {
    return this.http.put<Student>(`${this.apiUrl}/${id}`, student);
  }

  deleteStudent(id: number): Observable<{ message: string; id: number }> {
    return this.http.delete<{ message: string; id: number }>(`${this.apiUrl}/${id}`);
  }

  parseError(error: unknown, fallback = 'Unable to complete the request. Please try again.'): ParsedApiError {
    if (error instanceof HttpErrorResponse) {
      if (error.status === 0) {
        return {
          status: 0,
          message: 'Cannot reach the Spring Boot backend at http://localhost:8080. Please verify the server is running.',
          fieldErrors: {}
        };
      }

      const body = (error.error && typeof error.error === 'object')
        ? (error.error as ApiErrorResponse)
        : null;

      return {
        status: error.status,
        message: body?.message || fallback,
        fieldErrors: body?.fieldErrors ? { ...body.fieldErrors } : {}
      };
    }

    return {
      status: -1,
      message: fallback,
      fieldErrors: {}
    };
  }
}
