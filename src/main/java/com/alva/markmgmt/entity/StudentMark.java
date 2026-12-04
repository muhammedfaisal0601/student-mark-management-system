package com.alva.markmgmt.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;

import java.time.LocalDate;

/** Layer 3 - Persistence entity mapped to the StudentMarks table. */
@Entity
@Table(name = "StudentMarks")
public class StudentMark {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "StudentID")
    private Integer studentId;

    @NotBlank(message = "Student name is required")
    @Size(max = 100, message = "Student name must be at most 100 characters")
    @Column(name = "StudentName", nullable = false, length = 100)
    private String studentName;

    @NotBlank(message = "Subject is required")
    @Size(max = 50, message = "Subject must be at most 50 characters")
    @Column(name = "Subject", nullable = false, length = 50)
    private String subject;
    @Column(name = "Semester")
    private Integer semester;
    @NotNull(message = "Marks are required")
    @Min(value = 0, message = "Marks must be at least 0")
    @Max(value = 100, message = "Marks must be at most 100")
    @Column(name = "Marks", nullable = false)
    private Integer marks;

    @NotNull(message = "Exam date is required")
    @Column(name = "ExamDate", nullable = false)
    private LocalDate examDate;

    public StudentMark() {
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
