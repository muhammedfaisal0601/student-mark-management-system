
package com.alva.markmgmt.controller;

import com.alva.markmgmt.entity.Subject;
import com.alva.markmgmt.repository.SubjectRepository;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/subjects")
public class SubjectController {

    private final SubjectRepository repository;

    public SubjectController(SubjectRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    public List<Subject> getSubjectsBySemester(
            @RequestParam Integer semester) {

        return repository.findBySemesterOrderBySubjectNameAsc(semester);
    }
}
