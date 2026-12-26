-- PostgreSQL schema reference for Assignment 3: Student Management System
-- Run as a PostgreSQL superuser (e.g., postgres) or adapt ownership as needed.

-- Optional: create database and dedicated app user (run separately from psql)
-- CREATE DATABASE student_management;
-- CREATE USER student_app WITH PASSWORD 'YOUR_STRONG_PASSWORD';
-- GRANT ALL PRIVILEGES ON DATABASE student_management TO student_app;

-- Connect to student_management before running the table DDL below:
-- \c student_management

CREATE TABLE IF NOT EXISTS student (
    id BIGSERIAL PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL,
    course VARCHAR(100) NOT NULL,
    age INTEGER NOT NULL CHECK (age >= 16 AND age <= 100),
    CONSTRAINT uk_student_email UNIQUE (email)
);
