/* Student Mark Management - Vanilla JS frontend talking to /api/v1/marks */
const API = '/api/v1/marks';

let allRecords = [];       // cache used for the subject suggestions
let pendingDeleteId = null;

const $ = (id) => document.getElementById(id);
const markModal = new bootstrap.Modal($('markModal'));
const deleteModal = new bootstrap.Modal($('deleteModal'));

/* ---------- helpers ---------- */

function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (c) =>
        ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function showAlert(message, type = 'success') {
    const area = $('alertArea');
    area.innerHTML = `
        <div class="alert alert-${type} alert-dismissible fade show" role="alert">
            ${escapeHtml(message)}
            <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
        </div>`;
    if (type === 'success') {
        setTimeout(() => { area.innerHTML = ''; }, 4000);
    }
}

/** Calls the API; returns parsed JSON (or null for 204). Throws Error with the server's message. */
async function request(url, options = {}) {
    let response;
    try {
        response = await fetch(url, {
            headers: { 'Content-Type': 'application/json' },
            ...options
        });
    } catch (networkError) {
        throw new Error('Cannot reach the server. Check that the application is running.');
    }

    if (response.status === 204) return null;

    let body = null;
    const text = await response.text();
    if (text) {
        try { body = JSON.parse(text); } catch (e) { body = null; }
    }

    if (!response.ok) {
        throw new Error((body && body.message) || `Request failed (HTTP ${response.status})`);
    }
    return body;
}

function resultBadge(marks) {
    if (marks >= 75) return '<span class="badge badge-result badge-distinction">Distinction</span>';
    if (marks >= 40) return '<span class="badge badge-result badge-pass">Pass</span>';
    return '<span class="badge badge-result badge-fail">Fail</span>';
}

function formatDate(iso) {
    if (!iso) return '';
    const [y, m, d] = iso.split('-');
    return `${d}-${m}-${y}`;
}

/* ---------- rendering ---------- */

function render(records, title) {
    $('viewTitle').textContent = title;
    const body = $('marksBody');

    body.innerHTML = records.map((r) => `
        <tr>
            <td>${r.studentId}</td>
            <td>${escapeHtml(r.studentName)}</td>
            <td>${escapeHtml(r.subject)}</td>
            <td class="text-end marks-cell">${r.marks}</td>
            <td>${resultBadge(r.marks)}</td>
            <td>${formatDate(r.examDate)}</td>
            <td class="text-end text-nowrap">
                <button class="btn btn-sm btn-outline-primary me-1" data-action="edit" data-id="${r.studentId}" aria-label="Edit ${escapeHtml(r.studentName)}">
                    <i class="bi bi-pencil-square"></i>
                </button>
                <button class="btn btn-sm btn-outline-danger" data-action="delete" data-id="${r.studentId}" aria-label="Delete ${escapeHtml(r.studentName)}">
                    <i class="bi bi-trash"></i>
                </button>
            </td>
        </tr>`).join('');

    $('emptyState').classList.toggle('d-none', records.length > 0);

    // summary of what is currently displayed
    const count = records.length;
    $('statCount').textContent = count;
    if (count === 0) {
        $('statAvg').textContent = '-';
        $('statMax').textContent = '-';
        $('statPass').textContent = '-';
    } else {
        const total = records.reduce((sum, r) => sum + r.marks, 0);
        const passed = records.filter((r) => r.marks >= 40).length;
        $('statAvg').textContent = (total / count).toFixed(1);
        $('statMax').textContent = Math.max(...records.map((r) => r.marks));
        $('statPass').textContent = `${passed} of ${count}`;
    }
}

function refreshSubjectSuggestions() {
    const subjects = [...new Set(allRecords.map((r) => r.subject))].sort((a, b) => a.localeCompare(b));
    $('subjectList').innerHTML = subjects.map((s) => `<option value="${escapeHtml(s)}"></option>`).join('');
}

/* ---------- data loading ---------- */

async function loadAll() {
    try {
        allRecords = await request(API);
        refreshSubjectSuggestions();
        render(allRecords, 'All records');
    } catch (e) {
        render([], 'All records');
        showAlert(e.message, 'danger');
    }
}

async function runReport(path, params, title) {
    try {
        const query = new URLSearchParams(params).toString();
        const records = await request(`${API}/reports/${path}?${query}`);
        render(records, title);
    } catch (e) {
        showAlert(e.message, 'danger');
    }
}

/* ---------- report buttons ---------- */

$('btnThreshold').addEventListener('click', () => {
    const v = $('minMarks').value.trim();
    if (v === '' || Number(v) < 0 || Number(v) > 100) {
        return showAlert('Enter minimum marks between 0 and 100.', 'warning');
    }
    runReport('threshold', { minMarks: v }, `Students with ${v} marks or more`);
});

$('btnSubject').addEventListener('click', () => {
    const v = $('subjectFilter').value.trim();
    if (!v) return showAlert('Enter a subject to filter by.', 'warning');
    runReport('subject', { subject: v }, `Subject: ${v}`);
});

$('btnTop').addEventListener('click', () => {
    const v = $('topLimit').value.trim();
    if (v === '' || Number(v) < 1) return showAlert('Enter how many top scorers to show (1 or more).', 'warning');
    runReport('top', { limit: v }, `Top ${v} scorer${Number(v) === 1 ? '' : 's'}`);
});

$('btnAll').addEventListener('click', () => {
    ['minMarks', 'subjectFilter', 'topLimit'].forEach((id) => { $(id).value = ''; });
    loadAll();
});

/* ---------- add / edit ---------- */

function openForm(record) {
    const form = $('markForm');
    form.classList.remove('was-validated');
    $('formError').classList.add('d-none');
    form.reset();

    if (record) {
        $('markModalTitle').textContent = 'Edit marks';
        $('studentId').value = record.studentId;
        $('studentName').value = record.studentName;
        $('subject').value = record.subject;
        $('marks').value = record.marks;
        $('examDate').value = record.examDate;
    } else {
        $('markModalTitle').textContent = 'Add marks';
        $('studentId').value = '';
    }
    markModal.show();
}

$('btnAdd').addEventListener('click', () => openForm(null));

$('markForm').addEventListener('submit', async (event) => {
    event.preventDefault();
    const form = event.target;
    $('formError').classList.add('d-none');

    const marksValue = $('marks').value;
    const marksOk = /^\d+$/.test(marksValue) && Number(marksValue) >= 0 && Number(marksValue) <= 100;
    $('marks').setCustomValidity(marksOk ? '' : 'invalid');

    if (!form.checkValidity() || $('studentName').value.trim() === '' || $('subject').value.trim() === '') {
        form.classList.add('was-validated');
        return;
    }

    const payload = {
        studentName: $('studentName').value.trim(),
        subject: $('subject').value.trim(),
        marks: Number(marksValue),
        examDate: $('examDate').value
    };
    const id = $('studentId').value;

    $('btnSave').disabled = true;
    try {
        if (id) {
            await request(`${API}/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
        } else {
            await request(API, { method: 'POST', body: JSON.stringify(payload) });
        }
        markModal.hide();
        showAlert(id ? 'Marks updated.' : 'Marks saved.');
        await loadAll();
    } catch (e) {
        $('formError').textContent = e.message;
        $('formError').classList.remove('d-none');
    } finally {
        $('btnSave').disabled = false;
    }
});

$('marks').addEventListener('input', () => $('marks').setCustomValidity(''));

/* ---------- table actions (edit / delete) ---------- */

$('marksBody').addEventListener('click', async (event) => {
    const button = event.target.closest('button[data-action]');
    if (!button) return;
    const id = button.dataset.id;

    if (button.dataset.action === 'edit') {
        try {
            openForm(await request(`${API}/${id}`));
        } catch (e) {
            showAlert(e.message, 'danger');
        }
    } else if (button.dataset.action === 'delete') {
        const record = allRecords.find((r) => String(r.studentId) === String(id));
        pendingDeleteId = id;
        $('deleteMessage').textContent = record
            ? `${record.studentName}'s ${record.subject} marks (${record.marks}) will be removed permanently.`
            : 'This record will be removed permanently.';
        deleteModal.show();
    }
});

$('btnConfirmDelete').addEventListener('click', async () => {
    if (pendingDeleteId === null) return;
    try {
        await request(`${API}/${pendingDeleteId}`, { method: 'DELETE' });  // 204 No Content
        deleteModal.hide();
        showAlert('Record deleted.');
        await loadAll();
    } catch (e) {
        deleteModal.hide();
        showAlert(e.message, 'danger');
    } finally {
        pendingDeleteId = null;
    }
});

/* ---------- start ---------- */
loadAll();
