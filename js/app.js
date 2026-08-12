const STORAGE_KEY = 'ems_employees';

const state = {
  employees: [],
  editingId: null,
  deletingId: null,
  currentView: 'dashboard',
};

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

function loadEmployees() {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    state.employees = data ? JSON.parse(data) : getSampleData();
    if (!data) saveEmployees();
  } catch {
    state.employees = getSampleData();
    saveEmployees();
  }
}

function saveEmployees() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state.employees));
}

function getSampleData() {
  return [
    {
      id: crypto.randomUUID(),
      employeeNumber: 'EMP-2026-001',
      fullName: 'Sarah Mitchell',
      email: 'sarah.m@company.com',
      phone: '+1 555-0101',
      department: 'Engineering',
      jobTitle: 'Senior Software Engineer',
      salary: 95000,
      hireDate: '2024-03-15',
      status: 'Active',
    },
    {
      id: crypto.randomUUID(),
      employeeNumber: 'EMP-2026-002',
      fullName: 'James Rodriguez',
      email: 'james.r@company.com',
      phone: '+1 555-0102',
      department: 'Human Resources',
      jobTitle: 'HR Manager',
      salary: 72000,
      hireDate: '2023-06-01',
      status: 'Active',
    },
    {
      id: crypto.randomUUID(),
      employeeNumber: 'EMP-2025-018',
      fullName: 'Emily Chen',
      email: 'emily.c@company.com',
      phone: '',
      department: 'Marketing',
      jobTitle: 'Marketing Specialist',
      salary: 58000,
      hireDate: '2025-01-10',
      status: 'On Leave',
    },
  ];
}

function showToast(message, type = 'success') {
  const toast = $('#toast');
  toast.textContent = message;
  toast.className = `toast ${type}`;
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => toast.classList.add('hidden'), 3000);
}

function switchView(view) {
  state.currentView = view;
  $$('.nav-item').forEach((btn) => btn.classList.toggle('active', btn.dataset.view === view));
  $$('.view').forEach((el) => el.classList.toggle('active', el.id === `${view}-view`));

  const titles = {
    dashboard: ['Dashboard', 'Overview of your workforce'],
    employees: ['Employees', 'Manage and search employee records'],
  };
  const [title, subtitle] = titles[view];
  $('#page-title').textContent = title;
  $('#page-subtitle').textContent = subtitle;

  if (view === 'dashboard') renderDashboard();
  if (view === 'employees') renderEmployeesTable();
}

function getFilteredEmployees() {
  const query = $('#search-input').value.trim().toLowerCase();
  const department = $('#filter-department').value;
  const status = $('#filter-status').value;

  return state.employees.filter((e) => {
    const matchesQuery =
      !query ||
      e.fullName.toLowerCase().includes(query) ||
      e.employeeNumber.toLowerCase().includes(query) ||
      e.email.toLowerCase().includes(query) ||
      e.jobTitle.toLowerCase().includes(query);
    const matchesDepartment = !department || e.department === department;
    const matchesStatus = !status || e.status === status;
    return matchesQuery && matchesDepartment && matchesStatus;
  });
}

function formatCurrency(amount) {
  if (amount == null || amount === '') return '—';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(amount);
}

function renderDashboard() {
  const total = state.employees.length;
  const active = state.employees.filter((e) => e.status === 'Active').length;
  const departments = new Set(state.employees.map((e) => e.department)).size;
  const salaries = state.employees
    .filter((e) => e.salary != null && e.salary !== '')
    .map((e) => Number(e.salary));
  const avgSalary = salaries.length
    ? formatCurrency(Math.round(salaries.reduce((a, b) => a + b, 0) / salaries.length))
    : '—';

  $('#stat-total').textContent = total;
  $('#stat-active').textContent = active;
  $('#stat-departments').textContent = departments;
  $('#stat-salary').textContent = avgSalary;

  const deptCounts = {};
  state.employees.forEach((e) => {
    deptCounts[e.department] = (deptCounts[e.department] || 0) + 1;
  });
  const maxCount = Math.max(...Object.values(deptCounts), 1);
  const chartEl = $('#department-chart');

  if (Object.keys(deptCounts).length === 0) {
    chartEl.innerHTML = '<p style="color:var(--text-muted);font-size:0.875rem">No data yet</p>';
  } else {
    chartEl.innerHTML = Object.entries(deptCounts)
      .sort((a, b) => b[1] - a[1])
      .map(
        ([dept, count]) => `
        <div class="bar-row">
          <span class="bar-label" title="${dept}">${dept}</span>
          <div class="bar-track"><div class="bar-fill" style="width:${(count / maxCount) * 100}%"></div></div>
          <span class="bar-count">${count}</span>
        </div>`
      )
      .join('');
  }

  const recent = [...state.employees]
    .sort((a, b) => new Date(b.hireDate) - new Date(a.hireDate))
    .slice(0, 5);
  const recentEl = $('#recent-list');

  if (recent.length === 0) {
    recentEl.innerHTML = '<li style="color:var(--text-muted);font-size:0.875rem">No hires yet</li>';
  } else {
    recentEl.innerHTML = recent
      .map(
        (e) => `
        <li class="recent-item">
          <div>
            <strong>${escapeHtml(e.fullName)}</strong>
            <span>${escapeHtml(e.jobTitle)} · ${escapeHtml(e.department)}</span>
          </div>
          <span class="recent-date">${formatDate(e.hireDate)}</span>
        </li>`
      )
      .join('');
  }
}

function statusClass(status) {
  return {
    Active: 'status-active',
    'On Leave': 'status-leave',
    Terminated: 'status-terminated',
  }[status] || 'status-inactive';
}

function renderEmployeesTable() {
  const filtered = getFilteredEmployees();
  const tbody = $('#employees-table-body');
  const empty = $('#empty-state');

  if (state.employees.length === 0) {
    tbody.innerHTML = '';
    empty.classList.remove('hidden');
    return;
  }

  empty.classList.add('hidden');

  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="8" style="text-align:center;padding:2rem;color:var(--text-muted)">No employees match your filters</td></tr>`;
    return;
  }

  tbody.innerHTML = filtered
    .map(
      (e) => `
      <tr>
        <td><code>${escapeHtml(e.employeeNumber)}</code></td>
        <td>${escapeHtml(e.fullName)}</td>
        <td>${escapeHtml(e.email)}</td>
        <td>${escapeHtml(e.department)}</td>
        <td>${escapeHtml(e.jobTitle)}</td>
        <td>${formatCurrency(e.salary)}</td>
        <td><span class="status-badge ${statusClass(e.status)}">${escapeHtml(e.status)}</span></td>
        <td>
          <div class="actions">
            <button class="action-btn edit-btn" data-id="${e.id}">Edit</button>
            <button class="action-btn delete delete-btn" data-id="${e.id}">Delete</button>
          </div>
        </td>
      </tr>`
    )
    .join('');

  tbody.querySelectorAll('.edit-btn').forEach((btn) => {
    btn.addEventListener('click', () => openModal(btn.dataset.id));
  });
  tbody.querySelectorAll('.delete-btn').forEach((btn) => {
    btn.addEventListener('click', () => openDeleteModal(btn.dataset.id));
  });
}

function populateDepartmentFilter() {
  const departments = [...new Set(state.employees.map((e) => e.department))].sort();
  const select = $('#filter-department');
  const current = select.value;
  select.innerHTML =
    '<option value="">All Departments</option>' +
    departments.map((d) => `<option value="${escapeHtml(d)}">${escapeHtml(d)}</option>`).join('');
  select.value = current;
}

function openModal(id = null) {
  state.editingId = id;
  const form = $('#employee-form');
  form.reset();

  if (id) {
    const employee = state.employees.find((e) => e.id === id);
    if (!employee) return;
    $('#modal-title').textContent = 'Edit Employee';
    $('#modal-submit').textContent = 'Update Employee';
    $('#employee-id').value = employee.id;
    $('#employee-number').value = employee.employeeNumber;
    $('#full-name').value = employee.fullName;
    $('#email').value = employee.email;
    $('#phone').value = employee.phone || '';
    $('#department').value = employee.department;
    $('#job-title').value = employee.jobTitle;
    $('#salary').value = employee.salary ?? '';
    $('#hire-date').value = employee.hireDate;
    $('#status').value = employee.status;
  } else {
    $('#modal-title').textContent = 'Add Employee';
    $('#modal-submit').textContent = 'Save Employee';
    $('#employee-id').value = '';
    $('#hire-date').value = new Date().toISOString().slice(0, 10);
    const nextNum = state.employees.length + 1;
    $('#employee-number').value = `EMP-${new Date().getFullYear()}-${String(nextNum).padStart(3, '0')}`;
  }

  $('#modal-overlay').classList.remove('hidden');
  $('#full-name').focus();
}

function closeModal() {
  $('#modal-overlay').classList.add('hidden');
  state.editingId = null;
}

function openDeleteModal(id) {
  const employee = state.employees.find((e) => e.id === id);
  if (!employee) return;
  state.deletingId = id;
  $('#delete-name').textContent = employee.fullName;
  $('#delete-overlay').classList.remove('hidden');
}

function closeDeleteModal() {
  $('#delete-overlay').classList.add('hidden');
  state.deletingId = null;
}

function handleSubmit(e) {
  e.preventDefault();

  const employeeNumber = $('#employee-number').value.trim();
  const fullName = $('#full-name').value.trim();
  const email = $('#email').value.trim();
  const phone = $('#phone').value.trim();
  const department = $('#department').value;
  const jobTitle = $('#job-title').value.trim();
  const salaryRaw = $('#salary').value;
  const salary = salaryRaw === '' ? null : parseFloat(salaryRaw);
  const hireDate = $('#hire-date').value;
  const status = $('#status').value;

  if (salary != null && salary < 0) {
    showToast('Salary cannot be negative', 'error');
    return;
  }

  const duplicate = state.employees.find(
    (e) => e.employeeNumber === employeeNumber && e.id !== state.editingId
  );
  if (duplicate) {
    showToast('Employee ID already exists', 'error');
    return;
  }

  const payload = { employeeNumber, fullName, email, phone, department, jobTitle, salary, hireDate, status };

  if (state.editingId) {
    const idx = state.employees.findIndex((e) => e.id === state.editingId);
    if (idx !== -1) {
      state.employees[idx] = { ...state.employees[idx], ...payload };
      showToast('Employee updated successfully');
    }
  } else {
    state.employees.push({ id: crypto.randomUUID(), ...payload });
    showToast('Employee added successfully');
  }

  saveEmployees();
  closeModal();
  populateDepartmentFilter();
  renderDashboard();
  renderEmployeesTable();
}

function confirmDelete() {
  if (!state.deletingId) return;
  state.employees = state.employees.filter((e) => e.id !== state.deletingId);
  saveEmployees();
  closeDeleteModal();
  showToast('Employee deleted');
  populateDepartmentFilter();
  renderDashboard();
  renderEmployeesTable();
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

function formatDate(dateStr) {
  if (!dateStr) return '—';
  return new Date(dateStr + 'T00:00:00').toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

function init() {
  loadEmployees();
  populateDepartmentFilter();
  renderDashboard();

  $$('.nav-item').forEach((btn) => {
    btn.addEventListener('click', () => switchView(btn.dataset.view));
  });

  $('#add-employee-btn').addEventListener('click', () => openModal());
  $('#empty-add-btn').addEventListener('click', () => openModal());
  $('#modal-close').addEventListener('click', closeModal);
  $('#modal-cancel').addEventListener('click', closeModal);
  $('#employee-form').addEventListener('submit', handleSubmit);

  $('#delete-close').addEventListener('click', closeDeleteModal);
  $('#delete-cancel').addEventListener('click', closeDeleteModal);
  $('#delete-confirm').addEventListener('click', confirmDelete);

  $('#search-input').addEventListener('input', renderEmployeesTable);
  $('#filter-department').addEventListener('change', renderEmployeesTable);
  $('#filter-status').addEventListener('change', renderEmployeesTable);

  $('#modal-overlay').addEventListener('click', (e) => {
    if (e.target === $('#modal-overlay')) closeModal();
  });
  $('#delete-overlay').addEventListener('click', (e) => {
    if (e.target === $('#delete-overlay')) closeDeleteModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeModal();
      closeDeleteModal();
    }
  });
}

document.addEventListener('DOMContentLoaded', init);
