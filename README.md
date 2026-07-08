# TutorConnect SA

![HTML5](https://img.shields.io/badge/HTML5-Structure-orange.svg)
![CSS3](https://img.shields.io/badge/CSS3-Styling-blue.svg)
![JavaScript](https://img.shields.io/badge/JavaScript-ES6-yellow.svg)
![Firebase](https://img.shields.io/badge/Firebase-Firestore-FFCA28.svg)
![Chart.js](https://img.shields.io/badge/Chart.js-Visualisation-FF6384.svg)
![EmailJS](https://img.shields.io/badge/EmailJS-Notifications-FF6B6B.svg)
![Netlify](https://img.shields.io/badge/Netlify-Deployed-brightgreen.svg)
![Status](https://img.shields.io/badge/Status-Live-brightgreen.svg)

## 📖 Overview

TutorConnect SA is a full‑stack tutoring scheduling platform I built to connect students with math and physics tutors. The project automates the entire booking workflow — from student requests to admin approval and email notifications.

The system solves a real problem: manual booking coordination is time‑consuming and error‑prone. TutorConnect streamlines it with a self‑service student portal and a powerful admin dashboard.

## 🔍 What I Built

### Student Booking Form
- **Intuitive interface** — students select High School or University level, choose their subject, and pick a weekend slot
- **Smart validation** — date picker restricts bookings to Saturdays and Sundays only
- **Dynamic pricing** — automatic calculation based on education level and hours per week
- **Booking confirmation** — after submission, students receive a unique booking ID and confirmation email sent to the tutor

### Admin Dashboard
- **Real‑time overview** — stats cards show total bookings, pending, approved, and revenue
- **Interactive charts** — status breakdown (doughnut chart) and weekly booking trends (bar chart)
- **Booking management** — filter by status, search by name/email/ID
- **Approve / Reject** — one‑click status updates with automated email notifications to students
- **Trash & Restore** — soft delete with restore functionality, plus permanent deletion
- **Custom background** — set/reset neural background image, persists via localStorage
- **Auto‑refresh** — dashboard updates every 45 seconds

## 🛠️ Technologies Used

- **Frontend:** HTML5, CSS3, JavaScript (ES6)
- **Backend / Database:** Firebase Firestore (real‑time NoSQL database)
- **Charts:** Chart.js for data visualisation
- **Email Automation:** EmailJS for notification templates
- **Hosting:** Netlify
- **Icons:** Font Awesome

## 🔄 How It Works

1. **Student submits a booking** — form data is saved to Firebase Firestore (`registrations` collection)
2. **Tutor receives email notification** — EmailJS sends a booking request alert to the tutor
3. **Admin reviews bookings** — dashboard displays all pending requests with full details
4. **Admin approves or rejects** — one click updates the status and sends an email to the student
5. **Booking history maintained** — soft‑delete moves bookings to a separate `deletedBookings` collection for safe keeping



## 💡 Project Highlights

- **Clean, responsive UI** — works on desktop, tablet, and mobile
- **Real‑time updates** — dashboard reflects changes instantly
- **Email automation** — full email lifecycle (booking request, approval, rejection)
- **Data persistence** — bookings stored in Firebase with timestamps
- **Trash system** — no accidental permanent data loss

## 🌐 Live Demo

- **Student Booking:** [nasyninfo.netlify.app](https://nasyninfo.netlify.app/)
- **Admin Dashboard:** [nasyninfo.netlify.app/admin_dashboard.html](https://nasyninfo.netlify.app/admin_dashboard.html)

## 📸 Screenshots

<img width="893" height="985" alt="image" src="https://github.com/user-attachments/assets/635147e0-b205-4b01-85b5-47f758ed70ed" />
<img width="873" height="412" alt="image" src="https://github.com/user-attachments/assets/73c1be0a-2d94-470a-9fca-16217003c6e9" />
<img width="1832" height="817" alt="image" src="https://github.com/user-attachments/assets/075a2fc5-4ac6-469a-9083-d6881553951b" />



## 🧠 What I Learned

- Building a full‑stack application with Firebase Firestore
- Integrating third‑party APIs (EmailJS, Chart.js)
- Managing state and real‑time updates in vanilla JavaScript
- Designing a responsive, user‑friendly interface
- Implementing soft‑delete and restore functionality
- Handling environment variables and API keys securely

## 📬 Contact

**Nqumakhwe Athenkosi**
- [Portfolio](https://nqumakhwe-athenkosi.netlify.app)
- [LinkedIn](https://linkedin.com/in/athenkosi-nqumakhwe-265297373)
- [GitHub](https://github.com/Nqumakhwe-Athenkosi)
- [Email](mailto:nqumakhweathenkosi@gmail.com)

---

*Built with ❤️ as part of my portfolio.*
