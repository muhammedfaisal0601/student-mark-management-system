package com.alva.markmgmt.dto;

import jakarta.validation.constraints.*;

import java.time.LocalDate;

/** Data Transfer Object exchanged as JSON between the frontend and the REST API. */
public class StudentMarkDTO {

    private Integer studentId;

    @NotBlank(message = "Student name is required")
    @Size(max = 100, message = "Student name must be at most 100 characters")
    private String studentName;

    @NotBlank(message = "Subject is required")
    @Size(max = 50, message = "Subject must be at most 50 characters")
    private String subject;
    @NotNull(message = "Semester is required")
    @Min(value = 1, message = "Semester must be between 1 and 8")
    @Max(value = 8, message = "Semester must be between 1 and 8")
    private Integer semester;
    @NotNull(message = "Marks are required")
    @Min(value = 0, message = "Marks must be at least 0")
    @Max(value = 100, message = "Marks must be at most 100")
    private Integer marks;

    @NotNull(message = "Exam date is required")
    private LocalDate examDate;

    public StudentMarkDTO() {
    }

    public StudentMarkDTO(Integer studentId, String studentName,
            String subject, Integer semester, Integer marks, LocalDate examDate) {
        this.studentId = studentId;
        this.studentName = studentName;
        this.subject = subject;
        this.semester = semester;
        this.marks = marks;
        this.examDate = examDate;
    
    }

    public Integer getStudentId() { return studentId; }
    public void setStudentId(Integer studentId) { this.studentId = studentId; }
    public String getStudentName() { return studentName; }
    public void setStudentName(String studentName) { this.studentName = studentName; }
    public String getSubject() { return subject; }
    public void setSubject(String subject) { this.subject = subject; }
    public Integer getMarks() { return marks; }
    public void setMarks(Integer marks) { this.marks = marks; }
    public LocalDate getExamDate() { return examDate; }
    public void setExamDate(LocalDate examDate) { this.examDate = examDate; }
    public Integer getSemester() {
        return semester;
    }

    public void setSemester(Integer semester) {
        this.semester = semester;
    }
}
