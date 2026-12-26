package com.training.student.repository;

import com.training.student.entity.Student;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

@Repository
public interface StudentRepository extends JpaRepository<Student, Long> {

    boolean existsByEmailIgnoreCase(String email);

    boolean existsByEmailIgnoreCaseAndIdNot(String email, Long id);

    @Query("""
        SELECT s FROM Student s
        WHERE LOWER(s.fullName) LIKE LOWER(CONCAT('%', :query, '%'))
           OR LOWER(s.email) LIKE LOWER(CONCAT('%', :query, '%'))
           OR LOWER(s.course) LIKE LOWER(CONCAT('%', :query, '%'))
        ORDER BY s.id ASC
        """)
    List<Student> searchStudents(@Param("query") String query);
}
