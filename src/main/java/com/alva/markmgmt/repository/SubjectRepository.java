
package com.alva.markmgmt.repository;

import com.alva.markmgmt.entity.Subject;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface SubjectRepository extends JpaRepository<Subject, Integer> {

    List<Subject> findBySemesterOrderBySubjectNameAsc(Integer semester);
}
