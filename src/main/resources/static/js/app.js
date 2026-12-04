
/* =====================================================
   STUDENT MARK MANAGEMENT
   Vanilla JavaScript + Spring Boot REST API
===================================================== */

const API = '/api/v1/marks';
const SUBJECT_API = '/api/v1/subjects';

let currentRecords = [];
let allRecords = [];
let pendingDeleteId = null;

// Bootstrap modals
const $ = (id) => document.getElementById(id);

const markModal = new bootstrap.Modal($('markModal'));
const deleteModal = new bootstrap.Modal($('deleteModal'));


/* =====================================================
   HELPER FUNCTIONS
===================================================== */

function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (c) => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    }[c]));
}

function showAlert(message, type = 'success') {
    const area = $('alertArea');

    area.innerHTML = `
        <div class="alert alert-${type} alert-dismissible fade show" role="alert">
            ${escapeHtml(message)}
            <button type="button"
                    class="btn-close"
                    data-bs-dismiss="alert"
                    aria-label="Close"></button>
        </div>
    `;

    if (type === 'success') {
        setTimeout(() => {
            area.innerHTML = '';
        }, 4000);
    }
}


/* =====================================================
   API REQUEST FUNCTION
===================================================== */

async function request(url, options = {}) {

    let response;

    try {
        response = await fetch(url, {
            headers: {
                'Content-Type': 'application/json'
            },
            ...options
        });

    } catch (networkError) {
        throw new Error(
            'Cannot reach the server. Check that the application is running.'
        );
    }

    if (response.status === 204) {
        return null;
    }

    let body = null;

    const responseText = await response.text();

    if (responseText) {
        try {
            body = JSON.parse(responseText);
        } catch (error) {
            body = null;
        }
    }

    if (!response.ok) {
        throw new Error(
            (body && body.message) ||
            `Request failed (HTTP ${response.status})`
        );
    }

    return body;
}


/* =====================================================
   LOAD SUBJECTS BASED ON SEMESTER
===================================================== */

async function loadSubjects(semester, selectedSubject = '') {

    const subjectSelect = $('subject');

    subjectSelect.innerHTML = '';

    if (!semester) {

        subjectSelect.innerHTML =
            '<option value="">Select semester first</option>';

        subjectSelect.disabled = true;

        return;
    }

    subjectSelect.disabled = true;

    subjectSelect.innerHTML =
        '<option value="">Loading subjects...</option>';

    try {

        const subjects = await request(
            `${SUBJECT_API}?semester=${encodeURIComponent(semester)}`
        );

        subjectSelect.innerHTML =
            '<option value="">Select subject</option>';

        if (!Array.isArray(subjects) || subjects.length === 0) {

            subjectSelect.innerHTML =
                '<option value="">No subjects available</option>';

            return;
        }

        subjects.forEach(subject => {

            const option = document.createElement('option');

            option.value = subject.subjectName;
            option.textContent = subject.subjectName;

            subjectSelect.appendChild(option);

        });

        subjectSelect.disabled = false;

        if (selectedSubject) {

            subjectSelect.value = selectedSubject;

            if (subjectSelect.value !== selectedSubject) {
                subjectSelect.value = '';
            }
        }

    } catch (error) {

        subjectSelect.innerHTML =
            '<option value="">Unable to load subjects</option>';

        subjectSelect.disabled = true;

        showAlert(error.message, 'danger');

    }
}


// When semester changes, load its subjects
$('semester').addEventListener('change', () => {

    loadSubjects($('semester').value);

});


/* =====================================================
   RESULT AND DATE HELPERS
===================================================== */

function resultBadge(marks) {

    if (marks >= 75) {
        return `
            <span class="badge badge-result badge-distinction">
                Distinction
            </span>
        `;
    }

    if (marks >= 40) {
        return `
            <span class="badge badge-result badge-pass">
                Pass
            </span>
        `;
    }

    return `
        <span class="badge badge-result badge-fail">
            Fail
        </span>
    `;
}

function formatDate(iso) {

    if (!iso) {
        return '';
    }

    const [year, month, day] = iso.split('-');

    return `${day}-${month}-${year}`;
}

function initials(name) {

    const parts = name.trim().split(/\s+/);

    return (
        (parts[0] || '')[0] +
        (parts.length > 1 ? parts[parts.length - 1][0] : '')
    ).toUpperCase();
}

function barClass(marks) {

    if (marks >= 75) {
        return 'bar-dist';
    }

    if (marks >= 40) {
        return 'bar-pass';
    }

    return 'bar-fail';
}


/* =====================================================
   RENDER STUDENT RECORDS
   DISPLAY SEQUENTIAL NUMBERS IN TABLE
===================================================== */

function render(recordsToDisplay, title) {

    currentRecords = recordsToDisplay || [];

    $('viewTitle').textContent = title;

    const searchText = (
        $('searchBox').value || ''
    ).trim().toLowerCase();

    const records = currentRecords.filter((record) => {

        const name = (record.studentName || '').toLowerCase();
        const subject = (record.subject || '').toLowerCase();

        return (
            name.includes(searchText) ||
            subject.includes(searchText)
        );
    });

    const body = $('marksBody');

    // index + 1 displays sequential IDs starting from 1
    body.innerHTML = records.map((record, index) => `

        <tr>

            <td class="text-muted">
                #${index + 1}
            </td>

            <td>
                <div class="d-flex align-items-center gap-2">

                    <span class="avatar">
                        ${escapeHtml(initials(record.studentName || ''))}
                    </span>

                    <span class="fw-semibold">
                        ${escapeHtml(record.studentName)}
                    </span>

                </div>
            </td>

            <td>
                <span class="subject-chip">
                    ${escapeHtml(record.subject)}
                </span>
            </td>

            <td>
                <div class="marks-wrap">

                    <span class="marks-cell">
                        ${escapeHtml(record.marks)}
                    </span>

                    <div class="marks-track">
                        <div class="marks-bar ${barClass(record.marks)}"
                             style="width:${Math.max(0, Math.min(100, Number(record.marks) || 0))}%">
                        </div>
                    </div>

                </div>
            </td>

            <td>
                ${resultBadge(Number(record.marks))}
            </td>

            <td>
                ${escapeHtml(formatDate(record.examDate))}
            </td>

            <td class="text-end text-nowrap">

                <button class="btn btn-sm btn-outline-primary me-1"
                        data-action="edit"
                        data-id="${escapeHtml(record.studentId)}"
                        aria-label="Edit ${escapeHtml(record.studentName)}">

                    <i class="bi bi-pencil-square"></i>

                </button>

                <button class="btn btn-sm btn-outline-danger"
                        data-action="delete"
                        data-id="${escapeHtml(record.studentId)}"
                        aria-label="Delete ${escapeHtml(record.studentName)}">

                    <i class="bi bi-trash"></i>

                </button>

            </td>

        </tr>

    `).join('');

    $('emptyState').classList.toggle(
        'd-none',
        records.length > 0
    );

    updateStatistics(records);
}


/* =====================================================
   DASHBOARD STATISTICS
===================================================== */

function updateStatistics(records) {

    const count = records.length;

    $('statCount').textContent = count;

    if (count === 0) {

        $('statAvg').textContent = '-';
        $('statMax').textContent = '-';
        $('statPass').textContent = '-';

        return;
    }

    const total = records.reduce(
        (sum, record) => sum + Number(record.marks),
        0
    );

    const passed = records.filter(
        record => Number(record.marks) >= 40
    ).length;

    const highest = Math.max(
        ...records.map(record => Number(record.marks))
    );

    $('statAvg').textContent = (total / count).toFixed(1);

    $('statMax').textContent = highest;

    $('statPass').textContent = `${passed} of ${count}`;
}


/* =====================================================
   SUBJECT SUGGESTIONS
===================================================== */

function refreshSubjectSuggestions() {

    const subjects = [
        ...new Set(allRecords.map(record => record.subject))
    ].sort((a, b) => a.localeCompare(b));

    $('subjectList').innerHTML = subjects.map(subject => `
        <option value="${escapeHtml(subject)}"></option>
    `).join('');
}


/* =====================================================
   LOAD ALL RECORDS
===================================================== */

async function loadAll() {

    try {

        allRecords = await request(API);

        if (!Array.isArray(allRecords)) {
            allRecords = [];
        }

        refreshSubjectSuggestions();

        render(allRecords, 'All records');

    } catch (error) {

        allRecords = [];

        refreshSubjectSuggestions();

        render([], 'All records');

        showAlert(error.message, 'danger');
    }
}


/* =====================================================
   REPORT FUNCTION
===================================================== */

async function runReport(path, params, title) {

    try {

        const query = new URLSearchParams(params).toString();

        const records = await request(
            `${API}/reports/${path}?${query}`
        );

        if (!Array.isArray(records)) {
            throw new Error('Invalid report response from server.');
        }

        render(records, title);

        openPage('records');

    } catch (error) {

        showAlert(error.message, 'danger');
    }
}


/* =====================================================
   REPORT BUTTONS
===================================================== */

$('btnThreshold').addEventListener('click', () => {

    const value = $('minMarks').value.trim();

    if (
        value === '' ||
        Number(value) < 0 ||
        Number(value) > 100
    ) {
        showAlert(
            'Enter minimum marks between 0 and 100.',
            'warning'
        );
        return;
    }

    runReport(
        'threshold',
        { minMarks: value },
        `Students with ${value} marks or more`
    );
});


$('btnSubject').addEventListener('click', () => {

    const value = $('subjectFilter').value.trim();

    if (!value) {
        showAlert(
            'Enter a subject to filter by.',
            'warning'
        );
        return;
    }

    runReport(
        'subject',
        { subject: value },
        `Subject: ${value}`
    );
});


$('btnTop').addEventListener('click', () => {

    const value = $('topLimit').value.trim();

    if (value === '' || !Number.isInteger(Number(value)) || Number(value) < 1) {
        showAlert(
            'Enter how many top scorers to show (1 or more).',
            'warning'
        );
        return;
    }

    runReport(
        'top',
        { limit: value },
        `Top ${value} scorer${Number(value) === 1 ? '' : 's'}`
    );
});


$('btnAll').addEventListener('click', async () => {

    $('minMarks').value = '';
    $('subjectFilter').value = '';
    $('topLimit').value = '';
    $('searchBox').value = '';

    await loadAll();

});


/* =====================================================
   ADD / EDIT STUDENT FORM
===================================================== */

function openForm(record) {

    const form = $('markForm');

    form.classList.remove('was-validated');

    $('formError').classList.add('d-none');

    form.reset();

    if (record) {

        $('markModalTitle').textContent = 'Edit marks';

        $('studentId').value = record.studentId;
        $('studentName').value = record.studentName;
        $('semester').value = record.semester;

        loadSubjects(record.semester, record.subject);

        $('marks').value = record.marks;
        $('examDate').value = record.examDate;

    } else {

        $('markModalTitle').textContent = 'Add marks';

        $('studentId').value = '';

        $('subject').innerHTML =
            '<option value="">Select semester first</option>';

        $('subject').disabled = true;

    }

    markModal.show();
}


// Add button
$('btnAdd').addEventListener('click', () => {

    openForm(null);

});


// Save form
$('markForm').addEventListener('submit', async (event) => {

    event.preventDefault();

    const form = event.target;

    $('formError').classList.add('d-none');

    const marksValue = $('marks').value;

    const marksOk =
        /^\d+$/.test(marksValue) &&
        Number(marksValue) >= 0 &&
        Number(marksValue) <= 100;

    $('marks').setCustomValidity(
        marksOk ? '' : 'invalid'
    );

    if (
        !form.checkValidity() ||
        $('studentName').value.trim() === '' ||
        !$('semester').value ||
        !$('subject').value
    ) {

        form.classList.add('was-validated');

        return;
    }

    const payload = {

        studentName: $('studentName').value.trim(),

        semester: Number($('semester').value),

        subject: $('subject').value,

        marks: Number(marksValue),

        examDate: $('examDate').value

    };

    const id = $('studentId').value;

    $('btnSave').disabled = true;

    try {

        if (id) {

            await request(
                `${API}/${id}`,
                {
                    method: 'PUT',
                    body: JSON.stringify(payload)
                }
            );

        } else {

            await request(
                API,
                {
                    method: 'POST',
                    body: JSON.stringify(payload)
                }
            );

        }

        markModal.hide();

        showAlert(
            id ? 'Marks updated.' : 'Marks saved.'
        );

        await loadAll();

    } catch (error) {

        $('formError').textContent = error.message;

        $('formError').classList.remove('d-none');

    } finally {

        $('btnSave').disabled = false;

    }

});


// Clear marks validation when user types
$('marks').addEventListener('input', () => {

    $('marks').setCustomValidity('');

});


/* =====================================================
   EDIT / DELETE TABLE ACTIONS
===================================================== */

$('marksBody').addEventListener('click', async (event) => {

    const button = event.target.closest('button[data-action]');

    if (!button) {
        return;
    }

    const id = button.dataset.id;

    // EDIT
    if (button.dataset.action === 'edit') {

        try {

            const record = await request(`${API}/${id}`);

            await openForm(record);

        } catch (error) {

            showAlert(error.message, 'danger');

        }

    }

    // DELETE
    else if (button.dataset.action === 'delete') {

        const record = allRecords.find(
            r => String(r.studentId) === String(id)
        );

        pendingDeleteId = id;

        $('deleteMessage').textContent = record

            ? `${record.studentName}'s ${record.subject} marks (${record.marks}) will be removed permanently.`

            : 'This record will be removed permanently.';

        deleteModal.show();

    }

});


/* =====================================================
   CONFIRM DELETE
===================================================== */

$('btnConfirmDelete').addEventListener('click', async () => {

    if (pendingDeleteId === null) {
        return;
    }

    try {

        await request(
            `${API}/${pendingDeleteId}`,
            {
                method: 'DELETE'
            }
        );

        deleteModal.hide();

        showAlert('Record deleted.');

        await loadAll();

    } catch (error) {

        deleteModal.hide();

        showAlert(error.message, 'danger');

    } finally {

        pendingDeleteId = null;

    }

});


/* =====================================================
   SEARCH RECORDS
===================================================== */

$('searchBox').addEventListener('input', () => {

    render(
        currentRecords,
        $('viewTitle').textContent
    );

});


/* =====================================================
   PAGE NAVIGATION
===================================================== */

function openPage(pageName) {

    document.querySelectorAll('.page-view').forEach(section => {

        section.classList.add('d-none');

    });

    const selectedPage = document.getElementById(pageName);

    if (!selectedPage) {

        console.error('Page not found:', pageName);

        return;
    }

    selectedPage.classList.remove('d-none');

    document.querySelectorAll('.side-link[data-page]').forEach(link => {

        link.classList.toggle(
            'active',
            link.dataset.page === pageName
        );

    });

    const headings = {

        dashboard: 'Student Marks Dashboard',

        reports: 'Reports & Filters',

        records: 'Student Records'

    };

    const pageTitle = document.querySelector('.page-title');

    if (pageTitle) {

        pageTitle.textContent = headings[pageName];

    }

    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });

}


// Sidebar navigation click events
document.querySelectorAll('.side-link[data-page]').forEach(link => {

    link.addEventListener('click', function(event) {

        event.preventDefault();

        openPage(this.dataset.page);

    });

});


/* =====================================================
   APPLICATION START
===================================================== */

openPage('dashboard');

loadAll();
