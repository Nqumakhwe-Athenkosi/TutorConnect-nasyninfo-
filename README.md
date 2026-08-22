# TutorConnect SA

![HTML5](https://img.shields.io/badge/HTML5-Structure-E34F26?logo=html5\&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-Styling-1572B6?logo=css3\&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES6-F7DF1E?logo=javascript\&logoColor=black)
![Firebase](https://img.shields.io/badge/Firebase-Authentication%20%26%20Firestore-FFCA28?logo=firebase\&logoColor=black)
![Chart.js](https://img.shields.io/badge/Chart.js-Data%20Visualisation-FF6384?logo=chartdotjs\&logoColor=white)
![EmailJS](https://img.shields.io/badge/EmailJS-Notifications-FF6B6B)
![Netlify](https://img.shields.io/badge/Netlify-Deployed-00C7B7?logo=netlify\&logoColor=white)
![Status](https://img.shields.io/badge/Status-Live-brightgreen)

## Overview

TutorConnect SA is a full-stack tutoring booking and administration platform I built to manage Mathematics and Physics tutoring sessions. It supports the complete booking workflow—from a student submitting a request to administrative review, scheduling, status updates and email notifications.

The project solves a practical problem in my own tutoring service: coordinating bookings manually is time-consuming and can lead to scheduling conflicts. TutorConnect SA gives students a self-service booking form while providing a protected admin dashboard for managing bookings, availability and communication.

## The Problem

Managing tutoring bookings through calls and messages makes it difficult to:

* Keep booking information organised
* Prevent overlapping sessions
* Track pending and approved requests
* Communicate booking decisions consistently
* Monitor scheduled tutoring hours and expected revenue
* Recover booking records deleted accidentally

TutorConnect SA brings these tasks into one web-based system.

## Main Features

### Student Booking

* Separate booking options for high-school and university students
* Subject and topic selection
* Weekend date and time selection
* Two-, three- and four-hour session options
* Automatic price calculation based on the selected education level and duration
* Continuous time-slot blocking for multi-hour sessions
* Validation to reduce incomplete or invalid submissions
* Unique booking reference for every submitted request
* Responsive layout for desktop and mobile devices

### Protected Admin Dashboard

* Firebase Authentication for authorised administrator access
* Summary cards for total, pending, approved and rejected bookings
* Booking search and status filters
* Detailed booking information
* Approval and rejection controls
* Email notifications following booking decisions
* Revenue and booking activity monitoring
* Interactive charts for status and booking trends
* Automatic dashboard refresh
* Soft-delete functionality
* Trash, restore and permanent-delete controls

## Technology Stack

| Area               | Technology              |
| ------------------ | ----------------------- |
| Structure          | HTML5                   |
| Styling            | CSS3                    |
| Application logic  | JavaScript ES6          |
| Authentication     | Firebase Authentication |
| Database           | Firebase Firestore      |
| Notifications      | EmailJS                 |
| Data visualisation | Chart.js                |
| Icons              | Font Awesome            |
| Hosting            | Netlify                 |
| Version control    | Git and GitHub          |

## How the System Works

1. A student selects their education level, subject, topics, date, starting time and session duration.
2. The system validates the information and calculates the tutoring price.
3. The booking request is saved in Firebase Firestore.
4. The administrator reviews the request through the protected dashboard.
5. The request is approved or rejected.
6. The student receives an email notification about the booking decision.
7. Approved time slots are managed to reduce overlapping bookings.
8. Deleted records can be restored from the trash when required.

## Project Highlights

* Built to support a real tutoring workflow
* Uses cloud-based authentication and data storage
* Combines student-facing and administrator-facing interfaces
* Prevents unauthorised access to administrative functions
* Supports booking decisions and automated communication
* Provides dashboard statistics and visual summaries
* Preserves deleted records through a soft-delete system
* Works across desktop, tablet and mobile screen sizes

## Live Application

* [Open the TutorConnect SA booking website](https://nasyninfo.netlify.app/)
* [Open the protected admin login](https://nasyninfo.netlify.app/admin_dashboard.html)

> The administration area is restricted to authorised users. Login credentials are not provided publicly. Recruiters and reviewers can view its functionality in the screenshots below.

## Screenshots

### Student booking interface

<img width="893" height="985" alt="TutorConnect SA student booking interface" src="https://github.com/user-attachments/assets/635147e0-b205-4b01-85b5-47f758ed70ed">

### Booking form

<img width="873" height="412" alt="TutorConnect SA booking form" src="https://github.com/user-attachments/assets/73c1be0a-2d94-470a-9fca-16217003c6e9">

### Administration dashboard

<img width="1832" height="817" alt="TutorConnect SA administration dashboard" src="https://github.com/user-attachments/assets/075a2fc5-4ac6-469a-9083-d6881553951b">

## Running the Project Locally

1. Clone the repository:

   ```bash
   git clone https://github.com/Nqumakhwe-Athenkosi/TutorConnect-nasyninfo-.git
   ```

2. Enter the project folder:

   ```bash
   cd TutorConnect-nasyninfo-
   ```

3. Configure a Firebase web application and enable the required Firebase services.

4. Add the appropriate Firebase configuration to `firebase-config.js`.

5. Configure EmailJS if email notifications are required.

6. Open `index.html` through a local development server.

> Firebase Authentication, Firestore security rules and authorised admin accounts must be configured before using the administration features.

## What I Learned

Through this project, I strengthened my ability to:

* Translate a real service problem into a working web application
* Design responsive student and administrator interfaces
* Work with Firebase Authentication and Firestore
* Create, retrieve, update and delete cloud-hosted records
* Prevent booking conflicts through date and time calculations
* Integrate EmailJS and Chart.js into a JavaScript application
* Implement search, filtering, status management and soft deletion
* Apply access control to protected administrative functionality
* Use Git and GitHub to manage and publish project changes

## Future Improvements

* Add separate accounts and roles for assistant tutors
* Allow students to view the status of their bookings
* Add secure online payment options
* Add calendar integration and reminder notifications
* Improve reporting and export functionality
* Add automated testing

## Author

**Athenkosi Nqumakhwe**

* [Portfolio](https://nqumakhwe-athenkosi.netlify.app)
* [LinkedIn](https://linkedin.com/in/athenkosi-nqumakhwe-265297373)
* [GitHub](https://github.com/Nqumakhwe-Athenkosi)
* [Email](mailto:nqumakhweathenkosi@gmail.com)

---

Built as a practical portfolio project for managing my Mathematics and Physics tutoring service.
