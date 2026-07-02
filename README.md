# HAYAT SCHOOL SYSTEM - Learning Management System (LMS)

HAYAT SCHOOL SYSTEM is a production-ready Learning Management System (LMS) built with Next.js 14+ (App Router), TypeScript, and TailwindCSS, integrated with a hybrid mock/live Supabase database engine. It incorporates custom logo imagery and sleek vertical button padding for a polished, premium aesthetic.

---

## 🌟 Key Features

1. **Role-Based Authentication (RBAC)**
   - **Administrators**: Email/password login with Multi-factor Authentication (MFA) check.
   - **Teachers**: Email/password login to manage courses, syllabus modules, mark attendance, and submit assignment grades.
   - **Students**: Student ID login (format: `STU-XXXXX-XXXXXX`) with first-time onboarding password configurations.

2. **Course & Lesson Management**
   - Syllabus structure (modules and documents/video lesson items).
   - Reorder syllabus modules via dynamic drag-reorder function APIs.
   - Student Q&A discussion board channels.

3. **Assignment & Grading Hub**
   - Post assignments with due dates, point totals, and custom late submission penalties.
   - Qualitative feedback and rubric evaluation grid for instructor grading.
   - Student upload portal for file submissions.

4. **Class Student Roster & Attendance**
   - Calendar date picker for teachers to mark student attendance status (Present, Absent, Late, Excused).
   - Dynamic attendance retention percentage tracking for students.

5. **Real-time Discussions & Broadcasts**
   - Course-specific Q&A Discussion Boards supporting creation of topics, thread reading, and posting replies.
   - System-wide and channel-specific instructor announcements with priorities (Urgent, High, Normal, Low).

---

## 🛠️ Tech Stack Specifications

- **Frontend**: Next.js 14 (App Router), TypeScript, TailwindCSS, Recharts, Zustand (State Store).
- **Backend / Database**: Supabase (PostgreSQL), Storage (Buckets), Row Level Security (RLS).
- **Tooling**: Zod, React Hook Form, date-fns, Material Symbols.

---

## ⚙️ Local Development

To run this application locally:

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Configure Environment Variables**:
   Create a `.env.local` file at the root. Leave Supabase URL fields empty to automatically use the **Mock LocalStorage Database Engine** for local sandboxed testing.
   ```env
   NEXT_PUBLIC_SUPABASE_URL=
   NEXT_PUBLIC_SUPABASE_ANON_KEY=
   ```

3. **Access the LMS Portal**:
   - The production portal is deployed live on Vercel at [https://stitchcreativedesignstudio.vercel.app](https://stitchcreativedesignstudio.vercel.app).
   - Alternatively, to run the development server locally, execute `npm run dev` and open `http://localhost:3000` in your browser.

4. **Demo Logins (Mock Database)**:
   - Mock credentials, student IDs, and administrator login profiles for sandbox testing are declared inside the local configuration database at `lib/mock-db.ts`. Please refer to that file to obtain testing details.

---

## 🗄️ Database Schema & Security (Supabase Deployment)

To connect the application to a live database:

1. Run the database migration script in [schema.sql](file:///C:/Users/Laptop%20Mania/Downloads/stitch_creative_design_studio/stitch_creative_design_studio/schema.sql) in your Supabase SQL Editor.
2. Fill in the `.env.local` credentials:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   ```
3. Restart your dev server. The database layer will seamlessly transition all API queries to your PostgreSQL tables.

### Row Level Security (RLS)

Security parameters are enforced at the database level:
- **Students** can only read their enrolled classes and view their own assignment grades/submissions.
- **Teachers** can manage modules, lessons, assignments, mark attendance, and submit grades for their assigned courses.
- **Administrators** possess full platform access and write audit logs for sensitive operations.
