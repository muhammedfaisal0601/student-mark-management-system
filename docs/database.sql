-- Optional: the app creates this table automatically (ddl-auto=update).
CREATE DATABASE IF NOT EXISTS markdb;
USE markdb;

CREATE TABLE IF NOT EXISTS StudentMarks (
    StudentID   INT AUTO_INCREMENT PRIMARY KEY,
    StudentName VARCHAR(100) NOT NULL,
    Subject     VARCHAR(50)  NOT NULL,
    Marks       INT          NOT NULL,
    ExamDate    DATE         NOT NULL
);

-- Sample data
INSERT INTO StudentMarks (StudentName, Subject, Marks, ExamDate) VALUES
('Asha Rao',     'Java',     92, '2026-11-02'),
('Rahul Kumar',  'Java',     67, '2026-11-02'),
('Meena Shetty', 'DBMS',     81, '2026-11-04'),
('Kiran Gowda',  'DBMS',     38, '2026-11-04'),
('Sneha Nayak',  'Networks', 74, '2026-11-06');
