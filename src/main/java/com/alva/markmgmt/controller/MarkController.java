package com.alva.markmgmt.controller;

import com.alva.markmgmt.dto.StudentMarkDTO;
import com.alva.markmgmt.service.MarkService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/** Layer 1 - REST controller for /api/v1/marks. */
@RestController
@RequestMapping("/api/v1/marks")
public class MarkController {

    private final MarkService service;

    public MarkController(MarkService service) {
        this.service = service;
    }

    // ---------- CRUD ----------

    @PostMapping
    public ResponseEntity<StudentMarkDTO> add(@Valid @RequestBody StudentMarkDTO dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.addMark(dto));
    }

    @GetMapping
    public ResponseEntity<List<StudentMarkDTO>> display() {
        return ResponseEntity.ok(service.getAllMarks());
    }

    @GetMapping("/{studentId}")
    public ResponseEntity<StudentMarkDTO> getById(@PathVariable Integer studentId) {
        return ResponseEntity.ok(service.getMarkById(studentId));
    }

    @PutMapping("/{studentId}")
    public ResponseEntity<StudentMarkDTO> update(@PathVariable Integer studentId,
                                                 @Valid @RequestBody StudentMarkDTO dto) {
        return ResponseEntity.ok(service.updateMark(studentId, dto));
    }

    @DeleteMapping("/{studentId}")
    public ResponseEntity<Void> delete(@PathVariable Integer studentId) {
        service.deleteMark(studentId);
        return ResponseEntity.noContent().build();
    }

    // ---------- Reports ----------

    @GetMapping("/reports/threshold")
    public ResponseEntity<List<StudentMarkDTO>> threshold(@RequestParam Integer minMarks) {
        return ResponseEntity.ok(service.getByThreshold(minMarks));
    }

    @GetMapping("/reports/subject")
    public ResponseEntity<List<StudentMarkDTO>> subject(@RequestParam String subject) {
        return ResponseEntity.ok(service.getBySubject(subject));
    }

    @GetMapping("/reports/top")
    public ResponseEntity<List<StudentMarkDTO>> top(@RequestParam Integer limit) {
        return ResponseEntity.ok(service.getTopScorers(limit));
    }
}
