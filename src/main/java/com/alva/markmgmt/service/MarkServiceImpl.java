package com.alva.markmgmt.service;

import com.alva.markmgmt.dto.StudentMarkDTO;

import com.alva.markmgmt.entity.StudentMark;
import com.alva.markmgmt.exception.ResourceNotFoundException;
import com.alva.markmgmt.repository.MarkRepository;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import com.alva.markmgmt.entity.Subject;
/** Layer 2 - Business logic: validations, ranking (Pageable) and DTO mapping. */
@Service
@Transactional
public class MarkServiceImpl implements MarkService {

    private final MarkRepository repository;

    public MarkServiceImpl(MarkRepository repository) {
        this.repository = repository;
    }

    @Override
    public StudentMarkDTO addMark(StudentMarkDTO dto) {
        validate(dto);
        StudentMark entity = new StudentMark();
        copyToEntity(dto, entity);
        return toDto(repository.save(entity));
    }

    @Override
    @Transactional(readOnly = true)
    public List<StudentMarkDTO> getAllMarks() {
        return repository.findAll().stream().map(this::toDto).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public StudentMarkDTO getMarkById(Integer studentId) {
        return toDto(find(studentId));
    }

    @Override
    public StudentMarkDTO updateMark(Integer studentId, StudentMarkDTO dto) {
        validate(dto);
        StudentMark existing = find(studentId);
        copyToEntity(dto, existing);
        return toDto(repository.save(existing));
    }

    @Override
    public void deleteMark(Integer studentId) {
        repository.delete(find(studentId));
    }

    @Override
    @Transactional(readOnly = true)
    public List<StudentMarkDTO> getByThreshold(Integer minMarks) {
        if (minMarks == null || minMarks < 0 || minMarks > 100) {
            throw new IllegalArgumentException("minMarks must be between 0 and 100");
        }
        return repository.findByMarksGreaterThanEqual(minMarks).stream().map(this::toDto).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<StudentMarkDTO> getBySubject(String subject) {
        if (subject == null || subject.isBlank()) {
            throw new IllegalArgumentException("Subject must not be blank");
        }
        return repository.findBySubjectIgnoreCase(subject.trim()).stream().map(this::toDto).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<StudentMarkDTO> getTopScorers(Integer limit) {
        if (limit == null || limit < 1) {
            throw new IllegalArgumentException("limit must be at least 1");
        }
        return repository.findTopNByOrderByMarksDesc(PageRequest.of(0, limit))
                .stream().map(this::toDto).toList();
    }

    // ---------- helpers ----------

    private StudentMark find(Integer id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Student record not found with id " + id));
    }

    private void validate(StudentMarkDTO dto) {
        if (dto.getStudentName() == null || dto.getStudentName().isBlank()) {
            throw new IllegalArgumentException("Student name must not be blank");
        }
        if (dto.getSubject() == null || dto.getSubject().isBlank()) {
            throw new IllegalArgumentException("Subject must not be blank");
        }
        if (dto.getMarks() == null || dto.getMarks() < 0 || dto.getMarks() > 100) {
            throw new IllegalArgumentException("Marks must be between 0 and 100");
        }
        if (dto.getExamDate() == null) {
            throw new IllegalArgumentException("Exam date is required");
        }
        if (dto.getSemester() == null ||
                dto.getSemester() < 1 || dto.getSemester() > 8) {
            throw new IllegalArgumentException("Semester must be between 1 and 8");
        }
    }

    private void copyToEntity(StudentMarkDTO dto, StudentMark entity) {
        entity.setStudentName(dto.getStudentName().trim());
        entity.setSubject(dto.getSubject().trim());
        entity.setSemester(dto.getSemester());
        entity.setMarks(dto.getMarks());
        entity.setExamDate(dto.getExamDate());
    }

    private StudentMarkDTO toDto(StudentMark e) {
        return new StudentMarkDTO(
                e.getStudentId(),
                e.getStudentName(),
                e.getSubject(),
                e.getSemester(),
                e.getMarks(),
                e.getExamDate()
        );
    }
}
