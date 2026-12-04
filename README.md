# Student Mark Management System (Spring Boot REST API)

Mini Project - V Sem CSE 'C'
Student: MUHAMMED FAISAL | USN: 4AL24CS128

Stack: Spring Boot 3.3 (Java 17), Spring Data JPA, MySQL, HTML5 + Bootstrap 5 + Vanilla JavaScript (fetch).

## Architecture (4 layers)
Controller (`MarkController`) -> Service (`MarkService` / `MarkServiceImpl`) -> Repository (`MarkRepository`) -> MySQL table `StudentMarks`

## How to run
1. Install Java 17+ and MySQL. Start MySQL.
2. Open `src/main/resources/application.properties` and set your MySQL username/password
   (defaults: root / root). The database `markdb` is created automatically.
3. In Spring Tools: File > Import > Maven > Existing Maven Projects > choose this folder.
4. Right-click the project > Run As > Spring Boot App.
5. Open https://student-mark-management-system.onrender.com/

No MySQL? Run with the in-memory profile: Run Configurations > Arguments > VM arguments:
`-Dspring.profiles.active=h2`

## Database table
| Column | Type |
|---|---|
| StudentID | INT, PK, AUTO_INCREMENT |
| StudentName | VARCHAR(100), NOT NULL |
| Subject | VARCHAR(50), NOT NULL |
| Marks | INT, NOT NULL (0-100) |
| ExamDate | DATE, NOT NULL |

SQL script with sample data: `docs/database.sql`

## REST endpoints
| Operation | Method | Path | Status |
|---|---|---|---|
| MarkAdd | POST | /api/v1/marks | 201 |
| MarkDisplay | GET | /api/v1/marks | 200 |
| MarkGetById | GET | /api/v1/marks/{studentId} | 200 (404 if missing) |
| MarkUpdate | PUT | /api/v1/marks/{studentId} | 200 |
| MarkDelete | DELETE | /api/v1/marks/{studentId} | 204 |
| Rep: Threshold | GET | /api/v1/marks/reports/threshold?minMarks= | 200 |
| Rep: Subject | GET | /api/v1/marks/reports/subject?subject= | 200 |
| Rep: TopScorers | GET | /api/v1/marks/reports/top?limit= | 200 |

Invalid input returns 400 with a JSON body: `{ "timestamp", "status", "error", "message", "details" }`.

Sample POST body:
```json
{ "studentName": "Asha Rao", "subject": "Java", "marks": 92, "examDate": "2026-11-02" }
```

## Validations
- Marks between 0 and 100, subject and name not blank (Bean Validation on DTO/entity + service checks)
- Top-N uses `Pageable` (`PageRequest.of(0, limit)`)

## Viva notes
- `@RestController`, `@Service`, `@Repository`, `@Entity` roles; DTO vs Entity
- `JpaRepository` derived queries: `findByMarksGreaterThanEqual`, `findBySubjectIgnoreCase`
- `Pageable` for top-N; `ResponseEntity` status codes (201/200/204/400/404)
- `@RestControllerAdvice` for global error handling
- Frontend: `fetch()`, `URLSearchParams`, handling 204 (no `response.json()`)

---

## 📸 Project Screenshots

### 1. Dashboard
![Dashboard](dashboard.png)

### 2. Add Marks
![Add Marks](add-marks.png)

### 3. Reports
![Reports](reports.png)

### 4. Records
![Records](records.png)
