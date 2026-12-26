package com.training.student.service;

import com.training.student.entity.Student;
import com.training.student.exception.DuplicateEmailException;
import com.training.student.exception.StudentNotFoundException;
import com.training.student.repository.StudentRepository;
import java.util.List;
import java.util.Locale;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class StudentService {

    private final StudentRepository studentRepository;

    public StudentService(StudentRepository studentRepository) {
        this.studentRepository = studentRepository;
    }

    @Transactional
    public Student createStudent(Student request) {
        Student normalized = normalize(request);
        normalized.setId(null);

        if (studentRepository.existsByEmailIgnoreCase(normalized.getEmail())) {
            throw new DuplicateEmailException(normalized.getEmail());
        }

        return studentRepository.save(normalized);
    }

    public List<Student> getAllStudents() {
        return studentRepository.findAll(Sort.by(Sort.Direction.ASC, "id"));
    }

    public Student getStudentById(Long id) {
        validateId(id);
        return studentRepository.findById(id)
                .orElseThrow(() -> new StudentNotFoundException(id));
    }

    @Transactional
    public Student updateStudent(Long id, Student request) {
        validateId(id);
        Student existing = studentRepository.findById(id)
                .orElseThrow(() -> new StudentNotFoundException(id));

        Student normalized = normalize(request);
        if (studentRepository.existsByEmailIgnoreCaseAndIdNot(normalized.getEmail(), id)) {
            throw new DuplicateEmailException(normalized.getEmail());
        }

        existing.setFullName(normalized.getFullName());
        existing.setEmail(normalized.getEmail());
        existing.setCourse(normalized.getCourse());
        existing.setAge(normalized.getAge());

        return studentRepository.save(existing);
    }

    @Transactional
    public void deleteStudent(Long id) {
        validateId(id);
        Student existing = studentRepository.findById(id)
                .orElseThrow(() -> new StudentNotFoundException(id));
        studentRepository.delete(existing);
    }

    public List<Student> searchStudents(String query) {
        if (query == null || query.isBlank()) {
            return getAllStudents();
        }
        return studentRepository.searchStudents(query.trim());
    }

    private void validateId(Long id) {
        if (id == null || id <= 0) {
            throw new IllegalArgumentException("Student ID must be a positive number.");
        }
    }

    private Student normalize(Student input) {
        if (input == null) {
            throw new IllegalArgumentException("Student details are required.");
        }
        Student student = new Student();
        student.setFullName(input.getFullName() != null ? input.getFullName().trim() : null);
        student.setEmail(input.getEmail() != null ? input.getEmail().trim().toLowerCase(Locale.ROOT) : null);
        student.setCourse(input.getCourse() != null ? input.getCourse().trim() : null);
        student.setAge(input.getAge());
        return student;
    }
}
