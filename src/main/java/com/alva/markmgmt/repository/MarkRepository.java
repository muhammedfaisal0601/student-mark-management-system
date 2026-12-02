package com.alva.markmgmt.repository;

import com.alva.markmgmt.entity.StudentMark;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

/** Layer 3 - Spring Data JPA repository. */
@Repository
public interface MarkRepository extends JpaRepository<StudentMark, Integer> {

    // Derived query: WHERE marks >= :minMarks
    List<StudentMark> findByMarksGreaterThanEqual(Integer minMarks);

    // Derived query: WHERE LOWER(subject) = LOWER(:subject)
    List<StudentMark> findBySubjectIgnoreCase(String subject);

    // Top-N scorers: the Pageable (PageRequest.of(0, limit)) limits the number of rows.
    @Query("SELECT m FROM StudentMark m ORDER BY m.marks DESC, m.studentName ASC")
    List<StudentMark> findTopNByOrderByMarksDesc(Pageable pageable);
}
