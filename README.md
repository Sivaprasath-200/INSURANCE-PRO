# InsurancePro — Insurance Management System

**Data Alcott Systems Free Web Development Internship**  
- **Task ID:** `WD-INS-001`  
- **Student Code:** `DAS017680`  
- **Company:** Data Alcott Systems  
- **Mandatory Task Link:** https://www.freeinternships.in/blog/

---

## Project Overview
**InsurancePro** is a complete, responsive, pure-frontend Insurance Management System built with HTML5, CSS3, and Vanilla JavaScript (ES6+). It enables insurance administrators and managers to handle policies, claims, customers, agents, commissions, premium calculations, policy renewals, and analytics reports—all persisted automatically in `localStorage`.

## Key Features
1. **Simulated Authentication:** Login, Register, and 1-Click Demo Admin Login.
2. **Executive Dashboard:** Dynamic KPI cards, Chart.js Policy Distribution Doughnut & Claims Status Bar charts, recent snapshots, and renewal alert strip.
3. **Policy Management (CRUD):** Create, Edit, Delete, Search, and Filter policies with auto-generated `POL-2026-XXX` IDs and a simulated **Pay Premium** modal.
4. **Claims Management & Tracking:** File/edit/delete claims (`CLM-2026-XXX`), visual **Claim Status Timeline** (`Filed` → `Under Review` → `Approved` → `Settled` / `Rejected`), automatic settlement date logging, and notifications.
5. **Customer Directory:** Full CRUD with clickable **Customer Profile** modal showing linked policies and claim history.
6. **Agent Management & Commissions:** Automatic calculation of **Total Premium Sold** and **Earned Commission** per agent.
7. **Interactive Premium Calculator:** Itemized quote breakdown (base premium, age/risk loading, term discount, 18% GST) with 1-click **Create Policy from Quote**.
8. **Policy Renewal Tracking:** 30/90-day expiry & expired tracking, simulated renewal reminders, and 1-click **Renew Policy** (+1 year).
9. **Reports & Analytics:** Settlement ratio, revenue by type chart, agent leaderboard, **Export to CSV**, and **Print / Save as PDF**.
10. **Dark Mode & Responsive UI:** Full `[data-theme="dark"]` support, collapsible sidebar, and mobile hamburger menu.

## Tech Stack
- **Frontend:** HTML5, CSS3 (CSS Variables, Flexbox/Grid), Vanilla JavaScript (ES6+)
- **Libraries (CDN):** Font Awesome 6, Chart.js 4
- **Storage:** Browser `localStorage`

## Folder Structure
```text
├── index.html          # Semantic HTML5 structure for all 9 modules & modals
├── style.css           # Modern CSS3, dark mode, responsive & print styles
├── script.js           # Modular ES6+ state, CRUD, charts, calculator & exports
├── README.md           # Project documentation
└── PROJECT_REPORT.md   # 1-2 page internship project report
```

## Setup Instructions
1. Clone or download this repository.
2. Open `index.html` directly in any modern web browser (no build tools or backend required).
3. Click **1-Click Demo Login (Admin)** to explore the pre-populated dataset immediately.

## Submission Links
- **Live Website URL:** `[Add Live Deployment URL Here]`
- **YouTube Demo URL:** `[Add YouTube Video Demo URL Here]`
- **Screenshots:** `[Add Screenshots / Link Here]`
