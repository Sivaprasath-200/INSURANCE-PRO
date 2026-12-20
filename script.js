/* =========================================================
   InsurancePro — Core Application Logic (ES6+)
   Data Alcott Systems Internship | Task ID: WD-INS-001
   ========================================================= */

const STORAGE_KEY = 'insurancepro_state_v1';

// Default Seed Data
const DEFAULT_STATE = {
  currentUser: null,
  theme: 'light',
  users: [
    { id: 1, name: 'Admin User', email: 'admin@insurancepro.com', password: 'admin', role: 'Administrator' }
  ],
  customers: [
    { id: 1, name: 'Aarav Mehta', email: 'aarav.mehta@example.com', phone: '+91 98765 43210', address: '42 MG Road, Bengaluru', dob: '1988-05-14', policies_count: 2 },
    { id: 2, name: 'Priya Nair', email: 'priya.nair@example.com', phone: '+91 98220 11223', address: '18 Marine Drive, Mumbai', dob: '1992-11-02', policies_count: 2 },
    { id: 3, name: 'Rohan Kulkarni', email: 'rohan.k@example.com', phone: '+91 97654 88990', address: '7 Koregaon Park, Pune', dob: '1985-08-23', policies_count: 1 },
    { id: 4, name: 'Sneha Reddy', email: 'sneha.reddy@example.com', phone: '+91 99001 44556', address: '102 Jubilee Hills, Hyderabad', dob: '1995-02-19', policies_count: 1 }
  ],
  agents: [
    { id: 1, name: 'Vikram Singh', email: 'vikram@insurancepro.com', phone: '+91 98111 22334', commission_rate: 12, policies_sold: 3 },
    { id: 2, name: 'Kavita Iyer', email: 'kavita@insurancepro.com', phone: '+91 98450 66778', commission_rate: 10, policies_sold: 2 },
    { id: 3, name: 'Arjun Malhotra', email: 'arjun@insurancepro.com', phone: '+91 98330 99887', commission_rate: 15, policies_sold: 1 }
  ],
  policies: [
    { id: 1, policy_number: 'POL-2026-001', type: 'Life Insurance', customer_id: 1, agent_id: 1, coverage_amount: 500000, premium: 5000, start_date: '2026-01-01', end_date: '2036-01-01', status: 'Active' },
    { id: 2, policy_number: 'POL-2026-002', type: 'Health Insurance', customer_id: 2, agent_id: 1, coverage_amount: 200000, premium: 2500, start_date: '2026-03-15', end_date: '2027-03-15', status: 'Active' },
    { id: 3, policy_number: 'POL-2026-003', type: 'Auto Insurance', customer_id: 3, agent_id: 2, coverage_amount: 350000, premium: 4200, start_date: '2026-01-10', end_date: '2027-01-10', status: 'Pending' },
    { id: 4, policy_number: 'POL-2026-004', type: 'Home Insurance', customer_id: 1, agent_id: 2, coverage_amount: 1200000, premium: 8500, start_date: '2025-11-01', end_date: '2026-11-01', status: 'Expired' },
    { id: 5, policy_number: 'POL-2026-005', type: 'Travel Insurance', customer_id: 4, agent_id: 3, coverage_amount: 150000, premium: 1800, start_date: '2026-02-01', end_date: '2027-02-01', status: 'Renewed' },
    { id: 6, policy_number: 'POL-2026-006', type: 'Health Insurance', customer_id: 2, agent_id: 1, coverage_amount: 400000, premium: 4800, start_date: '2026-04-01', end_date: '2027-01-15', status: 'Active' }
  ],
  claims: [
    { id: 1, policy_id: 1, claim_number: 'CLM-2026-001', amount: 25000, description: 'Medical claim', status: 'Under Review', date_filed: '2026-06-20', date_settled: '' },
    { id: 2, policy_id: 2, claim_number: 'CLM-2026-002', amount: 18000, description: 'Hospitalization reimbursement', status: 'Settled', date_filed: '2026-05-10', date_settled: '2026-05-24' },
    { id: 3, policy_id: 3, claim_number: 'CLM-2026-003', amount: 42000, description: 'Vehicle bumper collision repair', status: 'Approved', date_filed: '2026-07-02', date_settled: '' },
    { id: 4, policy_id: 4, claim_number: 'CLM-2026-004', amount: 12000, description: 'Water pipe leakage damage', status: 'Filed', date_filed: '2026-08-14', date_settled: '' },
    { id: 5, policy_id: 5, claim_number: 'CLM-2026-005', amount: 9500, description: 'Flight baggage delay claim', status: 'Rejected', date_filed: '2026-04-18', date_settled: '' }
  ],
  payments: [],
  notifications: [
    { id: 1, message: 'Policy POL-2026-004 has expired. Renewal action required.', time: 'Just now', unread: true },
    { id: 2, message: 'Claim CLM-2026-001 is currently Under Review.', time: '2 hours ago', unread: true }
  ]
};

let state = loadState();
let charts = {};
let lastQuote = null;

// =========================================================
// STATE & STORAGE HELPERS
// =========================================================
function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_STATE));
      return structuredClone(DEFAULT_STATE);
    }
    return JSON.parse(raw);
  } catch {
    return structuredClone(DEFAULT_STATE);
  }
}

function saveState() {
  syncDerivedCounts();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function syncDerivedCounts() {
  state.customers.forEach(c => {
    c.policies_count = state.policies.filter(p => p.customer_id === c.id).length;
  });
  state.agents.forEach(a => {
    a.policies_sold = state.policies.filter(p => p.agent_id === a.id).length;
  });
}

function formatCurrency(num) {
  return '₹' + Number(num || 0).toLocaleString('en-IN');
}

function getBadgeClass(status) {
  return 'badge-' + status.toLowerCase().replace(/\s+/g, '-');
}

function getCustomerName(id) {
  return state.customers.find(c => c.id === id)?.name || 'Unknown';
}

function getAgentName(id) {
  return state.agents.find(a => a.id === id)?.name || 'Unknown';
}

function getPolicyNumber(id) {
  return state.policies.find(p => p.id === id)?.policy_number || 'N/A';
}

function addNotification(message, type = 'info') {
  state.notifications.unshift({
    id: Date.now(),
    message,
    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    unread: true
  });
  saveState();
  renderNotifications();
  showToast(message, type);
}

function showToast(message, type = 'info') {
  const container = document.getElementById('toastContainer');
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.textContent = message;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 3500);
}

// =========================================================
// INITIALIZATION & EVENT LISTENERS
// =========================================================
document.addEventListener('DOMContentLoaded', () => {
  applyTheme(state.theme || 'light');
  initAuth();
  initNavigation();
  initModals();
  initForms();
  initFiltersAndExports();

  if (state.currentUser) {
    showApp();
  }
});

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  const icon = document.querySelector('#themeToggleBtn i');
  if (icon) {
    icon.className = theme === 'dark' ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
  }
}

// =========================================================
// AUTHENTICATION (SIMULATED)
// =========================================================
function initAuth() {
  document.querySelectorAll('.auth-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.auth-tab').forEach(t => t.classList.remove('active'));
      document.querySelectorAll('.auth-form').forEach(f => f.classList.remove('active'));
      tab.classList.add('active');
      document.getElementById(tab.dataset.authTab === 'login' ? 'loginForm' : 'registerForm').classList.add('active');
    });
  });

  document.getElementById('loginForm').addEventListener('submit', e => {
    e.preventDefault();
    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value;
    const user = state.users.find(u => u.email === email && u.password === password);
    if (!user) {
      showToast('Invalid credentials. Try Demo Login!', 'error');
      return;
    }
    state.currentUser = user;
    saveState();
    showApp();
    showToast(`Welcome back, ${user.name}!`, 'success');
  });

  document.getElementById('registerForm').addEventListener('submit', e => {
    e.preventDefault();
    const name = document.getElementById('regName').value.trim();
    const email = document.getElementById('regEmail').value.trim();
    const password = document.getElementById('regPassword').value;
    if (state.users.some(u => u.email === email)) {
      showToast('Email already registered.', 'warning');
      return;
    }
    const newUser = { id: Date.now(), name, email, password, role: 'Manager' };
    state.users.push(newUser);
    state.currentUser = newUser;
    saveState();
    showApp();
    showToast('Account created & signed in!', 'success');
  });

  document.getElementById('demoLoginBtn').addEventListener('click', () => {
    state.currentUser = state.users[0];
    saveState();
    showApp();
    showToast('Signed in as Demo Admin!', 'success');
  });

  document.getElementById('logoutBtn').addEventListener('click', () => {
    state.currentUser = null;
    saveState();
    document.getElementById('appShell').classList.add('hidden');
    document.getElementById('authOverlay').classList.remove('hidden');
  });
}

function showApp() {
  document.getElementById('authOverlay').classList.add('hidden');
  document.getElementById('appShell').classList.remove('hidden');
  const user = state.currentUser;
  document.getElementById('userNameDisplay').textContent = user.name;
  document.getElementById('userRoleDisplay').textContent = user.role;
  document.getElementById('userAvatar').textContent = user.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
  renderAll();
}

// =========================================================
// NAVIGATION & TOPBAR
// =========================================================
function initNavigation() {
  const sidebar = document.getElementById('sidebar');
  const backdrop = document.getElementById('sidebarBackdrop');

  document.querySelectorAll('.nav-item').forEach(btn => {
    btn.addEventListener('click', () => {
      navigateTo(btn.dataset.section);
      sidebar.classList.remove('open');
      backdrop.classList.remove('active');
    });
  });

  document.getElementById('sidebarCollapseBtn').addEventListener('click', () => {
    sidebar.classList.toggle('collapsed');
  });

  document.getElementById('mobileMenuBtn').addEventListener('click', () => {
    sidebar.classList.add('open');
    backdrop.classList.add('active');
  });

  backdrop.addEventListener('click', () => {
    sidebar.classList.remove('open');
    backdrop.classList.remove('active');
  });

  document.getElementById('themeToggleBtn').addEventListener('click', () => {
    state.theme = state.theme === 'dark' ? 'light' : 'dark';
    applyTheme(state.theme);
    saveState();
    renderCharts();
  });

  // Notifications dropdown
  const notifBtn = document.getElementById('notifBtn');
  const notifDropdown = document.getElementById('notifDropdown');
  notifBtn.addEventListener('click', e => {
    e.stopPropagation();
    notifDropdown.classList.toggle('hidden');
  });
  document.addEventListener('click', () => notifDropdown.classList.add('hidden'));
  document.getElementById('clearNotifBtn').addEventListener('click', () => {
    state.notifications.forEach(n => (n.unread = false));
    saveState();
    renderNotifications();
  });

  // Global Quick Search
  document.getElementById('globalSearchInput').addEventListener('input', e => {
    const q = e.target.value.trim().toLowerCase();
    if (!q) return;
    if (q.startsWith('pol')) navigateTo('policies');
    else if (q.startsWith('clm')) navigateTo('claims');
    document.getElementById('policySearchInput').value = q;
    document.getElementById('claimSearchInput').value = q;
    document.getElementById('customerSearchInput').value = q;
    renderPolicies();
    renderClaims();
    renderCustomers();
  });
}

window.navigateTo = function (sectionId) {
  document.querySelectorAll('.nav-item').forEach(b => b.classList.toggle('active', b.dataset.section === sectionId));
  document.querySelectorAll('.page-section').forEach(s => s.classList.toggle('active', s.id === `section-${sectionId}`));
  const titles = {
    dashboard: 'Dashboard',
    policies: 'Policy Management',
    claims: 'Claims Management',
    customers: 'Customer Directory',
    agents: 'Agent Management & Commissions',
    calculator: 'Interactive Premium Calculator',
    renewals: 'Policy Renewal Tracking',
    reports: 'Reports & Analytics'
  };
  document.getElementById('pageTitle').textContent = titles[sectionId] || 'Dashboard';
  if (sectionId === 'dashboard' || sectionId === 'reports') {
    renderCharts();
  }
};

// =========================================================
// RENDER ALL MODULES
// =========================================================
function renderAll() {
  syncDerivedCounts();
  renderDashboard();
  renderPolicies();
  renderClaims();
  renderCustomers();
  renderAgents();
  renderRenewals();
  renderReports();
  renderNotifications();
  renderCharts();
}

function renderNotifications() {
  const unreadCount = state.notifications.filter(n => n.unread).length;
  const badge = document.getElementById('notifBadge');
  badge.textContent = unreadCount;
  badge.classList.toggle('hidden', unreadCount === 0);

  const list = document.getElementById('notifList');
  list.innerHTML = state.notifications.length
    ? state.notifications.slice(0, 10).map(n => `
      <li class="${n.unread ? 'unread' : ''}">
        ${n.message}
        <span class="notif-time">${n.time}</span>
      </li>`).join('')
    : '<li>No notifications yet.</li>';
}

// =========================================================
// 1. DASHBOARD
// =========================================================
function getDaysRemaining(endDateStr) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const end = new Date(endDateStr);
  return Math.ceil((end - today) / (1000 * 60 * 60 * 24));
}

function renderDashboard() {
  const totalPolicies = state.policies.length;
  const activePolicies = state.policies.filter(p => p.status === 'Active' || p.status === 'Renewed').length;
  const openClaims = state.claims.filter(c => c.status === 'Filed' || c.status === 'Under Review').length;
  const totalRevenue = state.policies.reduce((sum, p) => sum + Number(p.premium), 0);
  const renewalAlerts = state.policies.filter(p => {
    const days = getDaysRemaining(p.end_date);
    return p.status === 'Expired' || (days <= 90 && p.status !== 'Cancelled');
  });

  document.getElementById('kpiTotalPolicies').textContent = totalPolicies;
  document.getElementById('kpiActivePolicies').textContent = activePolicies;
  document.getElementById('kpiOpenClaims').textContent = openClaims;
  document.getElementById('kpiTotalRevenue').textContent = formatCurrency(totalRevenue);
  document.getElementById('kpiUpcomingRenewals').textContent = renewalAlerts.length;

  const sidebarBadge = document.getElementById('sidebarRenewalBadge');
  sidebarBadge.textContent = renewalAlerts.length;
  sidebarBadge.classList.toggle('hidden', renewalAlerts.length === 0);

  const strip = document.getElementById('dashboardRenewalStrip');
  strip.classList.toggle('hidden', renewalAlerts.length === 0);
  document.getElementById('dashboardRenewalText').textContent =
    `${renewalAlerts.length} policy/policies require renewal attention (expiring within 90 days or expired).`;

  // Recent Policies
  document.getElementById('recentPoliciesBody').innerHTML = state.policies.slice(-5).reverse().map(p => `
    <tr>
      <td><strong>${p.policy_number}</strong></td>
      <td><span class="badge badge-type">${p.type}</span></td>
      <td>${getCustomerName(p.customer_id)}</td>
      <td>${formatCurrency(p.premium)}</td>
      <td><span class="badge ${getBadgeClass(p.status)}">${p.status}</span></td>
    </tr>
  `).join('');

  // Recent Claims
  document.getElementById('recentClaimsBody').innerHTML = state.claims.slice(-5).reverse().map(c => `
    <tr>
      <td><strong>${c.claim_number}</strong></td>
      <td>${getPolicyNumber(c.policy_id)}</td>
      <td>${formatCurrency(c.amount)}</td>
      <td><span class="badge ${getBadgeClass(c.status)}">${c.status}</span></td>
    </tr>
  `).join('');
}

function renderCharts() {
  const isDark = state.theme === 'dark';
  const textColor = isDark ? '#CBD5E1' : '#475569';
  const gridColor = isDark ? '#1F2937' : '#E2E8F0';

  // 1. Policy Distribution Doughnut
  const types = ['Life Insurance', 'Health Insurance', 'Auto Insurance', 'Home Insurance', 'Travel Insurance'];
  const typeCounts = types.map(t => state.policies.filter(p => p.type === t).length);

  if (charts.policyType) charts.policyType.destroy();
  charts.policyType = new Chart(document.getElementById('policyTypeChart'), {
    type: 'doughnut',
    data: {
      labels: types,
      datasets: [{
        data: typeCounts,
        backgroundColor: ['#1A56DB', '#10B981', '#F59E0B', '#6366F1', '#EC4899'],
        borderWidth: 0
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { position: 'bottom', labels: { color: textColor } } }
    }
  });

  // 2. Claims Status Bar Chart
  const statuses = ['Filed', 'Under Review', 'Approved', 'Settled', 'Rejected'];
  const statusCounts = statuses.map(s => state.claims.filter(c => c.status === s).length);

  if (charts.claimsStatus) charts.claimsStatus.destroy();
  charts.claimsStatus = new Chart(document.getElementById('claimsStatusChart'), {
    type: 'bar',
    data: {
      labels: statuses,
      datasets: [{
        label: 'Claims Count',
        data: statusCounts,
        backgroundColor: ['#3B82F6', '#F59E0B', '#6366F1', '#10B981', '#EF4444'],
        borderRadius: 6
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        x: { ticks: { color: textColor }, grid: { display: false } },
        y: { beginAtZero: true, ticks: { stepSize: 1, color: textColor }, grid: { color: gridColor } }
      }
    }
  });

  // 3. Revenue by Type Chart (Reports)
  const typeRevenue = types.map(t => state.policies.filter(p => p.type === t).reduce((s, p) => s + Number(p.premium), 0));
  if (charts.revenueByType) charts.revenueByType.destroy();
  charts.revenueByType = new Chart(document.getElementById('revenueByTypeChart'), {
    type: 'bar',
    data: {
      labels: types.map(t => t.replace(' Insurance', '')),
      datasets: [{
        label: 'Annual Premium (₹)',
        data: typeRevenue,
        backgroundColor: '#1A56DB',
        borderRadius: 6
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        x: { ticks: { color: textColor }, grid: { display: false } },
        y: { beginAtZero: true, ticks: { color: textColor }, grid: { color: gridColor } }
      }
    }
  });
}

// =========================================================
// 2. POLICIES CRUD & PAYMENT
// =========================================================
function renderPolicies() {
  const q = document.getElementById('policySearchInput').value.trim().toLowerCase();
  const typeFilter = document.getElementById('policyTypeFilter').value;
  const statusFilter = document.getElementById('policyStatusFilter').value;

  const filtered = state.policies.filter(p => {
    const cust = getCustomerName(p.customer_id).toLowerCase();
    const matchQ = !q || p.policy_number.toLowerCase().includes(q) || cust.includes(q);
    const matchType = !typeFilter || p.type === typeFilter;
    const matchStatus = !statusFilter || p.status === statusFilter;
    return matchQ && matchType && matchStatus;
  });

  document.getElementById('policiesTableBody').innerHTML = filtered.map(p => `
    <tr>
      <td><strong>${p.policy_number}</strong></td>
      <td><span class="badge badge-type">${p.type}</span></td>
      <td>${getCustomerName(p.customer_id)}</td>
      <td>${getAgentName(p.agent_id)}</td>
      <td>${formatCurrency(p.coverage_amount)}</td>
      <td>${formatCurrency(p.premium)}</td>
      <td>${p.start_date} &rarr; ${p.end_date}</td>
      <td><span class="badge ${getBadgeClass(p.status)}">${p.status}</span></td>
      <td>
        <div class="action-btns">
          <button class="btn btn-sm btn-success" onclick="openPaymentModal(${p.id})" title="Pay Premium"><i class="fa-solid fa-credit-card"></i></button>
          <button class="btn btn-sm btn-outline" onclick="editPolicy(${p.id})" title="Edit"><i class="fa-solid fa-pen"></i></button>
          <button class="btn btn-sm btn-danger" onclick="deletePolicy(${p.id})" title="Delete"><i class="fa-solid fa-trash"></i></button>
        </div>
      </td>
    </tr>
  `).join('') || '<tr><td colspan="9">No policies found.</td></tr>';
}

function generatePolicyNumber() {
  const next = state.policies.length ? Math.max(...state.policies.map(p => p.id)) + 1 : 1;
  return `POL-2026-${String(next).padStart(3, '0')}`;
}

function populatePolicyDropdowns() {
  document.getElementById('policyCustomer').innerHTML = state.customers.map(c => `<option value="${c.id}">${c.name}</option>`).join('');
  document.getElementById('policyAgent').innerHTML = state.agents.map(a => `<option value="${a.id}">${a.name}</option>`).join('');
}

window.editPolicy = function (id) {
  const p = state.policies.find(x => x.id === id);
  if (!p) return;
  populatePolicyDropdowns();
  document.getElementById('policyModalTitle').textContent = 'Edit Policy';
  document.getElementById('policyId').value = p.id;
  document.getElementById('policyNumber').value = p.policy_number;
  document.getElementById('policyType').value = p.type;
  document.getElementById('policyCustomer').value = p.customer_id;
  document.getElementById('policyAgent').value = p.agent_id;
  document.getElementById('policyCoverage').value = p.coverage_amount;
  document.getElementById('policyPremium').value = p.premium;
  document.getElementById('policyStart').value = p.start_date;
  document.getElementById('policyEnd').value = p.end_date;
  document.getElementById('policyStatus').value = p.status;
  openModal('policyModal');
};

window.deletePolicy = function (id) {
  if (!confirm('Delete this policy?')) return;
  state.policies = state.policies.filter(p => p.id !== id);
  saveState();
  renderAll();
  showToast('Policy deleted.', 'warning');
};

window.openPaymentModal = function (id) {
  const p = state.policies.find(x => x.id === id);
  if (!p) return;
  document.getElementById('payPolicyId').value = p.id;
  document.getElementById('payPolicyNumber').textContent = p.policy_number;
  document.getElementById('payAmountDisplay').textContent = formatCurrency(p.premium);
  document.getElementById('payReference').value = '';
  openModal('paymentModal');
};

// =========================================================
// 3. CLAIMS CRUD & TRACKING TIMELINE
// =========================================================
function renderClaims() {
  const q = document.getElementById('claimSearchInput').value.trim().toLowerCase();
  const statusFilter = document.getElementById('claimStatusFilter').value;

  const filtered = state.claims.filter(c => {
    const matchQ = !q || c.claim_number.toLowerCase().includes(q) || c.description.toLowerCase().includes(q);
    const matchStatus = !statusFilter || c.status === statusFilter;
    return matchQ && matchStatus;
  });

  document.getElementById('claimsTableBody').innerHTML = filtered.map(c => {
    const policy = state.policies.find(p => p.id === c.policy_id);
    return `
      <tr>
        <td><strong>${c.claim_number}</strong></td>
        <td>${policy ? policy.policy_number : 'N/A'}</td>
        <td>${policy ? getCustomerName(policy.customer_id) : 'Unknown'}</td>
        <td>${formatCurrency(c.amount)}</td>
        <td>${c.description}</td>
        <td>${c.date_filed}</td>
        <td>${c.date_settled || '—'}</td>
        <td><span class="badge ${getBadgeClass(c.status)}">${c.status}</span></td>
        <td>
          <div class="action-btns">
            <button class="btn btn-sm btn-outline" onclick="viewClaimTimeline(${c.id})" title="Track Timeline"><i class="fa-solid fa-timeline"></i></button>
            <button class="btn btn-sm btn-outline" onclick="editClaim(${c.id})" title="Edit"><i class="fa-solid fa-pen"></i></button>
            <button class="btn btn-sm btn-danger" onclick="deleteClaim(${c.id})" title="Delete"><i class="fa-solid fa-trash"></i></button>
          </div>
        </td>
      </tr>
    `;
  }).join('') || '<tr><td colspan="9">No claims found.</td></tr>';
}

window.viewClaimTimeline = function (id) {
  const c = state.claims.find(x => x.id === id);
  if (!c) return;
  const steps = c.status === 'Rejected'
    ? ['Filed', 'Under Review', 'Rejected']
    : ['Filed', 'Under Review', 'Approved', 'Settled'];
  const currentIdx = steps.indexOf(c.status);

  document.getElementById('claimTimelineBody').innerHTML = `
    <p style="margin-bottom:14px;"><strong>${c.claim_number}</strong> &bull; ${formatCurrency(c.amount)}</p>
    ${steps.map((step, idx) => {
      let cls = '';
      if (step === 'Rejected') cls = 'rejected';
      else if (idx < currentIdx) cls = 'completed';
      else if (idx === currentIdx) cls = 'current';
      return `
        <div class="timeline-step ${cls}">
          <div class="timeline-dot"><i class="fa-solid ${step === 'Rejected' ? 'fa-xmark' : 'fa-check'}"></i></div>
          <div>
            <strong>${step}</strong>
            <div style="font-size:0.78rem;color:var(--text-muted);">
              ${step === 'Filed' ? `Filed on ${c.date_filed}` : step === 'Settled' && c.date_settled ? `Settled on ${c.date_settled}` : idx <= currentIdx ? 'Completed / Active' : 'Pending'}
            </div>
          </div>
        </div>
      `;
    }).join('')}
  `;
  openModal('claimTimelineModal');
};

window.editClaim = function (id) {
  const c = state.claims.find(x => x.id === id);
  if (!c) return;
  document.getElementById('claimPolicy').innerHTML = state.policies.map(p => `<option value="${p.id}">${p.policy_number} (${p.type})</option>`).join('');
  document.getElementById('claimModalTitle').textContent = 'Edit Claim';
  document.getElementById('claimId').value = c.id;
  document.getElementById('claimNumber').value = c.claim_number;
  document.getElementById('claimPolicy').value = c.policy_id;
  document.getElementById('claimAmount').value = c.amount;
  document.getElementById('claimDateFiled').value = c.date_filed;
  document.getElementById('claimStatus').value = c.status;
  document.getElementById('claimDescription').value = c.description;
  openModal('claimModal');
};

window.deleteClaim = function (id) {
  if (!confirm('Delete this claim?')) return;
  state.claims = state.claims.filter(c => c.id !== id);
  saveState();
  renderAll();
  showToast('Claim deleted.', 'warning');
};

// =========================================================
// 4. CUSTOMERS CRUD & PROFILE
// =========================================================
function renderCustomers() {
  const q = document.getElementById('customerSearchInput').value.trim().toLowerCase();
  const filtered = state.customers.filter(c =>
    !q || c.name.toLowerCase().includes(q) || c.email.toLowerCase().includes(q) || c.phone.includes(q)
  );

  document.getElementById('customersTableBody').innerHTML = filtered.map(c => `
    <tr>
      <td>#${c.id}</td>
      <td><button class="text-btn" onclick="viewCustomerProfile(${c.id})">${c.name}</button></td>
      <td>${c.email}</td>
      <td>${c.phone}</td>
      <td>${c.dob}</td>
      <td><span class="badge badge-renewed">${c.policies_count}</span></td>
      <td>
        <div class="action-btns">
          <button class="btn btn-sm btn-outline" onclick="viewCustomerProfile(${c.id})" title="View Profile"><i class="fa-solid fa-eye"></i></button>
          <button class="btn btn-sm btn-outline" onclick="editCustomer(${c.id})" title="Edit"><i class="fa-solid fa-pen"></i></button>
          <button class="btn btn-sm btn-danger" onclick="deleteCustomer(${c.id})" title="Delete"><i class="fa-solid fa-trash"></i></button>
        </div>
      </td>
    </tr>
  `).join('') || '<tr><td colspan="7">No customers found.</td></tr>';
}

window.viewCustomerProfile = function (id) {
  const c = state.customers.find(x => x.id === id);
  if (!c) return;
  const custPolicies = state.policies.filter(p => p.customer_id === id);
  const policyIds = custPolicies.map(p => p.id);
  const custClaims = state.claims.filter(cl => policyIds.includes(cl.policy_id));

  document.getElementById('customerProfileBody').innerHTML = `
    <div class="profile-meta">
      <div><strong>Name:</strong> ${c.name}</div>
      <div><strong>Email:</strong> ${c.email}</div>
      <div><strong>Phone:</strong> ${c.phone}</div>
      <div><strong>DOB:</strong> ${c.dob}</div>
      <div style="grid-column:1/-1;"><strong>Address:</strong> ${c.address}</div>
    </div>
    <h4 style="margin-bottom:8px;">Linked Policies (${custPolicies.length})</h4>
    <ul style="margin-bottom:16px;padding-left:18px;font-size:0.86rem;">
      ${custPolicies.map(p => `<li><strong>${p.policy_number}</strong> — ${p.type} (${formatCurrency(p.premium)}/yr) <span class="badge ${getBadgeClass(p.status)}">${p.status}</span></li>`).join('') || '<li>No policies linked.</li>'}
    </ul>
    <h4 style="margin-bottom:8px;">Claim History (${custClaims.length})</h4>
    <ul style="padding-left:18px;font-size:0.86rem;">
      ${custClaims.map(cl => `<li><strong>${cl.claim_number}</strong> — ${formatCurrency(cl.amount)} (${cl.description}) <span class="badge ${getBadgeClass(cl.status)}">${cl.status}</span></li>`).join('') || '<li>No claims filed.</li>'}
    </ul>
  `;
  openModal('customerProfileModal');
};

window.editCustomer = function (id) {
  const c = state.customers.find(x => x.id === id);
  if (!c) return;
  document.getElementById('customerModalTitle').textContent = 'Edit Customer';
  document.getElementById('customerId').value = c.id;
  document.getElementById('customerName').value = c.name;
  document.getElementById('customerEmail').value = c.email;
  document.getElementById('customerPhone').value = c.phone;
  document.getElementById('customerDob').value = c.dob;
  document.getElementById('customerAddress').value = c.address;
  openModal('customerModal');
};

window.deleteCustomer = function (id) {
  if (!confirm('Delete this customer?')) return;
  state.customers = state.customers.filter(c => c.id !== id);
  saveState();
  renderAll();
  showToast('Customer deleted.', 'warning');
};

// =========================================================
// 5. AGENTS & COMMISSIONS
// =========================================================
function getAgentStats(agent) {
  const agentPolicies = state.policies.filter(p => p.agent_id === agent.id);
  const totalPremium = agentPolicies.reduce((s, p) => s + Number(p.premium), 0);
  const earnedCommission = (totalPremium * Number(agent.commission_rate)) / 100;
  return { totalPremium, earnedCommission };
}

function renderAgents() {
  const q = document.getElementById('agentSearchInput').value.trim().toLowerCase();
  const filtered = state.agents.filter(a => !q || a.name.toLowerCase().includes(q) || a.email.toLowerCase().includes(q));

  document.getElementById('agentsTableBody').innerHTML = filtered.map(a => {
    const { totalPremium, earnedCommission } = getAgentStats(a);
    return `
      <tr>
        <td>#${a.id}</td>
        <td><strong>${a.name}</strong></td>
        <td>${a.email}</td>
        <td>${a.phone}</td>
        <td>${a.commission_rate}%</td>
        <td>${a.policies_sold}</td>
        <td>${formatCurrency(totalPremium)}</td>
        <td><strong class="text-green">${formatCurrency(earnedCommission)}</strong></td>
        <td>
          <div class="action-btns">
            <button class="btn btn-sm btn-outline" onclick="editAgent(${a.id})" title="Edit"><i class="fa-solid fa-pen"></i></button>
            <button class="btn btn-sm btn-danger" onclick="deleteAgent(${a.id})" title="Delete"><i class="fa-solid fa-trash"></i></button>
          </div>
        </td>
      </tr>
    `;
  }).join('') || '<tr><td colspan="9">No agents found.</td></tr>';
}

window.editAgent = function (id) {
  const a = state.agents.find(x => x.id === id);
  if (!a) return;
  document.getElementById('agentModalTitle').textContent = 'Edit Agent';
  document.getElementById('agentId').value = a.id;
  document.getElementById('agentName').value = a.name;
  document.getElementById('agentEmail').value = a.email;
  document.getElementById('agentPhone').value = a.phone;
  document.getElementById('agentCommission').value = a.commission_rate;
  openModal('agentModal');
};

window.deleteAgent = function (id) {
  if (!confirm('Delete this agent?')) return;
  state.agents = state.agents.filter(a => a.id !== id);
  saveState();
  renderAll();
  showToast('Agent deleted.', 'warning');
};

// =========================================================
// 6. INTERACTIVE PREMIUM CALCULATOR
// =========================================================
function calculatePremiumQuote() {
  const type = document.getElementById('calcType').value;
  const coverage = Number(document.getElementById('calcCoverage').value) || 0;
  const term = Number(document.getElementById('calcTerm').value) || 1;
  const age = Number(document.getElementById('calcAge').value) || 30;

  const baseRates = {
    'Life Insurance': 0.008,
    'Health Insurance': 0.011,
    'Auto Insurance': 0.015,
    'Home Insurance': 0.006,
    'Travel Insurance': 0.012
  };
  const base = Math.round(coverage * (baseRates[type] || 0.01));

  let riskMultiplier = age > 45 ? 0.15 : age > 35 ? 0.08 : 0;
  document.querySelectorAll('.calc-risk:checked').forEach(cb => {
    if (cb.value === 'smoker') riskMultiplier += 0.15;
    if (cb.value === 'preexisting') riskMultiplier += 0.20;
    if (cb.value === 'highrisk') riskMultiplier += 0.12;
    if (cb.value === 'security') riskMultiplier -= 0.08;
  });

  const riskAmount = Math.round(base * riskMultiplier);
  const termDiscount = term >= 5 ? Math.round(base * 0.10) : term >= 3 ? Math.round(base * 0.05) : 0;
  const subtotal = Math.max(500, base + riskAmount - termDiscount);
  const gst = Math.round(subtotal * 0.18);
  const annual = subtotal + gst;
  const monthly = Math.round(annual / 12);

  document.getElementById('quoteBase').textContent = formatCurrency(base);
  document.getElementById('quoteRisk').textContent = formatCurrency(riskAmount);
  document.getElementById('quoteDiscount').textContent = `-${formatCurrency(termDiscount)}`;
  document.getElementById('quoteTax').textContent = formatCurrency(gst);
  document.getElementById('quoteAnnual').textContent = formatCurrency(annual);
  document.getElementById('quoteMonthly').textContent = `${formatCurrency(monthly)} / mo`;

  lastQuote = { type, coverage, term, annual };
}

// =========================================================
// 7. POLICY RENEWAL TRACKING
// =========================================================
function renderRenewals() {
  const windowDays = document.getElementById('renewalWindowFilter').value;
  const list = state.policies.filter(p => {
    if (windowDays === 'all') return p.status !== 'Cancelled';
    const days = getDaysRemaining(p.end_date);
    return p.status === 'Expired' || (days <= Number(windowDays) && p.status !== 'Cancelled');
  });

  document.getElementById('renewalsTableBody').innerHTML = list.map(p => {
    const days = getDaysRemaining(p.end_date);
    const daysLabel = days < 0 ? `<span class="badge badge-expired">Expired (${Math.abs(days)}d ago)</span>` : `<span class="badge badge-pending">${days} days left</span>`;
    return `
      <tr>
        <td><strong>${p.policy_number}</strong></td>
        <td><span class="badge badge-type">${p.type}</span></td>
        <td>${getCustomerName(p.customer_id)}</td>
        <td>${p.end_date}</td>
        <td>${daysLabel}</td>
        <td><span class="badge ${getBadgeClass(p.status)}">${p.status}</span></td>
        <td>
          <div class="action-btns">
            <button class="btn btn-sm btn-outline" onclick="sendRenewalReminder(${p.id})" title="Send Reminder"><i class="fa-solid fa-bell"></i> Remind</button>
            <button class="btn btn-sm btn-primary" onclick="renewPolicy(${p.id})"><i class="fa-solid fa-rotate"></i> Renew</button>
          </div>
        </td>
      </tr>
    `;
  }).join('') || '<tr><td colspan="7">No policies in this renewal window.</td></tr>';
}

window.sendRenewalReminder = function (id) {
  const p = state.policies.find(x => x.id === id);
  if (!p) return;
  addNotification(`Renewal reminder sent to ${getCustomerName(p.customer_id)} for ${p.policy_number}.`, 'warning');
};

window.renewPolicy = function (id) {
  const p = state.policies.find(x => x.id === id);
  if (!p) return;
  const end = new Date(p.end_date);
  end.setFullYear(end.getFullYear() + 1);
  p.end_date = end.toISOString().split('T')[0];
  p.status = 'Renewed';
  saveState();
  renderAll();
  addNotification(`Policy ${p.policy_number} renewed until ${p.end_date}.`, 'success');
};

// =========================================================
// 8. REPORTS & CSV EXPORT
// =========================================================
function renderReports() {
  const totalClaims = state.claims.length;
  const settledClaims = state.claims.filter(c => c.status === 'Settled');
  const ratio = totalClaims ? Math.round((settledClaims.length / totalClaims) * 100) : 0;
  const settledAmount = settledClaims.reduce((s, c) => s + Number(c.amount), 0);

  const rankedAgents = [...state.agents].map(a => ({ ...a, ...getAgentStats(a) })).sort((a, b) => b.earnedCommission - a.earnedCommission);

  document.getElementById('repSettlementRatio').textContent = `${ratio}%`;
  document.getElementById('repSettledAmount').textContent = formatCurrency(settledAmount);
  document.getElementById('repTopAgent').textContent = rankedAgents[0]?.name || '—';

  document.getElementById('agentLeaderboardBody').innerHTML = rankedAgents.map((a, idx) => `
    <tr>
      <td>#${idx + 1}</td>
      <td><strong>${a.name}</strong></td>
      <td>${a.policies_sold}</td>
      <td>${formatCurrency(a.totalPremium)}</td>
      <td><strong class="text-green">${formatCurrency(a.earnedCommission)}</strong></td>
    </tr>
  `).join('');
}

function downloadCSV(filename, rows) {
  if (!rows.length) return showToast('No data to export.', 'warning');
  const headers = Object.keys(rows[0]);
  const csv = [
    headers.join(','),
    ...rows.map(r => headers.map(h => `"${String(r[h] ?? '').replace(/"/g, '""')}"`).join(','))
  ].join('\n');

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
  showToast(`Exported ${filename}`, 'success');
}

// =========================================================
// MODALS & FORM SUBMISSIONS
// =========================================================
function openModal(id) {
  document.getElementById(id).classList.remove('hidden');
}

function closeModal(id) {
  document.getElementById(id).classList.add('hidden');
}

function initModals() {
  document.querySelectorAll('.close-modal').forEach(btn => {
    btn.addEventListener('click', () => closeModal(btn.dataset.close));
  });

  document.getElementById('addPolicyBtn').addEventListener('click', () => {
    populatePolicyDropdowns();
    document.getElementById('policyForm').reset();
    document.getElementById('policyId').value = '';
    document.getElementById('policyModalTitle').textContent = 'Add New Policy';
    document.getElementById('policyNumber').value = generatePolicyNumber();
    document.getElementById('policyStart').value = new Date().toISOString().split('T')[0];
    openModal('policyModal');
  });

  document.getElementById('addClaimBtn').addEventListener('click', () => {
    document.getElementById('claimForm').reset();
    document.getElementById('claimId').value = '';
    document.getElementById('claimModalTitle').textContent = 'File New Claim';
    const next = state.claims.length ? Math.max(...state.claims.map(c => c.id)) + 1 : 1;
    document.getElementById('claimNumber').value = `CLM-2026-${String(next).padStart(3, '0')}`;
    document.getElementById('claimPolicy').innerHTML = state.policies.map(p => `<option value="${p.id}">${p.policy_number} (${p.type})</option>`).join('');
    document.getElementById('claimDateFiled').value = new Date().toISOString().split('T')[0];
    openModal('claimModal');
  });

  document.getElementById('addCustomerBtn').addEventListener('click', () => {
    document.getElementById('customerForm').reset();
    document.getElementById('customerId').value = '';
    document.getElementById('customerModalTitle').textContent = 'Add Customer';
    openModal('customerModal');
  });

  document.getElementById('addAgentBtn').addEventListener('click', () => {
    document.getElementById('agentForm').reset();
    document.getElementById('agentId').value = '';
    document.getElementById('agentModalTitle').textContent = 'Add Agent';
    openModal('agentModal');
  });
}

function initForms() {
  // Policy Form
  document.getElementById('policyForm').addEventListener('submit', e => {
    e.preventDefault();
    const id = document.getElementById('policyId').value;
    const payload = {
      id: id ? Number(id) : Date.now(),
      policy_number: document.getElementById('policyNumber').value,
      type: document.getElementById('policyType').value,
      customer_id: Number(document.getElementById('policyCustomer').value),
      agent_id: Number(document.getElementById('policyAgent').value),
      coverage_amount: Number(document.getElementById('policyCoverage').value),
      premium: Number(document.getElementById('policyPremium').value),
      start_date: document.getElementById('policyStart').value,
      end_date: document.getElementById('policyEnd').value,
      status: document.getElementById('policyStatus').value
    };
    if (id) {
      const idx = state.policies.findIndex(p => p.id === Number(id));
      state.policies[idx] = payload;
    } else {
      state.policies.push(payload);
    }
    saveState();
    closeModal('policyModal');
    renderAll();
    showToast(`Policy ${payload.policy_number} saved.`, 'success');
  });

  // Payment Form
  document.getElementById('paymentForm').addEventListener('submit', e => {
    e.preventDefault();
    const policyId = Number(document.getElementById('payPolicyId').value);
    const p = state.policies.find(x => x.id === policyId);
    const method = document.getElementById('payMethod').value;
    state.payments.push({ id: Date.now(), policy_id: policyId, amount: p.premium, method, date: new Date().toISOString() });
    if (p.status === 'Pending') p.status = 'Active';
    saveState();
    closeModal('paymentModal');
    renderAll();
    addNotification(`Payment of ${formatCurrency(p.premium)} received for ${p.policy_number} via ${method}.`, 'success');
  });

  // Claim Form
  document.getElementById('claimForm').addEventListener('submit', e => {
    e.preventDefault();
    const id = document.getElementById('claimId').value;
    const status = document.getElementById('claimStatus').value;
    const existing = id ? state.claims.find(c => c.id === Number(id)) : null;
    const payload = {
      id: id ? Number(id) : Date.now(),
      claim_number: document.getElementById('claimNumber').value,
      policy_id: Number(document.getElementById('claimPolicy').value),
      amount: Number(document.getElementById('claimAmount').value),
      date_filed: document.getElementById('claimDateFiled').value,
      status,
      description: document.getElementById('claimDescription').value.trim(),
      date_settled: status === 'Settled' ? (existing?.date_settled || new Date().toISOString().split('T')[0]) : ''
    };
    if (id) {
      const idx = state.claims.findIndex(c => c.id === Number(id));
      state.claims[idx] = payload;
    } else {
      state.claims.push(payload);
    }
    saveState();
    closeModal('claimModal');
    renderAll();
    addNotification(`Claim ${payload.claim_number} updated to "${payload.status}".`, 'success');
  });

  // Customer Form
  document.getElementById('customerForm').addEventListener('submit', e => {
    e.preventDefault();
    const id = document.getElementById('customerId').value;
    const payload = {
      id: id ? Number(id) : (state.customers.length ? Math.max(...state.customers.map(c => c.id)) + 1 : 1),
      name: document.getElementById('customerName').value.trim(),
      email: document.getElementById('customerEmail').value.trim(),
      phone: document.getElementById('customerPhone').value.trim(),
      dob: document.getElementById('customerDob').value,
      address: document.getElementById('customerAddress').value.trim(),
      policies_count: 0
    };
    if (id) {
      const idx = state.customers.findIndex(c => c.id === Number(id));
      state.customers[idx] = payload;
    } else {
      state.customers.push(payload);
    }
    saveState();
    closeModal('customerModal');
    renderAll();
    showToast(`Customer ${payload.name} saved.`, 'success');
  });

  // Agent Form
  document.getElementById('agentForm').addEventListener('submit', e => {
    e.preventDefault();
    const id = document.getElementById('agentId').value;
    const payload = {
      id: id ? Number(id) : (state.agents.length ? Math.max(...state.agents.map(a => a.id)) + 1 : 1),
      name: document.getElementById('agentName').value.trim(),
      email: document.getElementById('agentEmail').value.trim(),
      phone: document.getElementById('agentPhone').value.trim(),
      commission_rate: Number(document.getElementById('agentCommission').value),
      policies_sold: 0
    };
    if (id) {
      const idx = state.agents.findIndex(a => a.id === Number(id));
      state.agents[idx] = payload;
    } else {
      state.agents.push(payload);
    }
    saveState();
    closeModal('agentModal');
    renderAll();
    showToast(`Agent ${payload.name} saved.`, 'success');
  });

  // Premium Calculator
  document.getElementById('premiumCalcForm').addEventListener('submit', e => {
    e.preventDefault();
    calculatePremiumQuote();
  });
  calculatePremiumQuote();

  document.getElementById('createPolicyFromQuoteBtn').addEventListener('click', () => {
    if (!lastQuote) calculatePremiumQuote();
    populatePolicyDropdowns();
    document.getElementById('policyForm').reset();
    document.getElementById('policyId').value = '';
    document.getElementById('policyModalTitle').textContent = 'Create Policy from Quote';
    document.getElementById('policyNumber').value = generatePolicyNumber();
    document.getElementById('policyType').value = lastQuote.type;
    document.getElementById('policyCoverage').value = lastQuote.coverage;
    document.getElementById('policyPremium').value = lastQuote.annual;
    const start = new Date();
    const end = new Date();
    end.setFullYear(end.getFullYear() + lastQuote.term);
    document.getElementById('policyStart').value = start.toISOString().split('T')[0];
    document.getElementById('policyEnd').value = end.toISOString().split('T')[0];
    openModal('policyModal');
  });
}

function initFiltersAndExports() {
  ['policySearchInput', 'policyTypeFilter', 'policyStatusFilter'].forEach(id => {
    document.getElementById(id).addEventListener('input', renderPolicies);
  });
  ['claimSearchInput', 'claimStatusFilter'].forEach(id => {
    document.getElementById(id).addEventListener('input', renderClaims);
  });
  document.getElementById('customerSearchInput').addEventListener('input', renderCustomers);
  document.getElementById('agentSearchInput').addEventListener('input', renderAgents);
  document.getElementById('renewalWindowFilter').addEventListener('change', renderRenewals);

  document.getElementById('exportPoliciesCsvBtn').addEventListener('click', () => downloadCSV('policies.csv', state.policies));
  document.getElementById('exportClaimsCsvBtn').addEventListener('click', () => downloadCSV('claims.csv', state.claims));
  document.getElementById('exportAgentsCsvBtn').addEventListener('click', () => {
    const rows = state.agents.map(a => ({ ...a, ...getAgentStats(a) }));
    downloadCSV('agents.csv', rows);
  });
  document.getElementById('printReportBtn').addEventListener('click', () => window.print());
}
