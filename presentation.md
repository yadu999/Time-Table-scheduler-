# 🎓 Smart Course Scheduler
### Automated Timetable Generation using CSP Backtracking

---

## 1. Project Overview

The **Smart Course Scheduler** is a full-stack web application that **automatically generates conflict-free academic timetables** using the **Constraint Satisfaction Problem (CSP)** framework with backtracking search and the **MRV (Minimum Remaining Values)** heuristic.

> Instead of manually assigning courses to rooms and timeslots, the system solves the scheduling problem as an AI search problem — trying thousands of combinations to find one that satisfies all constraints.

---

## 2. Problem Statement

Academic scheduling is an **NP-hard combinatorial problem**. Given:
- `N` courses to schedule
- `T` available timeslots
- `R` rooms with varying capacities
- `F` faculty members with individual availability

**Goal:** Assign every course a `(timeslot, room)` pair such that **no two constraints are violated**.

---

## 3. Tech Stack

| Layer | Technology |
|---|---|
| **Algorithm** | CSP Backtracking + MRV Heuristic (Node.js) |
| **Backend** | Node.js + Express.js (REST API) |
| **Database** | MongoDB + Mongoose ODM |
| **Frontend** | React + Vite |
| **Deployment** | Vercel (serverless) + MongoDB Atlas |
| **Styling** | Vanilla CSS (glassmorphism dark theme) |

---

## 4. System Architecture

```
┌──────────────────────────────────────────────┐
│                 React Frontend                │
│  Dashboard │ Teachers │ Rooms │ Courses │ Schedule │
└──────────────────┬───────────────────────────┘
                   │ HTTP (Axios)
┌──────────────────▼───────────────────────────┐
│             Express REST API (Node.js)        │
│  /api/teachers  /api/rooms  /api/courses      │
│  /api/timetable/generate ← CSP Engine        │
└──────────────────┬───────────────────────────┘
                   │ Mongoose ODM
┌──────────────────▼───────────────────────────┐
│          MongoDB / MongoDB Atlas              │
│  Teachers · Rooms · Courses · Timetables      │
└──────────────────────────────────────────────┘
```

---

## 5. CSP Algorithm Deep Dive

### What is CSP?
A **Constraint Satisfaction Problem** is defined by:
- **Variables** — each course to be scheduled
- **Domains** — set of `(timeslot, room)` pairs valid for each course
- **Constraints** — rules that must hold for any valid assignment

### Pseudocode
```
function BACKTRACK(assignment, courses, domains):
  if all courses assigned → return assignment        ← SUCCESS

  course ← SELECT_MRV(courses, assignment, domains)  ← pick hardest first
  
  for each (timeslot, room) in domains[course]:
    if CONSISTENT(course, timeslot, room, assignment):
      assignment[course] = (timeslot, room)

      result ← BACKTRACK(assignment, courses, domains)
      if result ≠ null → return result               ← found solution

      delete assignment[course]                      ← BACKTRACK

  return null                                        ← no solution here
```

### 3 Constraints Enforced

| # | Constraint | Rule |
|---|---|---|
| 1 | **Teacher Conflict** | A teacher cannot be in two classes at the same timeslot |
| 2 | **Room Conflict** | A room cannot host two classes at the same timeslot |
| 3 | **Room Capacity** | `enrolled_students ≤ room_capacity` |

### MRV Heuristic
> **Minimum Remaining Values** — always schedule the course with the **fewest valid (timeslot, room) combinations first**. This avoids dead-ends early and massively reduces backtracking.

---

## 6. MongoDB Data Models

```
Course          Teacher            Room              Timetable
──────          ───────            ────              ─────────
name            name               name              assignments[]
code            email              capacity          ├── courseId
teacherId ──→   department         building          ├── teacherId
duration        availableSlots[]   type              ├── roomId
enrolledStudents                                     ├── timeslot
color                                                ├── day / time
                                                     scheduledCourses
                                                     status
                                                     generatedAt
```

---

## 7. REST API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/teachers` | List all teachers |
| `POST` | `/api/teachers` | Add a teacher |
| `PUT` | `/api/teachers/:id` | Update teacher |
| `DELETE` | `/api/teachers/:id` | Delete teacher |
| `GET` | `/api/rooms` | List all rooms |
| `POST` | `/api/rooms` | Add a room |
| `GET` | `/api/courses` | List all courses (populated) |
| `POST` | `/api/courses` | Add a course |
| **`POST`** | **`/api/timetable/generate`** | **Run CSP engine → save schedule** |
| `GET` | `/api/timetable` | Fetch latest saved timetable |

---

## 8. Frontend — 5 Pages

| Page | Function |
|---|---|
| **Dashboard** | Stats overview + CSP explainer + one-click generate |
| **Teachers** | Add/edit/delete faculty with interactive slot picker |
| **Rooms** | Add/edit/delete rooms with capacity bar + type badges |
| **Courses** | Add/edit/delete courses, assign teacher, pick color tag |
| **Schedule** | Timetable grid (day × time), CSP stats, assignment details table |

---

## 9. Seeded Real Data (AY2025-26-EVEN)

### 👩‍🏫 Teachers (6)
| Faculty | ID | Department |
|---|---|---|
| Dr. Vignesh P | 103158 | Mathematics |
| Dr. C. Muralidharan | 102832 | Computer Science |
| Giridharan N | 103738 | Computer Science |
| Dr. Pavithra S | 103527 | Computer Science |
| Dr. Mathan Kumar | 103324 | Computer Science |
| Dr. M.K. Vidhyalakshmi | 103063 | Computer Science |

### 🏛️ Rooms (3)
| Room | Capacity | Type |
|---|---|---|
| TP 204 S | 75 | Lecture Hall |
| TP 504 | 45 | Lecture Room |
| TP014 | 35 | Lab |

### 📚 Courses (9)
| Code | Course Title | Credits | Faculty |
|---|---|---|---|
| 21MAB204T | Probability and Queueing Theory | 4 | Dr. Vignesh P |
| 21CSC204J | Design and Analysis of Algorithms | 4 | Dr. C. Muralidharan |
| 21CSE255T | Computer Graphics and Animation | 3 | Giridharan N |
| 21CSC205P | Database Management Systems | 4 | Dr. Pavithra S |
| 21PDH209T | Social Engineering | 2 | Dr. Pavithra S |
| 21CSC206T | Artificial Intelligence | 3 | Dr. Mathan Kumar |
| 21DCS201P | Design Thinking and Methodology | 3 | Dr. M.K. Vidhyalakshmi |
| 21CSC204JL | DAA Lab | 4 | Dr. C. Muralidharan |
| 21PDM301L | Analytical and Logical Thinking Skills | 0 | Dr. Pavithra S |

**CSP Result: 9/9 courses scheduled — Status: ✅ SUCCESS**

---

## 10. Deployment

| | Detail |
|---|---|
| **Platform** | Vercel (serverless functions) |
| **Frontend URL** | https://timetable-blush.vercel.app |
| **Database** | MongoDB Atlas (cluster9, Mumbai region) |
| **Architecture** | Vite static build + Express serverless at `/api/*` |
| **CI/CD** | `vercel --prod` CLI — redeploys in ~17 seconds |

---

## 11. App Screenshots

![Dashboard](file:///C:/Users/Yaduvansh%20Tyagi/.gemini/antigravity/brain/bc63e3ea-851c-4011-a70c-320bc2c7e5ed/dashboard_counts_1773775773294.png)
*Dashboard — stats show 9 courses, 6 teachers, 3 rooms, 9 scheduled*

![Teachers](file:///C:/Users/Yaduvansh%20Tyagi/.gemini/antigravity/brain/bc63e3ea-851c-4011-a70c-320bc2c7e5ed/teachers_list_1773775802092.png)
*Teachers page — all 6 faculty members with available time slots*

![Rooms](file:///C:/Users/Yaduvansh%20Tyagi/.gemini/antigravity/brain/bc63e3ea-851c-4011-a70c-320bc2c7e5ed/rooms_list_1773775819475.png)
*Rooms page — TP 204 S, TP 504, TP014 with capacity bars and type badges*

![Courses](file:///C:/Users/Yaduvansh%20Tyagi/.gemini/antigravity/brain/bc63e3ea-851c-4011-a70c-320bc2c7e5ed/courses_list_1773775938846.png)
*Courses page — all 9 courses with color tags and assigned faculty*

![Schedule](file:///C:/Users/Yaduvansh%20Tyagi/.gemini/antigravity/brain/bc63e3ea-851c-4011-a70c-320bc2c7e5ed/schedule_grid_1773775881407.png)
*Schedule page — color-coded timetable grid generated by CSP backtracking*

---

## 12. Demo Recording

![App Demo](file:///C:/Users/Yaduvansh%20Tyagi/.gemini/antigravity/brain/bc63e3ea-851c-4011-a70c-320bc2c7e5ed/timetable_data_verification_1773775748751.webp)
*Full walkthrough: Dashboard → Teachers → Rooms → Courses → Schedule generation*

---

## 13. Key Takeaways

- ✅ Fully automated schedule generation — no manual slot assignment
- ✅ AI-based CSP backtracking with MRV heuristic
- ✅ Real-time constraint checking (teacher, room, capacity)
- ✅ Persistent storage via MongoDB (local + Atlas cloud)
- ✅ Deployed and publicly accessible on Vercel
- ✅ 9 real AY2025-26-EVEN courses scheduled successfully (9/9)
