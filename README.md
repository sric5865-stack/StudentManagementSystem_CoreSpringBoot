# Student Management System — Assignment 3

A complete full-stack **Student Management System** built with **Angular 19**, **Spring Boot 3.4.5**, **Spring Data JPA / Hibernate**, and **PostgreSQL 16**.

Users can register, view, search, inspect, update, and delete student records with client-side and server-side validation, structured error handling, CORS protection, and permanent persistence in PostgreSQL.

---

## 1. Project Objectives

- Register new students using Angular Reactive Forms and store them permanently in PostgreSQL.
- Display all registered students in a responsive table backed by Spring Boot REST APIs.
- Search students by full name, email address, or course without modifying underlying records.
- View individual student details and handle missing IDs gracefully (HTTP 404).
- Update existing student information with duplicate-email detection (HTTP 409).
- Delete student records safely via a confirmation modal.
- Protect database credentials using environment variables or a gitignored local properties file.

---

## 2. Technologies Used

| Layer | Technologies |
| --- | --- |
| **Frontend** | Angular 19 (standalone components), TypeScript, HTML5, CSS3, Angular HttpClient, Angular Routing, Reactive Forms |
| **Backend** | Java 21, Spring Boot 3.4.5, Spring Web, Spring Data JPA, Hibernate 6, Jakarta Validation, Maven |
| **Database** | PostgreSQL 16 (manageable via `psql` or pgAdmin) |
| **Tools** | Visual Studio Code, IntelliJ IDEA / Eclipse, Postman, Git |

> **Java Compatibility:** Spring Boot 3.x requires Java 17+. This project targets Java 21.

---

## 3. Project Folder Structure

```text
StudentManagementSystem_Task3/
├── student-management-ui/
│   ├── package.json
│   ├── angular.json
│   ├── tsconfig.json
│   └── src/
│       ├── index.html
│       ├── styles.css
│       └── app/
│           ├── models/
│           │   └── student.ts
│           ├── services/
│           │   ├── student.service.ts
│           │   └── notification.service.ts
│           ├── components/
│           │   ├── dashboard/
│           │   ├── student-list/
│           │   ├── student-form/
│           │   └── student-details/
│           ├── app.config.ts
│           ├── app.routes.ts
│           └── app.component.{ts,html,css}
│
├── student-management-api/
│   ├── pom.xml
│   ├── application-local.properties.example
│   ├── db/
│   │   └── schema.sql
│   └── src/
│       ├── main/
│       │   ├── java/com/training/student/
│       │   │   ├── StudentManagementApplication.java
│       │   │   ├── config/
│       │   │   │   └── CorsConfig.java
│       │   │   ├── controller/
│       │   │   │   └── StudentController.java
│       │   │   ├── entity/
│       │   │   │   └── Student.java
│       │   │   ├── exception/
│       │   │   │   ├── DuplicateEmailException.java
│       │   │   │   ├── GlobalExceptionHandler.java
│       │   │   │   └── StudentNotFoundException.java
│       │   │   ├── repository/
│       │   │   │   └── StudentRepository.java
│       │   │   └── service/
│       │   │       └── StudentService.java
│       │   └── resources/
│       │       └── application.properties
│       └── test/
│           └── java/com/training/student/
│               └── StudentControllerIntegrationTest.java
│
├── README.md
└── .gitignore
```

---

## 4. Software Prerequisites

- **Java JDK 17+** (verified with OpenJDK 21)
- **Apache Maven 3.8+** (verified with Maven 3.9)
- **Node.js 20+ & npm** (verified with Node v22, npm 12)
- **PostgreSQL 14+** (verified with PostgreSQL 16)
- **Git**

---

## 5. PostgreSQL Database Setup

### Start PostgreSQL

- **Linux (Ubuntu/Debian):**
  ```bash
  sudo service postgresql start
  pg_isready
  ```
- **Windows:** Start the `postgresql-x64-16` service from **Services** (`services.msc`) or open **pgAdmin**.
- **macOS (Homebrew):**
  ```bash
  brew services start postgresql@16
  ```

### Create Database, User, and Table

Using `psql` (or pgAdmin Query Tool):

```sql
CREATE DATABASE student_management;
CREATE USER student_app WITH PASSWORD 'YOUR_STRONG_PASSWORD';
GRANT ALL PRIVILEGES ON DATABASE student_management TO student_app;

\c student_management
GRANT ALL ON SCHEMA public TO student_app;
```

Then run the table definition from `student-management-api/db/schema.sql`:

```sql
CREATE TABLE IF NOT EXISTS student (
    id BIGSERIAL PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL,
    course VARCHAR(100) NOT NULL,
    age INTEGER NOT NULL CHECK (age >= 16 AND age <= 100),
    CONSTRAINT uk_student_email UNIQUE (email)
);
```

---

## 6. Database Credentials Configuration

Real credentials are **never** hardcoded in tracked files.

Option A — Local properties file (**recommended for local development**):

```bash
cd student-management-api
cp application-local.properties.example application-local.properties
```

Edit `application-local.properties` (already excluded by `.gitignore`) with your real PostgreSQL password:

```properties
DB_URL=jdbc:postgresql://localhost:5432/student_management
DB_USERNAME=student_app
DB_PASSWORD=YOUR_REAL_LOCAL_PASSWORD
CORS_ALLOWED_ORIGINS=http://localhost:4200
```

Option B — Environment variables:

- **Linux / macOS:**
  ```bash
  export DB_URL="jdbc:postgresql://localhost:5432/student_management"
  export DB_USERNAME="student_app"
  export DB_PASSWORD="YOUR_REAL_LOCAL_PASSWORD"
  ```
- **Windows PowerShell:**
  ```powershell
  $env:DB_URL="jdbc:postgresql://localhost:5432/student_management"
  $env:DB_USERNAME="student_app"
  $env:DB_PASSWORD="YOUR_REAL_LOCAL_PASSWORD"
  ```

---

## 7. Maven Dependencies (`pom.xml`)

- **`spring-boot-starter-web`** — Embedded Tomcat server, Spring MVC, Jackson JSON serialization, and REST controllers.
- **`spring-boot-starter-data-jpa`** — Spring Data JPA repositories and Hibernate ORM integration.
- **`spring-boot-starter-validation`** — Jakarta Bean Validation (`@NotBlank`, `@Size`, `@Email`, `@Min`, `@Max`).
- **`postgresql`** — Official PostgreSQL JDBC driver (`runtime` scope).
- **`spring-boot-starter-test`** — JUnit 5, Spring Boot Test, and MockMvc for integration testing.

---

## 8. Running the Backend (Spring Boot)

```bash
cd StudentManagementSystem_Task3/student-management-api
mvn spring-boot:run
```

Or build and run the executable JAR:

```bash
mvn package -DskipTests
java -jar target/student-management-api-1.0.0.jar
```

Backend API base URL: `http://localhost:8080/api/students`

---

## 9. Running the Frontend (Angular)

In a separate terminal:

```bash
cd StudentManagementSystem_Task3/student-management-ui
npm install
npm start
```

Open your browser at: `http://localhost:4200`

Production build command:

```bash
npm run build
```

---

## 10. REST API Documentation

Base URL: `http://localhost:8080/api/students`

| Method | Endpoint | Description | Success Status | Error Statuses |
| --- | --- | --- | --- | --- |
| `POST` | `/api/students` | Register a new student | `201 Created` | `400 Bad Request`, `409 Conflict` |
| `GET` | `/api/students` | List all students (optional `?search=...`) | `200 OK` | `500 Internal Server Error` |
| `GET` | `/api/students/search?query=...` | Search by full name, email, or course | `200 OK` | `500 Internal Server Error` |
| `GET` | `/api/students/{id}` | Get student details by ID | `200 OK` | `400 Bad Request`, `404 Not Found` |
| `PUT` | `/api/students/{id}` | Update an existing student | `200 OK` | `400 Bad Request`, `404 Not Found`, `409 Conflict` |
| `DELETE` | `/api/students/{id}` | Delete a student record | `200 OK` | `400 Bad Request`, `404 Not Found` |

### Sample JSON Request (`POST` / `PUT`)

```json
{
  "fullName": "Rahul Sharma",
  "email": "rahul@example.com",
  "course": "Java",
  "age": 22
}
```

### Sample Error Response (`400 Bad Request` / `409 Conflict`)

```json
{
  "timestamp": "2026-12-26T14:00:00Z",
  "status": 409,
  "error": "Conflict",
  "message": "A student with email 'rahul@example.com' already exists",
  "path": "/api/students",
  "fieldErrors": {
    "email": "A student with email 'rahul@example.com' already exists"
  }
}
```

---

## 11. Testing Instructions

### Automated Backend Integration Tests

Runs against your configured PostgreSQL database (creates, searches, checks duplicate email, updates, deletes, validates errors, and cleans up its test record):

```bash
cd StudentManagementSystem_Task3/student-management-api
mvn test
```

### Quick `curl` Smoke Tests

```bash
# Create
curl -i -X POST http://localhost:8080/api/students \
  -H "Content-Type: application/json" \
  -d '{"fullName":"Rahul Sharma","email":"rahul@example.com","course":"Java","age":22}'

# List all
curl -i http://localhost:8080/api/students

# Search
curl -i "http://localhost:8080/api/students?search=java"

# Missing ID (404)
curl -i http://localhost:8080/api/students/99999

# CORS allowed origin
curl -i -H "Origin: http://localhost:4200" http://localhost:8080/api/students
```

---

## 12. Troubleshooting

- **`Connection refused` to PostgreSQL (port 5432):** Make sure PostgreSQL is running (`pg_isready`) and `DB_URL` matches your host/port.
- **`password authentication failed for user "student_app"`:** Check `student-management-api/application-local.properties` or environment variables match your PostgreSQL password.
- **CORS error in browser:** Ensure `CORS_ALLOWED_ORIGINS` includes `http://localhost:4200` and the Angular app is accessed via `http://localhost:4200`.
- **Port already in use (8080 or 4200):** Stop the existing process occupying the port or run Angular with `npx ng serve --port 4201` (and update `CORS_ALLOWED_ORIGINS`).
- **Maven Central HTTP 429:** If Maven Central rate-limits your network, configure a mirror in `~/.m2/settings.xml` (outside the repository).

---

## 13. GitHub Submission

```bash
cd StudentManagementSystem_Task3
git init
git branch -M main
git add .
git status   # Confirm application-local.properties, node_modules/, target/, dist/ are NOT staged
git commit -m "Complete Student Management System - Assignment 3"
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```
