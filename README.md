# Employee Management System

A lightweight, browser-based web application for managing employee records. Built with vanilla HTML, CSS, and JavaScript — no backend or installation required.

![HTML](https://img.shields.io/badge/HTML-5-E34F26?logo=html5&logoColor=white)
![CSS](https://img.shields.io/badge/CSS-3-1572B6?logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES6+-F7DF1E?logo=javascript&logoColor=black)

## Overview

Employee Management System (EMS) helps organizations track workforce information through a clean, modern dashboard. All data is stored locally in your browser using `localStorage`, so the app works offline and requires no server setup.

## Features

### Dashboard
- Total employees, active count, and department overview
- Average salary across all records
- Visual breakdown of employees by department
- Recent hire activity

### Employee Management
- **Create** new employee records
- **Read** and browse all employees in a searchable table
- **Update** existing employee details
- **Delete** records with confirmation

### Search & Filters
- Search by name, employee ID, email, or job title
- Filter by department and employment status
- Real-time table updates

### Employee Fields
| Field | Description |
|-------|-------------|
| Employee ID | Unique identifier (e.g. `EMP-2026-001`) |
| Full Name | Employee's full name |
| Email | Work email address |
| Phone | Optional phone number |
| Department | Team or business unit |
| Job Title | Role or position |
| Salary | Annual salary in USD |
| Hire Date | Date of joining |
| Status | Active, On Leave, or Terminated |

## Tech Stack

- **HTML5** — Semantic structure
- **CSS3** — Responsive dark-theme UI with CSS Grid & Flexbox
- **JavaScript (ES6+)** — Application logic and DOM manipulation
- **localStorage** — Client-side data persistence
- **Google Fonts (Inter)** — Typography

## Getting Started

### Prerequisites

- Any modern web browser (Chrome, Firefox, Edge, Safari)
- No Node.js, Python, or server required

### Installation

1. **Open the app**

   **Option A — Double-click**
   - Open the project folder and double-click `index.html`

   **Option B — Google Chrome**
   ```bash
   start chrome "file:///C:/path/to/employee-management-system/index.html"
   ```

   **Option C — Drag & drop**
   - Drag `index.html` into an open browser window

That's it — the app loads immediately with sample data on first run.

## Usage

1. **Dashboard** — View workforce statistics and recent hires from the sidebar
2. **Add Employee** — Click **+ Add Employee** in the top bar to open the form
3. **Employees** — Switch to the Employees view to browse, search, and filter records
4. **Edit** — Click **Edit** on any row to update an employee
5. **Delete** — Click **Delete** and confirm to remove a record

> **Note:** Data is saved automatically in your browser. Clearing browser data will remove stored records.

## Project Structure

```
employee-management-system/
├── index.html          # Main application page
├── css/
│   └── styles.css      # Styles and responsive layout
├── js/
│   └── app.js          # App logic, CRUD, and storage
└── README.md
```

## Browser Support

| Browser | Supported |
|---------|-----------|
| Chrome  | ✅ |
| Firefox | ✅ |
| Edge    | ✅ |
| Safari  | ✅ |

## Sample Data

On first launch, the app preloads three sample employees so you can explore the dashboard and table views immediately. Once you add or edit records, your data replaces the defaults.

## License

This project is open source and available under the MIT License.
