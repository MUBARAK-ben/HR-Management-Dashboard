const DEFAULT_EMPLOYEES = [
  {
    id: "EMP-101",
    name: "Aisha Mohammed",
    role: "Front-End Engineer",
    department: "Engineering",
    manager: "Tunde Bakare",
    email: "aisha.m@peoplepulse.ng",
    phone: "0803 771 2044",
    startDate: "2024-03-10",
    status: "Active"
  },
  {
    id: "EMP-102",
    name: "Usman Danladi",
    role: "Senior Instructor & Curriculum Lead",
    department: "Academic & Training",
    manager: "Hajiya Zainab Bello",
    email: "usman.d@peoplepulse.ng",
    phone: "0814 902 6618",
    startDate: "2023-09-01",
    status: "On Leave"
  },
  {
    id: "EMP-103",
    name: "Chidinma Okafor",
    role: "Operations Coordinator",
    department: "Operations",
    manager: "Tunde Bakare",
    email: "chidinma.o@peoplepulse.ng",
    phone: "0708 334 9120",
    startDate: "2025-01-15",
    status: "Active"
  },
  {
    id: "EMP-104",
    name: "Yusuf Kabir",
    role: "IT & Network Support Specialist",
    department: "Support",
    manager: "Tunde Bakare",
    email: "yusuf.k@peoplepulse.ng",
    phone: "0902 558 1409",
    startDate: "2025-06-02",
    status: "Active"
  }
];

const DEFAULT_LEAVES = [
  {
    leaveId: "LV-201",
    empId: "EMP-102",
    empName: "Usman Danladi",
    type: "Study / Exam",
    startDate: "2026-11-20",
    endDate: "2026-11-27",
    days: 8,
    reason: "Academic research presentation & exam schedule",
    status: "Approved"
  },
  {
    leaveId: "LV-202",
    empId: "EMP-101",
    empName: "Aisha Mohammed",
    type: "Annual",
    startDate: "2026-12-03",
    endDate: "2026-12-08",
    days: 6,
    reason: "End-of-year family visit",
    status: "Pending"
  },
  {
    leaveId: "LV-203",
    empId: "EMP-103",
    empName: "Chidinma Okafor",
    type: "Sick",
    startDate: "2026-11-24",
    endDate: "2026-11-25",
    days: 2,
    reason: "Dental appointment & recovery",
    status: "Pending"
  }
];

const DEFAULT_REVIEWS = [
  {
    revId: "REV-501",
    empId: "EMP-101",
    empName: "Aisha Mohammed",
    role: "Front-End Engineer",
    cycle: "Q3 / Q4 2026",
    rating: 4.8,
    summary: "Consistent delivery of modular UI components with strong attention to layout accessibility.",
    actionPlan: "Lead front-end code reviews and mentor junior UI contributors."
  },
  {
    revId: "REV-502",
    empId: "EMP-102",
    empName: "Usman Danladi",
    role: "Senior Instructor & Curriculum Lead",
    cycle: "Q3 / Q4 2026",
    rating: 4.6,
    summary: "High learner engagement across cohorts and thorough lesson structuring.",
    actionPlan: "Publish updated assessment rubrics for the new term."
  }
];

let employees = JSON.parse(localStorage.getItem("pp_employees") || "null") || structuredClone(DEFAULT_EMPLOYEES);
let leaves = JSON.parse(localStorage.getItem("pp_leaves") || "null") || structuredClone(DEFAULT_LEAVES);
let reviews = JSON.parse(localStorage.getItem("pp_reviews") || "null") || structuredClone(DEFAULT_REVIEWS);

function saveHrState() {
  localStorage.setItem("pp_employees", JSON.stringify(employees));
  localStorage.setItem("pp_leaves", JSON.stringify(leaves));
  localStorage.setItem("pp_reviews", JSON.stringify(reviews));
}

function calcDaysBetween(startStr, endStr) {
  const s = new Date(startStr);
  const e = new Date(endStr);
  const diff = Math.round((e - s) / (1000 * 60 * 60 * 24)) + 1;
  return diff > 0 ? diff : 1;
}

// View Navigation
const VIEW_META = {
  employees: {
    title: "Employee Directory",
    subtitle: "Manage staff profiles, departments, reporting lines, and availability."
  },
  leave: {
    title: "Leave Requests & Approvals",
    subtitle: "Review time-off requests, verify durations, and approve or decline leave."
  },
  performance: {
    title: "Performance Reviews",
    subtitle: "Track evaluation ratings, feedback notes, and growth action items."
  }
};

function switchView(viewName) {
  document.querySelectorAll(".nav-btn").forEach((b) => b.classList.toggle("active", b.dataset.view === viewName));
  document.querySelectorAll(".view-panel").forEach((p) => p.classList.toggle("hidden", p.id !== `view-${viewName}`));
  document.getElementById("viewTitle").textContent = VIEW_META[viewName].title;
  document.getElementById("viewSubtitle").textContent = VIEW_META[viewName].subtitle;
}

document.querySelectorAll(".nav-btn").forEach((btn) => {
  btn.addEventListener("click", () => switchView(btn.dataset.view));
});

// KPIs
function updateHrKpis() {
  const activeCount = employees.filter((e) => e.status === "Active").length;
  const onLeaveCount = employees.filter((e) => e.status === "On Leave").length;
  const pendingLeaves = leaves.filter((l) => l.status === "Pending").length;
  const avgRating = reviews.length
    ? (reviews.reduce((sum, r) => sum + Number(r.rating || 0), 0) / reviews.length).toFixed(1)
    : "0.0";

  document.getElementById("kpiHeadcount").textContent = employees.length;
  document.getElementById("kpiActiveCount").textContent = `${activeCount} active staff`;
  document.getElementById("navEmpCount").textContent = employees.length;

  document.getElementById("kpiPendingLeave").textContent = pendingLeaves;
  document.getElementById("kpiOnLeaveCount").textContent = `${onLeaveCount} currently on leave`;
  document.getElementById("navLeaveCount").textContent = leaves.length;

  document.getElementById("kpiAvgRating").textContent = `${avgRating} / 5`;
  document.getElementById("kpiReviewsCount").textContent = reviews.length;
  document.getElementById("navPerfCount").textContent = reviews.length;
}

// Render Employees
function renderEmployees() {
  const deptFilter = document.getElementById("empDeptFilter").value;
  const statusFilter = document.getElementById("empStatusFilter").value;
  const q = document.getElementById("empSearchInput").value.trim().toLowerCase();

  const filtered = employees.filter((e) => {
    const matchDept = deptFilter === "all" || e.department === deptFilter;
    const matchStatus = statusFilter === "all" || e.status === statusFilter;
    const matchQ =
      !q ||
      e.name.toLowerCase().includes(q) ||
      e.id.toLowerCase().includes(q) ||
      e.role.toLowerCase().includes(q) ||
      e.email.toLowerCase().includes(q);
    return matchDept && matchStatus && matchQ;
  });

  document.getElementById("employeesTableBody").innerHTML = filtered
    .map((e) => {
      const statusCls = "badge-" + e.status.replace(/\s+/g, "-");
      return `
        <tr>
          <td><strong>${e.id}</strong></td>
          <td><strong>${e.name}</strong><br><small class="muted-text">${e.email}</small></td>
          <td>${e.role}<br><small class="muted-text">${e.department}</small></td>
          <td>${e.manager}</td>
          <td><span class="badge ${statusCls}">${e.status}</span></td>
          <td><button type="button" class="btn btn-outline btn-sm" data-view-emp="${e.id}">View Profile</button></td>
        </tr>
      `;
    })
    .join("");
}

// Render Leave Requests
function renderLeaves() {
  const statusFilter = document.getElementById("leaveStatusFilter").value;
  const typeFilter = document.getElementById("leaveTypeFilter").value;

  const filtered = leaves.filter((l) => {
    const matchStatus = statusFilter === "all" || l.status === statusFilter;
    const matchType = typeFilter === "all" || l.type === typeFilter;
    return matchStatus && matchType;
  });

  document.getElementById("leaveTableBody").innerHTML = filtered
    .map((l) => {
      const isPending = l.status === "Pending";
      return `
        <tr>
          <td><strong>${l.leaveId}</strong></td>
          <td><strong>${l.empName}</strong><br><small class="muted-text">${l.empId}</small></td>
          <td>${l.type}</td>
          <td>${l.startDate} &rarr; ${l.endDate}<br><small class="muted-text">${l.days} day(s)</small></td>
          <td>${l.reason}</td>
          <td><span class="badge badge-${l.status}">${l.status}</span></td>
          <td>
            ${
              isPending
                ? `
                  <button type="button" class="btn btn-accent btn-sm" data-leave-decision="${l.leaveId}" data-decision="Approved">Approve</button>
                  <button type="button" class="btn btn-outline btn-sm" data-leave-decision="${l.leaveId}" data-decision="Declined">Decline</button>
                `
                : `<span class="muted-text">Reviewed</span>`
            }
          </td>
        </tr>
      `;
    })
    .join("");
}

// Render Performance Reviews
function renderPerformance() {
  const q = document.getElementById("perfSearchInput").value.trim().toLowerCase();

  const filtered = reviews.filter(
    (r) =>
      !q ||
      r.empName.toLowerCase().includes(q) ||
      r.role.toLowerCase().includes(q) ||
      r.cycle.toLowerCase().includes(q) ||
      r.summary.toLowerCase().includes(q)
  );

  document.getElementById("performanceList").innerHTML = filtered.length
    ? filtered
        .map(
          (r) => `
          <article class="review-card">
            <div style="display:flex;justify-content:space-between;align-items:center">
              <span class="badge badge-rating">${Number(r.rating).toFixed(1)} / 5.0</span>
              <span class="muted-text">${r.cycle}</span>
            </div>
            <div>
              <h3 style="font-size:1.06rem">${r.empName}</h3>
              <div class="muted-text">${r.role} (${r.revId})</div>
            </div>
            <p style="font-size:0.88rem">${r.summary}</p>
            <p class="muted-text"><strong>Action Plan:</strong> ${r.actionPlan}</p>
          </article>
        `
        )
        .join("")
    : `<p class="muted-text">No performance reviews match your filter.</p>`;
}

// Modals
const hrModal = document.getElementById("hrModal");
function openHrModal(title, html) {
  document.getElementById("hrModalTitle").textContent = title;
  document.getElementById("hrModalBody").innerHTML = html;
  hrModal.classList.remove("hidden");
}

function closeHrModal() {
  hrModal.classList.add("hidden");
}

document.getElementById("closeHrModalBtn").addEventListener("click", closeHrModal);
hrModal.addEventListener("click", (e) => {
  if (e.target === hrModal) closeHrModal();
});

// Add Employee Modal
function openAddEmployeeModal() {
  openHrModal(
    "Add New Employee",
    `
      <form id="addEmployeeForm" class="form-stack">
        <div class="field">
          <label>Full Name *</label>
          <input type="text" name="name" placeholder="e.g. Halima Sadiq" required />
        </div>
        <div class="form-row-2">
          <div class="field">
            <label>Job Role *</label>
            <input type="text" name="role" placeholder="e.g. Operations Analyst" required />
          </div>
          <div class="field">
            <label>Department</label>
            <select name="department">
              <option value="Engineering">Engineering</option>
              <option value="Operations">Operations</option>
              <option value="Academic & Training">Academic &amp; Training</option>
              <option value="Support">Support</option>
            </select>
          </div>
        </div>
        <div class="form-row-2">
          <div class="field">
            <label>Work Email *</label>
            <input type="email" name="email" placeholder="name@peoplepulse.ng" required />
          </div>
          <div class="field">
            <label>Phone *</label>
            <input type="tel" name="phone" placeholder="0803 000 0000" required />
          </div>
        </div>
        <div class="form-row-2">
          <div class="field">
            <label>Reporting Manager *</label>
            <input type="text" name="manager" value="Tunde Bakare" required />
          </div>
          <div class="field">
            <label>Start Date *</label>
            <input type="date" name="startDate" value="${new Date().toISOString().slice(0, 10)}" required />
          </div>
        </div>
        <button type="submit" class="btn btn-primary btn-block">Save Employee Profile</button>
      </form>
    `
  );

  document.getElementById("addEmployeeForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    employees.unshift({
      id: "EMP-" + (101 + employees.length),
      name: fd.get("name").trim(),
      role: fd.get("role").trim(),
      department: fd.get("department"),
      manager: fd.get("manager").trim(),
      email: fd.get("email").trim(),
      phone: fd.get("phone").trim(),
      startDate: fd.get("startDate"),
      status: "Active"
    });
    saveHrState();
    closeHrModal();
    refreshHr();
  });
}

// Request Leave Modal
function openRequestLeaveModal() {
  if (!employees.length) return;
  const today = new Date().toISOString().slice(0, 10);

  openHrModal(
    "Submit Leave Request",
    `
      <form id="requestLeaveForm" class="form-stack">
        <div class="field">
          <label>Employee</label>
          <select name="empId">
            ${employees.map((e) => `<option value="${e.id}">${e.name} (${e.id} — ${e.department})</option>`).join("")}
          </select>
        </div>
        <div class="field">
          <label>Leave Type</label>
          <select name="type">
            <option value="Annual">Annual</option>
            <option value="Sick">Sick</option>
            <option value="Study / Exam">Study / Exam</option>
            <option value="Emergency">Emergency</option>
          </select>
        </div>
        <div class="form-row-2">
          <div class="field">
            <label>Start Date *</label>
            <input type="date" name="startDate" value="${today}" required />
          </div>
          <div class="field">
            <label>End Date *</label>
            <input type="date" name="endDate" value="${today}" required />
          </div>
        </div>
        <div class="field">
          <label>Reason *</label>
          <textarea name="reason" rows="2" placeholder="Brief reason for leave..." required></textarea>
        </div>
        <button type="submit" class="btn btn-accent btn-block">Submit Leave Request</button>
      </form>
    `
  );

  document.getElementById("requestLeaveForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const emp = employees.find((item) => item.id === fd.get("empId"));
    if (!emp) return;

    const startDate = fd.get("startDate");
    const endDate = fd.get("endDate");

    leaves.unshift({
      leaveId: "LV-" + Math.floor(300 + Math.random() * 699),
      empId: emp.id,
      empName: emp.name,
      type: fd.get("type"),
      startDate,
      endDate,
      days: calcDaysBetween(startDate, endDate),
      reason: fd.get("reason").trim(),
      status: "Pending"
    });

    saveHrState();
    closeHrModal();
    refreshHr();
  });
}

// Log Performance Review Modal
function openNewReviewModal() {
  if (!employees.length) return;
  openHrModal(
    "Log Performance Review",
    `
      <form id="newReviewForm" class="form-stack">
        <div class="field">
          <label>Employee</label>
          <select name="empId">
            ${employees.map((e) => `<option value="${e.id}">${e.name} — ${e.role}</option>`).join("")}
          </select>
        </div>
        <div class="form-row-2">
          <div class="field">
            <label>Review Cycle *</label>
            <input type="text" name="cycle" value="Q4 2026" required />
          </div>
          <div class="field">
            <label>Rating (1.0 – 5.0) *</label>
            <input type="number" name="rating" min="1" max="5" step="0.1" value="4.5" required />
          </div>
        </div>
        <div class="field">
          <label>Evaluation Summary *</label>
          <textarea name="summary" rows="2" placeholder="Key accomplishments and strengths..." required></textarea>
        </div>
        <div class="field">
          <label>Next Action Plan *</label>
          <input type="text" name="actionPlan" placeholder="Goals or coaching for next cycle" required />
        </div>
        <button type="submit" class="btn btn-accent btn-block">Save Review</button>
      </form>
    `
  );

  document.getElementById("newReviewForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const emp = employees.find((item) => item.id === fd.get("empId"));
    if (!emp) return;

    reviews.unshift({
      revId: "REV-" + Math.floor(600 + Math.random() * 399),
      empId: emp.id,
      empName: emp.name,
      role: emp.role,
      cycle: fd.get("cycle").trim(),
      rating: Number(fd.get("rating")),
      summary: fd.get("summary").trim(),
      actionPlan: fd.get("actionPlan").trim()
    });

    saveHrState();
    closeHrModal();
    refreshHr();
  });
}

// Employee Profile Modal
function openEmployeeProfileModal(empId) {
  const emp = employees.find((e) => e.id === empId);
  if (!emp) return;

  const empLeaves = leaves.filter((l) => l.empId === emp.id);
  const empReviews = reviews.filter((r) => r.empId === emp.id);

  openHrModal(
    `${emp.name} (${emp.id})`,
    `
      <div class="form-stack">
        <p><strong>Role:</strong> ${emp.role} &bull; <strong>Department:</strong> ${emp.department}</p>
        <p><strong>Manager:</strong> ${emp.manager} &bull; <strong>Start Date:</strong> ${emp.startDate}</p>
        <p><strong>Contact:</strong> ${emp.email} &bull; ${emp.phone}</p>
        <p><strong>Current Status:</strong> <span class="badge badge-${emp.status.replace(/\s+/g, "-")}">${emp.status}</span></p>
        <p class="muted-text"><strong>Leave Records:</strong> ${empLeaves.length} &bull; <strong>Performance Reviews:</strong> ${empReviews.length}</p>
      </div>
    `
  );
}

// Event Listeners
document.getElementById("openAddEmployeeBtn").addEventListener("click", openAddEmployeeModal);
document.getElementById("openRequestLeaveBtn").addEventListener("click", openRequestLeaveModal);
document.getElementById("quickRequestLeaveBtn").addEventListener("click", openRequestLeaveModal);
document.getElementById("openNewReviewBtn").addEventListener("click", openNewReviewModal);

document.addEventListener("click", (e) => {
  const profBtn = e.target.closest("[data-view-emp]");
  if (profBtn) {
    openEmployeeProfileModal(profBtn.dataset.viewEmp);
    return;
  }

  const decBtn = e.target.closest("[data-leave-decision]");
  if (decBtn) {
    const lv = leaves.find((item) => item.leaveId === decBtn.dataset.leaveDecision);
    if (!lv) return;
    const decision = decBtn.dataset.decision;
    lv.status = decision;

    const emp = employees.find((item) => item.id === lv.empId);
    if (emp && decision === "Approved") {
      emp.status = "On Leave";
    }

    saveHrState();
    refreshHr();
  }
});

["empDeptFilter", "empStatusFilter", "empSearchInput"].forEach((id) => {
  document.getElementById(id).addEventListener("input", renderEmployees);
  document.getElementById(id).addEventListener("change", renderEmployees);
});

["leaveStatusFilter", "leaveTypeFilter"].forEach((id) => {
  document.getElementById(id).addEventListener("change", renderLeaves);
});

document.getElementById("perfSearchInput").addEventListener("input", renderPerformance);

document.getElementById("resetHrDemoBtn").addEventListener("click", () => {
  employees = structuredClone(DEFAULT_EMPLOYEES);
  leaves = structuredClone(DEFAULT_LEAVES);
  reviews = structuredClone(DEFAULT_REVIEWS);
  saveHrState();
  refreshHr();
});

function refreshHr() {
  updateHrKpis();
  renderEmployees();
  renderLeaves();
  renderPerformance();
}

refreshHr();