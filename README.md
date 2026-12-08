# TaskFlow — Task Management Application

A full-stack task management application designed to help users organise, track and manage their daily tasks through a clean, responsive dashboard.

## Features

- User registration and login
- Secure password hashing
- JWT-based authentication
- Create, edit and delete tasks
- Task priorities: Low, Medium and High
- Task statuses: To Do, In Progress and Completed
- Due dates with smart indicators
- Search, filtering and sorting
- Dashboard statistics
- Responsive interface
- User-specific task management

## Tech Stack

**Frontend**
- React
- Vite
- CSS

**Backend**
- Node.js
- Express.js
- JWT Authentication
- bcryptjs

**Database**
- PostgreSQL

## Project Structure

```text
TaskFlow/
├── backend/
│   ├── middleware/
│   ├── routes/
│   ├── db.js
│   ├── server.js
│   └── package.json
│
├── frontend/
│   ├── public/
│   ├── src/
│   └── package.json
│
├── .gitignore
└── README.md
```

## Getting Started

### Prerequisites

- Node.js and npm
- PostgreSQL
- Git

### 1. Clone the repository

```bash
git clone https://github.com/Sibi-Nandhan/TaskFlow.git
cd TaskFlow
```

### 2. Set up the backend

```bash
cd backend
npm install
```

Configure your backend environment variables in `backend/.env`, following the variable names expected by the backend configuration.

### 3. Set up the frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

### 4. Run the backend

From the backend directory:

```bash
node server.js
```

The frontend and backend require their respective environment and database configurations to run correctly.

## API Overview

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Register a user |
| POST | `/api/auth/login` | Authenticate a user |
| GET | `/api/tasks` | Retrieve tasks |
| POST | `/api/tasks` | Create a task |
| PUT | `/api/tasks/:id` | Update a task |
| DELETE | `/api/tasks/:id` | Delete a task |

Task endpoints require JWT authentication.

## Screenshots

### Dashboard
![TaskFlow Dashboard](screenshots/dashboard.png)

### My Tasks
![TaskFlow My Tasks](screenshots/tasks.png)

### Settings
![TaskFlow Settings](screenshots/settings.png)
## Author

**Sibinandhan Rajkumar**

GitHub: https://github.com/Sibi-Nandhan

## License

This project is currently available for educational and portfolio purposes.
