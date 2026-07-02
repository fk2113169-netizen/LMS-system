# LMS System Design Prompt for Stitch

## Project Overview
Design a modern, scalable Learning Management System (LMS) with role-based authentication, comprehensive educational features, and enterprise-grade security for Supabase + Vercel deployment.

---

## Core Requirements

### Authentication & Access Control
1. **Three Separate Login Portals** (distinct visual flows):
   - **Admin Dashboard Login**
   - **Teacher Portal Login**
   - **Student Portal Login**

2. **Student First-Time Onboarding Flow**:
   - Landing page with "Login with ID" option
   - ID input field (auto-generated unique format: STU-XXXXX-XXXXXX)
   - After valid ID verification, redirect to password setup
   - Password setup form (strength indicators, confirmation field)
   - Success screen with login credentials confirmation
   - Redirect to Student Dashboard

3. **Teacher & Admin Login**:
   - Email/Username input
   - Password input
   - "Forgot Password?" recovery link
   - Multi-factor authentication (MFA) toggle option for admins

---

## Design System Components

### Visual Hierarchy
- **Brand Colors**: Professional blue/teal palette with accent colors
- **Typography**: Modern sans-serif (Inter, Poppins, or similar)
- **Spacing & Grid**: 8px base grid system
- **Icons**: Consistent iconography set for all actions
- **Shadows & Depth**: Subtle elevation for component hierarchy

### Responsive Breakpoints
- Desktop: 1920px, 1440px, 1366px
- Tablet: 768px
- Mobile: 375px, 414px

---

## Admin Dashboard Design

### Left Sidebar Navigation
- Dashboard (Overview)
- User Management (Teachers, Students, Admins)
- Course Management
- Analytics & Reports
- System Settings
- Security & Compliance
- Content Library
- Support & Help
- Logout

### Dashboard Main Content Areas

**1. Overview/Analytics Section**:
- Key metrics cards: Total Students, Total Teachers, Active Courses, Total Enrollments
- Charts: User growth over time, course completion rates, login activity
- Recent activities feed
- System health status

**2. User Management**:
- Teacher management table (Add, Edit, Delete, Assign Courses)
- Student management table (View, Generate IDs in bulk, Reset Password, Suspend)
- Student ID generation modal (single/batch generation with download)
- Admin management (role assignment, permissions)

**3. Course Management**:
- Create new course modal
- Course listing with filters (Active, Draft, Archived)
- Course details page: syllabus, modules, enrollments
- Bulk operations (archive, delete, duplicate)

**4. Analytics & Reports**:
- Student engagement dashboard
- Course performance metrics
- Teacher activity reports
- System usage reports with exportable data

**5. Settings**:
- General system settings
- Email configuration
- Security policies
- Data retention policies
- Backup & recovery options

---

## Teacher Dashboard Design

### Left Sidebar Navigation
- Dashboard (Overview)
- My Courses
- Class Management
- Assignments & Grading
- Students
- Announcements
- Resources
- Profile & Settings
- Logout

### Dashboard Main Content Areas

**1. Overview**:
- Active courses count
- Total students enrolled
- Pending assignments to grade
- Recent student submissions
- Upcoming deadlines

**2. My Courses**:
- Course cards (with course code, enrolled students count)
- Quick actions: View, Edit, Settings, Analytics
- Course creation modal
- Course detail page:
  - Course description
  - Module list with drag-drop reordering
  - Student enrollment list with status
  - Gradebook integration

**3. Class Management**:
- Student list per class
- Attendance tracking interface
- Bulk email to students
- Class announcements

**4. Assignments & Grading**:
- Assignment creation form
- Assignment list with submission status
- Grading interface with rubric
- Bulk feedback options
- Grade distribution charts

**5. Announcements**:
- Create announcement form
- Announcement scheduling
- View by class/all students
- Edit/delete options

**6. Resources**:
- Upload educational materials
- File organization (folders)
- Share resources with specific classes
- Resource preview capabilities

---

## Student Dashboard Design

### Left Sidebar Navigation
- Dashboard (Overview)
- My Courses
- Assignments & Submissions
- Grades
- Messages
- Progress & Analytics
- Downloads (Study Materials)
- Profile & Settings
- Logout

### Dashboard Main Content Areas

**1. Overview**:
- Enrolled courses (card layout)
- Current week's assignments
- Progress overview (percentage complete per course)
- Upcoming deadlines
- Recent announcements
- Quick access to favorite courses

**2. My Courses**:
- Course cards with progress bars
- Course modules list
- Course syllabus/description
- Enrolled teacher info with contact
- Course resources section
- Discussion forum preview

**3. Assignments & Submissions**:
- Assignment list with due dates
- Filter by: All, Pending, Submitted, Graded
- Assignment details view:
  - Instructions
  - Rubric (if available)
  - Due date countdown
  - Submission status
  - Upload assignment modal (drag-drop file upload)
  - View feedback from teacher

**4. Grades**:
- Grade card per course
- Overall GPA/Score calculation
- Grade breakdown by assignment
- Detailed grade feedback view
- Grade scale reference

**5. Progress & Analytics**:
- Course completion percentage
- Time spent per course
- Assignment completion status
- Learning path progress
- Skill badges/achievements

**6. Messages**:
- Direct messaging with teachers/peers
- Discussion forums per course
- Notification center
- Compose new message interface

**7. Profile**:
- Student information (Name, ID, Email, Phone)
- Profile picture upload
- Password change form
- Account security settings
- Learning preferences
- Notification settings

---

## Key Pages & Modals to Design

### Authentication Flow Pages
1. Login portal selection screen (Admin/Teacher/Student tabs)
2. Student ID login page
3. Student password setup page (with strength indicator)
4. Standard login page (Teachers/Admins)
5. Forgot password page
6. Password reset page
7. MFA setup/verification page
8. Session timeout warning

### Core Feature Pages
1. Course detail page (Multi-tab: Overview, Modules, Gradebook, Resources, Discussions)
2. Assignment detail & submission page
3. Grading/Feedback page
4. User profile page
5. Settings pages (appearance, notifications, privacy)
6. Search results page
7. Error pages (404, 403, 500, Connection Error)
8. Loading states & skeleton screens

### Modals & Dialogs
1. Create/Edit course modal
2. Create/Edit assignment modal
3. Create announcement modal
4. User creation modal
5. Bulk student ID generation modal
6. Confirmation dialogs (delete, archive, etc.)
7. File upload modals
8. Feedback/comment modals

---

## Security & Data Protection UI Elements

1. **Password Strength Indicator**:
   - Visual bar showing weak/fair/strong/very strong
   - Requirements checklist (length, uppercase, numbers, symbols)

2. **Session & Activity Indicators**:
   - Last login time display
   - Active sessions list
   - "Logout all devices" option

3. **Data Privacy Notices**:
   - Clear data collection notices during signup
   - Privacy policy links
   - GDPR/data handling disclaimers

4. **Audit Trail (Admin Only)**:
   - User activity logs with timestamps
   - Data access logs
   - System change logs

---

## Mobile Responsiveness Considerations

1. **Navigation**: Hamburger menu for mobile navigation
2. **Cards**: Stack to single column on mobile
3. **Tables**: Convert to card/list view on mobile
4. **Forms**: Full-width inputs on mobile
5. **File Upload**: Mobile camera/gallery access for assignments
6. **Bottom Navigation**: Option for mobile tab bar navigation
7. **Gesture Support**: Swipe actions for delete/archive on mobile

---

## Dark Mode Support
Design both light and dark theme variants:
- Toggle in settings
- Respect system preference
- Maintain contrast ratios (WCAG AA minimum)

---

## Accessibility Requirements
1. WCAG 2.1 AA compliance minimum
2. Keyboard navigation support
3. Screen reader friendly labels
4. Color contrast ratios: 4.5:1 for text
5. Focus indicators on all interactive elements
6. Semantic HTML structure indicated in wireframes

---

## File Organization in Stitch
```
├── 00-Design System
│   ├── Colors & Tokens
│   ├── Typography
│   ├── Spacing & Grid
│   ├── Icons
│   ├── Button Styles
│   └── Card Components
├── 01-Authentication
│   ├── Portal Selection
│   ├── Student Onboarding Flow
│   ├── Login Pages
│   ├── Password Reset Flow
│   └── MFA Setup
├── 02-Admin Dashboard
│   ├── Layout & Navigation
│   ├── Overview/Analytics
│   ├── User Management
│   ├── Course Management
│   ├── System Settings
│   └── Modals
├── 03-Teacher Dashboard
│   ├── Layout & Navigation
│   ├── Overview
│   ├── Courses & Class Management
│   ├── Assignments & Grading
│   └── Modals
├── 04-Student Dashboard
│   ├── Layout & Navigation
│   ├── Overview
│   ├── Course View
│   ├── Assignments & Submissions
│   ├── Grades & Progress
│   └── Messages
├── 05-Shared Components
│   ├── Headers
│   ├── Footers
│   ├── Dialogs
│   ├── Notifications
│   ├── Data Tables
│   └── Forms
├── 06-Specifications
│   ├── Component Specs
│   ├── Interaction Specs
│   ├── Animation Guidelines
│   └── Export Assets
└── 07-Prototypes
    ├── User Flows
    └── Interaction Demos
```

---

## Deliverables Expected from Design
1. Complete wireframes for all pages
2. High-fidelity mockups (minimum for key pages)
3. Interactive prototype showing user flows
4. Component library with all reusable elements
5. Design specifications document
6. Responsive breakpoint variations
7. Dark mode variants
8. Accessibility annotations
9. All assets exported (SVG/PNG for icons, fonts, etc.)
10. Color codes and typography specifications for developers

---

## Design Notes
- Keep interface clean and intuitive for users of varying technical skill levels
- Prioritize accessibility throughout
- Design for performance (optimize images, consider load times)
- Ensure consistency across all three portals while maintaining role-specific functionality
- Include loading states and empty states for all data-driven components
- Design error states with helpful messages
- Consider mobile-first approach for responsive design
- Use progressive disclosure to avoid overwhelming users with information
