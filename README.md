# HostelFix – Hostel Maintenance and Complaint Management System

HostelFix is a MERN stack-based web application that simplifies hostel maintenance and complaint management. It allows students to report maintenance issues, caretakers to review complaints and assign workers, maintenance workers to manage assigned tasks, and administrators to monitor the overall system.

## Problem Statement

In many hostels, students report maintenance issues through physical registers or informal communication. This makes it difficult to track complaints, monitor progress, and ensure timely resolution.

HostelFix provides a centralized digital platform to manage the complete complaint lifecycle transparently.

## Features

### 1. Student

- Register and log in using a college email address.
- Submit maintenance complaints.
- View submitted complaints and their status.
- Track complaint history.
- Confirm a completed resolution or reopen a complaint.

### 2. Caretaker

- View complaints belonging to their hostel.
- Review maintenance requests.
- View available maintenance workers.
- Assign workers to complaints.
- Monitor complaint progress.

### 3. Maintenance Worker

- View assigned maintenance tasks.
- Accept assigned tasks.
- Update task progress.
- Submit completion remarks after resolving an issue.

### 4. Administrator

- View dashboard statistics.
- Manage students and staff accounts.
- Create caretaker and worker accounts.
- Activate or deactivate user accounts.
- View all complaints across hostels.

## Technologies Used

| Technology   | Purpose                  |
| ------------ | ------------------------ |
| MongoDB      | Database                 |
| Express.js   | Backend framework        |
| React.js     | Frontend development     |
| Node.js      | Server-side runtime      |
| Mongoose     | MongoDB object modelling |
| JWT          | Authentication           |
| bcryptjs     | Password hashing         |
| Axios        | API communication        |
| React Router | Frontend navigation      |
| CSS          | Styling                  |
| Vite         | Frontend build tool      |

## Application Architecture

HostelFix follows a client-server architecture.

1. The React frontend provides role-based dashboards and user interfaces.
2. Axios communicates with the backend through REST APIs.
3. The Express.js and Node.js backend handles authentication, validation, business logic, and authorization.
4. MongoDB stores users, hostels, complaints, assignments, and complaint history.

```text
              React Frontend
                    |
                Axios APIs
                    |
             Express.js Server
                    |
          Authentication & Middleware
                    |
              Controllers
                    |
                Mongoose
                    |
                MongoDB
```

## Complaint Workflow

A typical complaint moves through the following stages:

```text
Submitted
    |
Under Review
    |
Assigned
    |
In Progress
    |
Resolution Submitted
    |
Resolved
```

Students can confirm the resolution or reopen a complaint when the issue is not properly resolved.

## Project Structure

```text
HostelFix/
|
|-- backend/
|   |-- config/
|   |-- controllers/
|   |-- middleware/
|   |-- models/
|   |-- routes/
|   |-- server.js
|   |-- seedHostels.js
|   |-- seedCaretaker.js
|   |-- seedWorker.js
|   |-- seedAdmin.js
|
|-- frontend/
|   |-- src/
|   |   |-- components/
|   |   |-- pages/
|   |   |-- services/
|   |   |-- App.jsx
|   |   |-- App.css
|   |-- package.json
|
|-- screenshots/
|-- .gitignore
|-- README.md
```

## Installation and Setup

### Prerequisites

- Node.js and npm
- MongoDB database (MongoDB Atlas or local MongoDB)
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/Priti0108/HostelFix.git
cd HostelFix
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder using `.env.example` as a reference.

Configure the required environment variables, including your MongoDB connection string, JWT secret, college email domain, and seed account credentials.

Never commit your actual `.env` file or expose database credentials.

### 3. Seed the Database

Run the seed scripts from the backend folder when setting up a fresh database:

```bash
node seedHostels.js
node seedCaretaker.js
node seedWorker.js
node seedAdmin.js
```

Configure the required seed credentials in your local `.env` file before running the relevant scripts.

### 4. Start the Backend

```bash
npm run dev
```

The backend runs on:

```text
http://localhost:5000
```

### 5. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local frontend URL displayed by Vite, usually:

```text
http://localhost:5173
```

## Main API Endpoints

| Method | Endpoint                             | Purpose                           |
| ------ | ------------------------------------ | --------------------------------- |
| POST   | `/api/auth/register`                 | Student registration              |
| POST   | `/api/auth/login`                    | User login                        |
| GET    | `/api/auth/me`                       | Get logged-in user                |
| GET    | `/api/hostels`                       | Get active hostels                |
| POST   | `/api/complaints`                    | Submit a complaint                |
| GET    | `/api/complaints/my`                 | Get student's complaints          |
| GET    | `/api/complaints/hostel`             | Get caretaker's hostel complaints |
| PATCH  | `/api/complaints/:id/assign`         | Assign a worker                   |
| GET    | `/api/worker/complaints`             | Get worker's tasks                |
| PATCH  | `/api/worker/complaint/:id/accept`   | Accept a task                     |
| PATCH  | `/api/worker/complaint/:id/complete` | Submit task completion            |
| GET    | `/api/admin/stats`                   | Get dashboard statistics          |
| GET    | `/api/admin/users`                   | View users                        |
| POST   | `/api/admin/users`                   | Create staff accounts             |
| GET    | `/api/admin/complaints`              | View all complaints               |

Protected endpoints require a valid JWT access token.

## Testing

The application was manually tested across its major workflows:

- Student registration and login.
- Complaint creation and complaint tracking.
- Caretaker complaint viewing and worker assignment.
- Worker task acceptance and completion.
- Student resolution confirmation.
- Administrator dashboard statistics and user management.
- Staff activation and deactivation.

The frontend production build was also verified successfully.

## Screenshots

### Student Dashboard

![Student Dashboard](screenshots/student dashboard.png)

### Student Complaints

![Student Complaints](screenshots/student complaint dashboard.png)

### Caretaker Dashboard

![Caretaker Dashboard](screenshots/caretaker dashboard.png)

### Worker Dashboard

![Worker Dashboard](screenshots/worker dashboard.png)

### Admin Dashboard

![Admin Dashboard](screenshots/admin dashboard.png)

## AI-Assisted Development Experience – CodeZero

CodeZero, a VS Code AI coding extension, was used to assist with selected backend development activities.

### Tasks Assisted by CodeZero

1. **Student Authentication and Registration APIs:** Assisted with the initial implementation of student registration and authentication functionality.
2. **Student Complaint APIs:** Assisted with the initial implementation of complaint creation and retrieval functionality.
3. **Caretaker Complaint Management APIs:** Assisted with the initial implementation of caretaker complaint viewing and management functionality.

The generated code was independently reviewed, understood, integrated, and tested.

The remaining backend modules, frontend development, integration, debugging, and application testing were completed independently, with ChatGPT used as an additional learning and development assistant.

## Limitations and Future Enhancements

- Real-time notifications for complaint updates.
- Email notifications for students and staff.
- Image uploads for maintenance complaints.
- Advanced analytics and reporting.
- Automatic complaint escalation for delayed resolutions.
- Support for additional maintenance workflows.

## Developer

**Priti Vishal Sanghai**

B.Tech Student  
Shri Guru Gobind Singhji Institute of Engineering and Technology, Nanded, Maharashtra.

---

_HostelFix – Making hostel maintenance management simpler and more transparent._
