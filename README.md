# NEXORA – Community OS

### A Unified Community Management & Developer Growth Platform

<p align="center">
  <strong>Learn. Build. Connect. Grow.</strong>
</p>

NEXORA is a modern Community Operating System designed to manage learning communities, students, mentors, cohorts, assignments, sessions, and developer progress through a unified platform.

The platform aims to bring community management and developer growth tracking into one workspace, helping administrators manage operations, mentors guide students, and students track their learning journey.

---

## Project Overview
<img width="959" height="509" alt="image" src="https://github.com/user-attachments/assets/2a32b33b-fadc-4e7d-a86b-427239214dd2" />
<img width="959" height="508" alt="image" src="https://github.com/user-attachments/assets/4e3327f3-9e8e-4daf-a39d-5554beaf0cf0" />
<img width="959" height="508" alt="image" src="https://github.com/user-attachments/assets/99d74664-e032-4965-a41c-78363a742ae2" />
<img width="955" height="511" alt="image" src="https://github.com/user-attachments/assets/30bfb8b9-d1a1-4e5f-828f-ce2a19c7cc3e" />

---

### BACKEND : In Progress...
```Before 15 January```

---

NEXORA is being developed as a full-stack web application with separate frontend and backend applications.

The platform follows a role-based architecture with three primary user roles:

- **Admin:** Manages the overall community, students, mentors, cohorts, and platform operations.
- **Mentor:** Manages assigned students, cohorts, sessions, assignments, and student performance.
- **Student:** Accesses learning resources, assignments, sessions, coding profiles, and personal progress.

### Key Objectives

- Centralize community and cohort management.
- Simplify student and mentor administration.
- Provide structured assignment and session management.
- Track student learning and coding performance.
- Build a scalable foundation for developer intelligence.
- Provide role-specific dashboards and experiences.

---

## Technology Stack

### Frontend

| Technology | Purpose |
|---|---|
| React | Component-based UI development |
| TypeScript | Type safety and maintainable code |
| Vite | Frontend development and build tooling |
| React Router | Application routing |
| Zustand | Global state management |
| Tailwind CSS | Responsive UI styling |
| Lucide React | Icons |
| Zod | Schema validation |

### Backend

| Technology | Purpose |
|---|---|
| Java | Backend programming language |
| Spring Boot | Backend application framework |
| Spring Web | REST API development |
| Spring Data JPA | Database interaction |
| Hibernate | ORM |
| PostgreSQL | Relational database |
| Maven | Dependency and build management |

*Backend modules and integrations are under development; the listed stack represents the intended backend architecture.*

### Development Tools

- Visual Studio Code
- IntelliJ IDEA
- Git and GitHub
- PostgreSQL
- Postman
- Node.js and npm

---

## Project Architecture

The project maintains separate frontend and backend applications.

```text
NEXORA/
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── app/
│   │   ├── components/
│   │   ├── features/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── stores/
│   │   ├── types/
│   │   └── main.tsx
│   │
│   ├── package.json
│   ├── tsconfig.json
│   └── vite.config.ts
│
├── backend/
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/
│   │   │   └── resources/
│   │   └── test/
│   └── pom.xml
│
└── README.md
```

*The backend directory structure above represents the intended organization. Adjust it to match the actual repository.*

---

## Core Modules & Features

### 1. Admin Module

Administrative workspace for managing the community.

- Admin dashboard.
- Student management.
- Mentor management.
- Cohort creation and management.
- Student and mentor assignment.
- Student details and performance information.
- Administrative navigation.

### 2. Mentor Module

A dedicated workspace for mentors to manage their responsibilities.

- Mentor dashboard.
- My Cohorts.
- My Students.
- Student details.
- Student progress monitoring.
- Session management.
- Assignment creation and management.
- Assignment submission and review workflows.

### 3. Student Module

A dedicated learning workspace for students.

- Student dashboard.
- My Cohorts.
- My Learning.
- Sessions.
- Assignments.
- Coding profile information.
- Student progress.
- Developer performance tracking.

### 4. Developer Intelligence

Planned capabilities for bringing developer activity into one unified experience.

Potential platform integrations:

- GitHub
- LeetCode
- Codeforces
- CodeChef
- HackerRank
- GeeksforGeeks
- LinkedIn

The objective is to provide a unified developer profile with coding activity, achievements, and performance insights.

---

## Current Development Progress

The project is being developed incrementally, with frontend modules and backend integration tracked separately.

| Module | Current status |
|---|---|
| React + Vite setup | Implemented |
| TypeScript configuration | Implemented |
| Role-based dashboard layouts | Implemented |
| Admin frontend modules | In development |
| Student frontend modules | In development |
| Mentor frontend modules | In development |
| Cohort management | In development |
| Assignment management | In development |
| Session management | In development |
| Student performance tracking | In development |
| Spring Boot backend | In development |
| PostgreSQL integration | Pending integration |
| REST API integration | Pending integration |
| Authentication integration | Pending integration |
| End-to-end testing | Pending |
| Production deployment | Pending |

**Latest milestone:** Frontend TypeScript compilation and Vite production build completed successfully. Functional testing has identified demo-account data mapping issues in the Mentor and Student dashboards, which are being addressed.

---

## Getting Started

### Prerequisites

Install the following tools:

- Node.js 20+
- npm
- Java 17 or compatible project-required version
- IntelliJ IDEA
- PostgreSQL
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/NEXORA.git
cd NEXORA
```

Replace `YOUR_USERNAME` with your GitHub username and adjust the repository URL to match your actual repository.

### 2. Frontend Setup

Navigate to the frontend directory:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open the local URL displayed in the terminal, usually:

```text
http://localhost:5173
```

### 3. Frontend Production Build

Run:

```bash
npm run build
```

To preview the production build:

```bash
npm run preview
```

### 4. Backend Setup

Open the backend project in IntelliJ IDEA.

Configure PostgreSQL and the application's database connection in the backend configuration.

Example configuration:

```properties
spring.datasource.url=jdbc:postgresql://localhost:5432/nexora
spring.datasource.username=YOUR_DB_USERNAME
spring.datasource.password=YOUR_DB_PASSWORD

spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true
```

Use environment variables for credentials instead of committing passwords to GitHub.

If the backend uses Maven, run:

```bash
mvn spring-boot:run
```

*Backend commands and database configuration should be adjusted to the actual Spring Boot project configuration.*

---

## Development Approach

NEXORA is being developed with a modular and maintainable architecture.

Key development principles:

- Separation of frontend and backend responsibilities.
- Reusable React components.
- Type-safe application development.
- Centralized state management.
- Role-based routing and access control.
- Schema-based validation.
- REST API-based backend communication.
- Relational database design.
- Scalable feature-based folder organization.

The backend is intended to use annotation-based Spring Boot configuration rather than XML-based configuration.

---

## Roadmap

### Phase 1 – Frontend Foundation
- [x] React and Vite setup
- [x] TypeScript configuration
- [x] Dashboard layouts
- [x] Role-based navigation foundation
- [ ] Complete functional testing

### Phase 2 – Community Management
- [x] Initial student management UI
- [x] Initial mentor management UI
- [x] Initial cohort management UI
- [ ] Complete module integration
- [ ] Validate all CRUD workflows

### Phase 3 – Learning Management
- [x] Initial assignment management UI
- [x] Initial mentor session UI
- [ ] Student assignment workflows
- [ ] Session lifecycle integration
- [ ] Submission and review validation

### Phase 4 – Backend Development
- [ ] Spring Boot application foundation
- [ ] PostgreSQL database integration
- [ ] Entity and repository layers
- [ ] Service and controller layers
- [ ] REST API development
- [ ] Authentication and authorization
- [ ] Frontend-backend integration

### Phase 5 – Developer Intelligence
- [ ] GitHub integration
- [ ] LeetCode integration
- [ ] Competitive programming platform integration
- [ ] Unified developer profiles
- [ ] Performance analytics
- [ ] Leaderboard functionality

### Phase 6 – Deployment
- [ ] Production environment configuration
- [ ] Frontend deployment
- [ ] Backend deployment
- [ ] Database hosting
- [ ] Security review
- [ ] End-to-end testing

---

## Security Considerations

Planned security improvements include:

- Role-based authorization.
- Secure authentication.
- Input validation.
- Environment-based configuration.
- Secure password handling.
- API access protection.
- Database credential protection.

Development preview screens and mock data must not be treated as production authentication or authorization.

---

## Project Status

**Active Development**

NEXORA is currently under active development. The frontend foundation and multiple dashboard modules have been created. Backend implementation, real authentication, database integration, and end-to-end functionality are being developed and validated progressively.

---

## Author

**Rishi Soni**

Software Developer | Full-Stack Development | Java | Spring Boot | React | TypeScript

- GitHub: https://github.com/rishi02soni
- LinkedIn: https://www.linkedin.com/in/rishi-soni-28986923b/

---

## License

This project is currently under development. Licensing information will be added when the project license is finalized.

---

<p align="center">
  <strong>NEXORA – Learn. Build. Connect. Grow.</strong>
</p>

<p align="center">
  Building a connected ecosystem for communities and developer growth.
</p>
