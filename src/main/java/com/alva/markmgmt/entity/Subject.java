
package com.alva.markmgmt.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "Subjects")
public class Subject {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "SubjectID")
    private Integer subjectId;

    @Column(name = "Semester", nullable = false)
    private Integer semester;

    @Column(name = "SubjectName", nullable = false, length = 150)
    private String subjectName;

    public Integer getSubjectId() {
        return subjectId;
    }

    public Integer getSemester() {
        return semester;
    }

    public void setSemester(Integer semester) {
        this.semester = semester;
    }

    public String getSubjectName() {
        return subjectName;
    }

    public void setSubjectName(String subjectName) {
        this.subjectName = subjectName;
    }
}
