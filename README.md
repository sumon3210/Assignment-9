# StudyNook – Library Study Room Booking System

StudyNook is a full-stack study room scheduling system tailored for academic campuses, local library zones, and collaborative cohorts. It allows students to discover quiet learning spaces, monitor amenities, calculate costs instantly, and lease rooms, while enabling study leaders to run workspace portfolios.

### 🌐 Live Platform URL
- **Live Development Site:** [StudyNook Dev Mirror Workspace](https://ais-dev-sataxkhnfvqja4oinsl6ma-271685166862.asia-southeast1.run.app)
- **Shared Production Preview:** [StudyNook Preview Mirror](https://ais-pre-sataxkhnfvqja4oinsl6ma-271685166862.asia-southeast1.run.app)

---

### 🔥 Core Feature Architecture (৫টি মূল ফিচার)

1. **Anti-Collision Shield (সময় Conflict Check):**
   Our millisecond accuracy reservation scanner reads chronological intervals. If an applicant schedules a room on matching dates where starting hours overlap, StudyNook prevents collision entries with real-time feedback.

2. **HTTP-only Cookie Session Auth (নিরাপদ JWT অথেন্টিকেশন):**
   Full protection against Cross-Site Scripting (XSS). Student keys are signed under a cryptographic server secret and safely dispatched into HTTP-only, secure, and strict SameSite cookie layers, maintaining reload-persistent sessions seamlessly.

3. **Room Owner Console (রুম ওনারশিপ ও CRUD অপারেশন):**
   Students can list excess workspaces, specify seat capacities, choose custom hourly billing metrics, set up amenities checklists (Wi-Fi, smartboards, quiet status, AC), modify properties, or terminate listings directly from a dashboard.

4. **Regex Search & Multi-criteria Filters (অ্যাডভান্সড সার্চ এবং ফিল্টার):**
   Users can effortlessly search study suites by name and filter by utility sets. The database parses regex criteria and element subset containment structures dynamically in real-time.

5. **Student Scheduling Desk & Active Cancellation:**
   Track reservation records in deep visual layouts. Instantly monitor whether a registration is confirmed or cancelled, check billing outputs, and drop active listings with immediate database updates.

---

### 🎨 Visual Language & Design Theme
- **Plus Jakarta Sans Typography:** Styled with professional leading heights to maximize readability.
- **Micro-interactions:** Staggered card entrances with fluid hover transitions built on Tailwind.
- **Dual Visual Modes:** Full matching Light/Dark layout switches saved directly into local disk parameters.

---

### 💻 Installation and Deployment instructions

#### 1. Setup Local Environment
Clone the workspace and populate the dependency libraries from `package.json`:
```bash
npm install
```

#### 2. Declare Security Keys
Construct a `.env` file referencing variables from `.env.example`:
```env
JWT_SECRET="studynook_supremely_secure_platform_secret"
MONGODB_URI="mongodb+srv://..."
```

#### 3. Run Dev Server
Launch both the Express API routers and Vite server wrapping standard host links:
```bash
npm run dev
```

#### 4. Build Production Distribution
Compile full-stack modules into self-contained ESM/CommonJS outputs inside the final build directory:
```bash
npm run build
```
