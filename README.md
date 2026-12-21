# NEXORA — Community Operating System

**A unified platform for managing learning communities, cohorts, mentorship, courses, and student progress.**

<p align="center">
  <img src="https://img.shields.io/badge/Status-Active%20Development-blue?style=for-the-badge" />
  <img src="https://img.shields.io/badge/Frontend-React%20%2B%20TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" />
  <img src="https://img.shields.io/badge/Build-Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white" />
  <img src="https://img.shields.io/badge/License-Proprietary-lightgrey?style=for-the-badge" />
</p>

---

## Overview

NEXORA is a modular Community Operating System designed to simplify the management of structured learning communities.

It provides a centralized environment where administrators can manage cohorts, students, mentors, courses, curriculum, assignments, and learning activities through role-oriented dashboards.

The platform focuses on building a scalable foundation for educational communities by organizing operational workflows, reducing administrative overhead, and providing a unified experience for different user roles.

Rather than treating community management as a collection of disconnected tools, NEXORA approaches it as an integrated system with clearly separated functional domains.

## Engineering Objectives

- **Modularity:** Organize the application into independent, maintainable feature domains.
- **Scalability:** Establish an architecture that can evolve as the platform and its user base grow.
- **Type Safety:** Use TypeScript to improve correctness and maintainability.
- **Role-Based Experience:** Separate administrative, student, and mentor workflows.
- **State Management:** Maintain predictable application state and development data persistence.
- **Maintainability:** Use reusable components, shared types, schemas, and service layers.
- **Extensibility:** Prepare the frontend for future backend and API integration.

## Core Features

### 1. Administrative Workspace
- Administrative dashboard and overview.
- Cohort creation and management.
- Student and mentor management.
- Course management and organization.
- Curriculum and module management.
- Lesson creation, editing, and deletion.
- Course and curriculum status management.

### 2. Student Workspace
- Student-oriented dashboard.
- Learning and course-related interfaces.
- Cohort-related workflows.
- Assignment and learning activity interfaces.

### 3. Mentor Workspace
- Mentor-oriented dashboard.
- Mentor management interfaces.
- Session-related workflows.
- Student engagement and learning support interfaces.

### 4. Course & Curriculum Management
- Course creation and management.
- Module-based curriculum organization.
- Lesson management.
- Support for video, article, document, quiz, and external-link lesson types.
- Lesson status management.
- Learning resource organization.
- Lesson duration and ordering.

### 5. Application Architecture
- Role-oriented route organization.
- Protected route infrastructure.
- Reusable UI components.
- Feature-based code organization.
- Centralized state management.
- Schema-based form validation.

---

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, TypeScript |
| Build Tool | Vite |
| Styling | Tailwind CSS |
| UI Components | shadcn/ui |
| Icons | Lucide React |
| Routing | React Router |
| State Management | Zustand |
| Form Management | React Hook Form |
| Validation | Zod |
| Development Tools | VS Code, ESLint, Git |

### Planned Backend Stack

| Layer | Planned Technology |
|---|---|
| Backend | Java, Spring Boot |
| Database | PostgreSQL |
| API Architecture | REST APIs |
| Authentication | Backend-integrated authentication and authorization |
| Deployment | Cloud-based frontend and backend hosting |

*The backend stack represents the planned architecture and is not yet connected to the current frontend implementation.*

---

## System Architecture

NEXORA follows a feature-oriented frontend architecture.

```text
                 NEXORA APPLICATION
                         |
             +-----------+-----------+
             |                       |
        Application UI          Routing Layer
             |                       |
             +-----------+-----------+
                         |
                  Feature Modules
                         |
       +-----------------+-----------------+
       |                 |                 |
     Admin             Student           Mentor
       |                 |                 |
       +-----------------+-----------------+
                         |
                 Shared Components
                         |
             +-----------+-----------+
             |           |           |
           Hooks       Stores      Services
             |           |           |
             +-----------+-----------+
                         |
                Validation Schemas
                         |
              Development Data Layer
                         |
                Zustand Persistence
                         |
              Future Backend Integration
                         |
                 Spring Boot APIs
                         |
                    PostgreSQL
```

The frontend is organized around functional boundaries to make individual domains easier to develop, test, and extend.

---

## Project Structure

```text
community-os/
│
├── frontend/
│   ├── public/
│   │
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── config/
│   │   ├── constants/
│   │   │
│   │   ├── features/
│   │   │   ├── auth/
│   │   │   ├── cohorts/
│   │   │   ├── courses/
│   │   │   ├── curriculum/
│   │   │   ├── students/
│   │   │   ├── mentors/
│   │   │   ├── assignments/
│   │   │   └── sessions/
│   │   │
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── routes/
│   │   ├── stores/
│   │   ├── hooks/
│   │   ├── types/
│   │   └── utils/
│   │
│   ├── package.json
│   ├── tsconfig.json
│   └── vite.config.ts
│
└── README.md
```

*The structure above represents the intended architectural organization; individual folders and modules may evolve during development.*

---

## Getting Started

### Prerequisites

Install the following:

- Node.js 20 or later
- npm
- Git
- Visual Studio Code (recommended)

### 1. Clone the Repository

```bash
git clone https://github.com/rishi02soni/Nexora.git
```

### 2. Navigate to the Frontend

```bash
cd Nexora/community-os/frontend
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Start the Development Server

```bash
npm run dev
```

### 5. Open the Application

Open the local URL displayed by Vite, usually:

```text
http://localhost:5173
```

### 6. Production Build

```bash
npm run build
```

To preview the production build locally:

```bash
npm run preview
```

---

## Development Approach

NEXORA is being developed using an incremental feature-based approach.

The engineering workflow emphasizes:

1. Defining functional requirements.
2. Separating features into independent modules.
3. Creating reusable components and shared interfaces.
4. Implementing typed state management.
5. Validating user input through schemas.
6. Integrating feature workflows.
7. Running production builds and resolving TypeScript errors.
8. Preparing the application for backend integration.

### State Management

Zustand is used to manage client-side application state.

Development workflows use browser-based persistence through Zustand middleware and localStorage.

This currently supports development data persistence. It should not be treated as production database storage or server-side synchronization.

### Validation

Zod schemas are used to validate structured form data and maintain consistent data contracts across feature workflows.

---

## Current Development Status

NEXORA is under active development.

| Component | Status |
|---|---|
| Frontend foundation | In Development |
| Admin workspace | In Development |
| Cohort management | In Development |
| Student management | In Development |
| Mentor management | In Development |
| Course management | In Development |
| Curriculum management | In Development |
| Student workflows | In Development |
| Mentor workflows | In Development |
| Backend integration | Planned |
| PostgreSQL integration | Planned |
| Production authentication | Planned |
| Deployment and production testing | Planned |

---

## Engineering Roadmap

### Phase 1 — Frontend Foundation
- Application architecture.
- Routing and layouts.
- Shared UI components.
- State management and validation.

### Phase 2 — Core Management Modules
- Cohort management.
- Student management.
- Mentor management.
- Course management.

### Phase 3 — Learning Management
- Curriculum management.
- Module and lesson workflows.
- Learning resources.
- Assignment and session workflows.

### Phase 4 — Backend Engineering
- Spring Boot application architecture.
- REST API development.
- PostgreSQL schema design.
- Data persistence and integration.

### Phase 5 — Security & Reliability
- Authentication and authorization.
- Role-based access control.
- API validation.
- Error handling.
- Testing and performance optimization.

### Phase 6 — Deployment
- Production configuration.
- CI/CD pipeline.
- Cloud deployment.
- Monitoring and operational readiness.

---

## Engineering Principles

The project is guided by the following principles:

- Separation of concerns.
- Reusable and composable components.
- Strong typing and explicit interfaces.
- Predictable state transitions.
- Consistent validation.
- Maintainable feature boundaries.
- Incremental development and verification.

---

## Future Scope

Potential future capabilities include:

- Centralized learning analytics.
- Student performance tracking.
- Mentor-student collaboration workflows.
- Automated cohort operations.
- Learning progress insights.
- Notification and communication systems.
- Scalable multi-community support.

---

## Author

**Rishi Soni**

Software Developer | Full-Stack Development | System Design

GitHub: [@rishi02soni](https://github.com/rishi02soni)

---

## License

This repository is currently maintained as a private project.

All rights are reserved unless otherwise specified by the repository owner.

---

<p align="center">
  <strong>NEXORA — Bringing Learning Communities Together.</strong>
</p>   
