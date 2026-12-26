export interface Student {
  id: number;
  fullName: string;
  email: string;
  course: string;
  age: number;
}

export interface StudentPayload {
  fullName: string;
  email: string;
  course: string;
  age: number;
}

export interface ApiErrorResponse {
  timestamp?: string;
  status?: number;
  error?: string;
  message?: string;
  path?: string;
  fieldErrors?: Record<string, string>;
}

export interface ParsedApiError {
  status: number;
  message: string;
  fieldErrors: Record<string, string>;
}
