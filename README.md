# 🎓 E-Rooms – Smart Examination Seating Arrangement System

> A modern web-based examination seating management system that automates student seat allocation, exam scheduling, and room management for educational institutions.

![Status](https://img.shields.io/badge/Status-In%20Development-blue)
![Java](https://img.shields.io/badge/Java-17-orange)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.x-success)
![React](https://img.shields.io/badge/React-19-61DAFB)
![MySQL](https://img.shields.io/badge/MySQL-8-blue)
![License](https://img.shields.io/badge/License-MIT-green)

---

## 📖 Overview

**E-Rooms** is a full-stack web application designed to simplify and automate the examination seating arrangement process in colleges and universities.

Instead of manually preparing seating plans using spreadsheets, the system intelligently allocates students to available classrooms while considering seating capacity, exam schedules, departments, and allocation rules.

The goal is to reduce manual effort, eliminate human errors, improve room utilization, and generate seating arrangements within seconds.

---

# 🚀 Key Features

### 🔐 Authentication
- Secure Admin Login
- Role-Based Access Control
- JWT Authentication

### 👨‍🎓 Student Management
- Add Students
- Update Student Information
- Delete Students
- Search Students
- Import Student Data

### 🏫 Room Management
- Add Examination Rooms
- Update Room Details
- Room Capacity Management
- Building & Floor Management

### 📚 Subject Management
- Create Subjects
- Assign Departments
- Semester Management

### 📝 Exam Scheduling
- Create Exam Schedules
- Assign Subjects
- Assign Dates & Timings
- Allocate Departments

### 🪑 Smart Seating Allocation
- Automatic Seat Generation
- Room Capacity Validation
- Intelligent Student Distribution
- Duplicate Seat Prevention
- Department-wise Allocation

### 📊 Dashboard
- Student Statistics
- Room Statistics
- Upcoming Exams
- Today's Exams
- Seat Allocation Summary

### 📄 Reports
- Student-wise Reports
- Room-wise Reports
- Department Reports
- Exam Reports
- PDF Export
- Excel Export

---

# 🎯 Problem Statement

Educational institutions often prepare examination seating arrangements manually, which can result in:

- Human errors
- Duplicate seat allocation
- Poor room utilization
- Time-consuming preparation
- Difficulty managing last-minute changes

E-Rooms automates this process, making examination management faster, more accurate, and easier to maintain.

---

# 💡 Proposed Solution

The system enables administrators to manage students, classrooms, subjects, and examinations from a centralized dashboard.

Using an intelligent seating allocation algorithm, students are automatically assigned to classrooms while respecting room capacity and examination rules.

Generated seating plans can be viewed, searched, exported, and printed within seconds.

---

# 🏗️ System Architecture

```
                Admin
                  │
                  ▼
          React Frontend
                  │
          REST API Requests
                  │
                  ▼
        Spring Boot Backend
                  │
    ┌─────────────┼─────────────┐
    ▼             ▼             ▼
Student      Room Module    Exam Module
 Module
    │             │             │
    └─────────────┼─────────────┘
                  ▼
      Seating Allocation Engine
                  │
                  ▼
            MySQL Database
                  │
                  ▼
          Reports & Dashboard
```

---

# ⚙️ Technology Stack

## Frontend

- React
- Tailwind CSS
- JavaScript
- HTML5
- CSS3

## Backend

- Java
- Spring Boot
- Spring Security
- REST APIs

## Database

- MySQL

## Authentication

- JWT
- Spring Security

## Tools

- IntelliJ IDEA
- VS Code
- Git
- GitHub
- Postman

---

# 📂 Project Structure

```
E-Rooms/

├── frontend/
├── backend/
├── database/
├── docs/
├── screenshots/
├── diagrams/
├── README.md
├── LICENSE
└── .gitignore
```

---

# 👥 User Roles

## Administrator

- Manage Students
- Manage Rooms
- Manage Subjects
- Schedule Exams
- Generate Seating Plans
- Download Reports

---

## Faculty

- View Seating Plans
- Download Reports
- View Exam Schedule

---

## Students

- Search Using Hall Ticket Number
- View Room Allocation
- View Seat Number
- View Exam Details

---

# 🔄 Workflow

```
Admin Login

↓

Add Students

↓

Add Rooms

↓

Add Subjects

↓

Create Exam Schedule

↓

Generate Seating Arrangement

↓

Save to Database

↓

Generate Reports

↓

Print / Export PDF

↓

Students Search Hall Ticket
```

---

# 📸 Screenshots

> Screenshots will be added after implementation.

- Dashboard
- Login Page
- Student Management
- Room Management
- Exam Scheduling
- Seating Allocation
- Reports

---

# 🔮 Future Enhancements

- AI-Based Seat Optimization
- QR Code Enabled Seating Slip
- Email Notifications
- SMS Notifications
- Face Recognition Attendance
- Mobile Application
- Multi-Campus Support
- Cloud Deployment
- Analytics Dashboard

---

# 📌 Development Roadmap

- [x] Project Planning
- [ ] UI/UX Design
- [ ] Database Design
- [ ] Backend Development
- [ ] Authentication
- [ ] Student Module
- [ ] Room Module
- [ ] Subject Module
- [ ] Exam Module
- [ ] Seating Allocation Engine
- [ ] Reports
- [ ] Testing
- [ ] Deployment

---

# 🤝 Contributing

Contributions, suggestions, and improvements are welcome.

Please fork the repository and submit a pull request.

---

# 📜 License

This project is licensed under the MIT License.

---

# 👩‍💻 Author

### **K. Vignutha Reddy**

Software Engineer | AI & Machine Learning Enthusiast | Backend Developer

📧 Email: Vignuthareddy02@gmail.com

🔗 LinkedIn: https://linkedin.com/in/vignutha-reddy-k

💻 GitHub: https://github.com/vignutharedddy02-design

---

⭐ If you found this project useful, consider giving it a star!
