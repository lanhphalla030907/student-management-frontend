import { createBrowserRouter } from 'react-router'
import { AppLayout } from '../components/layout/AppLayout'
import {
  GuestOnly,
  RequireAuth,
  RequireRole,
} from '../features/auth/components/AuthRoutes'
import { LoginPage } from '../features/auth/pages/LoginPage'
import { RegisterPage } from '../features/auth/pages/RegisterPage'
import { RoleHomePage } from '../features/auth/pages/RoleHomePage'
import { StudentListPage } from '../features/students/pages/StudentListPage'
import { ClassGroupsPage } from '../features/class-groups/pages/ClassGroupsPage'
import { ClassGroupDetailPage } from '../features/class-groups/pages/ClassGroupDetailPage'
import { HomeroomAssignmentsPage } from '../features/homeroom-assignments/pages/HomeroomAssignmentsPage'
import { CoursesPage } from '../features/courses/pages/CoursesPage'
import { CourseDetailPage } from '../features/courses/pages/CourseDetailPage'
import { CourseOfferingsPage } from '../features/course-offerings/pages/CourseOfferingsPage'
import { EnrollmentsPage } from '../features/enrollments/pages/EnrollmentsPage'
import { TeachersPage } from '../features/teachers/pages/TeachersPage'
import { AttendancePage } from '../features/attendance/pages/AttendancePage'
import { ParentAttendancePage } from '../features/parent-portal/pages/ParentAttendancePage'
import { ParentAcademicPerformancePage } from '../features/parent-portal/pages/ParentAcademicPerformancePage'
import { ParentDashboardPage } from '../features/parent-portal/pages/ParentDashboardPage'
import { ParentFinancePage } from '../features/parent-portal/pages/ParentFinancePage'
import { AcademicPeriodsPage } from '../features/academic-periods/pages/AcademicPeriodsPage'
import { StudentDetailPage } from '../features/students/pages/StudentDetailPage'
import { AssessmentsPage } from '../features/assessments/pages/AssessmentsPage'
import { AssessmentScoresPage } from '../features/assessments/pages/AssessmentScoresPage'
import {
  GradeDetailPage,
  GradesPage,
} from '../features/grades/pages/GradesPages'
import { RankingsPage } from '../features/rankings/pages/RankingsPage'
import { HonorRollPage } from '../features/rankings/pages/HonorRollPage'
import { FeeStructuresPage } from '../features/fee-structures/pages/FeeStructuresPage'
import { FeeStructureDetailPage } from '../features/fee-structures/pages/FeeStructureDetailPage'
import { InvoicesPage } from '../features/invoices/pages/InvoicesPage'
import { InvoiceDetailPage } from '../features/invoices/pages/InvoiceDetailPage'
import { PaymentsPage } from '../features/payments/pages/PaymentsPage'
import { PaymentDetailPage } from '../features/payments/pages/PaymentDetailPage'
import { FinancialReportsPage } from '../features/financial-reports/pages/FinancialReportsPage'
import { FinancialDashboardPage } from '../features/financial-reports/pages/FinancialDashboardPage'
import { TimetablePage } from '../features/timetable/pages/TimetablePage'
import { ParentAnnouncementsPage, ParentAnnouncementDetailPage } from '../features/parent-portal/pages/ParentAnnouncementsPage'
import { ParentSchoolEventsPage, ParentSchoolEventDetailPage } from '../features/parent-portal/pages/ParentSchoolEventsPage'
import { AnnouncementsPage } from '../features/announcements/pages/AnnouncementsPage'
import { SchoolEventsPage } from '../features/school-events/pages/SchoolEventsPage'
import { SchoolEventDetailPage } from '../features/school-events/pages/SchoolEventDetailPage'

export const router = createBrowserRouter([
  {
    element: <GuestOnly />,
    children: [
      {
        path: '/login',
        element: <LoginPage />,
      },
      {
        path: '/register',
        element: <RegisterPage />,
      },
    ],
  },
  {
    path: '/',
    element: <AppLayout />,
    children: [
      {
        index: true,
        element: <RoleHomePage />,
      },
      {
        element: <RequireAuth />,
        children: [
          {
            element: <RequireRole route="students" />,
            children: [{ path: 'students', element: <StudentListPage /> }],
          },
          {
            element: <RequireRole route="assessments" />,
            children: [
              { path: 'assessments', element: <AssessmentsPage /> },
              {
                path: 'assessments/:assessmentId/scores',
                element: <AssessmentScoresPage />,
              },
              {
                path: 'students/:studentId/grades',
                element: <GradesPage scope="student" />,
              },
              {
                path: 'course-offerings/:courseOfferingId/grades',
                element: <GradesPage scope="courseOffering" />,
              },
              {
                path: 'students/:studentId/course-offerings/:courseOfferingId/grades',
                element: <GradeDetailPage />,
              },
            ],
          },
          {
            element: <RequireRole route="classGroups" />,
            children: [
              { path: 'class-groups', element: <ClassGroupsPage /> },
              {
                path: 'class-groups/:id',
                element: <ClassGroupDetailPage />,
              },
            ],
          },
          {
            element: <RequireRole route="homeroomAssignments" />,
            children: [
              {
                path: 'homeroom-assignments',
                element: <HomeroomAssignmentsPage />,
              },
            ],
          },
          {
            element: <RequireRole route="attendance" />,
            children: [{ path: 'attendance', element: <AttendancePage /> }],
          },
          {
            element: <RequireRole route="parentPortal" />,
            children: [
              {
                path: 'parent/dashboard',
                element: <ParentDashboardPage />,
              },
              {
                path: 'parent/attendance',
                element: <ParentAttendancePage />,
              },
              {
                path: 'parent/academic-performance',
                element: <ParentAcademicPerformancePage />,
              },
              {
                path: 'parent/finance',
                element: <ParentFinancePage />,
              },
              {
                path: 'parent/announcements',
                element: <ParentAnnouncementsPage />,
              },
              {
                path: 'parent/announcements/:id',
                element: <ParentAnnouncementDetailPage />,
              },
              {
                path: 'parent/school-events',
                element: <ParentSchoolEventsPage />,
              },
              {
                path: 'parent/school-events/:id',
                element: <ParentSchoolEventDetailPage />,
              },
            ],
          },
          {
            element: <RequireRole route="courses" />,
            children: [
              { path: 'courses', element: <CoursesPage /> },
              { path: 'courses/:id', element: <CourseDetailPage /> },
            ],
          },
          {
            element: <RequireRole route="courseOfferings" />,
            children: [
              {
                path: 'course-offerings',
                element: <CourseOfferingsPage />,
              },
            ],
          },
          {
            element: <RequireRole route="enrollments" />,
            children: [{ path: 'enrollments', element: <EnrollmentsPage /> }],
          },
          {
            element: <RequireRole route="teachers" />,
            children: [{ path: 'teachers', element: <TeachersPage /> }],
          },
          {
            element: <RequireRole route="academicPeriods" />,
            children: [{ path: 'academic-periods', element: <AcademicPeriodsPage /> }],
          },
          {
            element: <RequireRole route="academicPeriods" />,
            children: [
              { path: 'school-events', element: <SchoolEventsPage /> },
              { path: 'school-events/:id', element: <SchoolEventDetailPage /> },
              { path: 'announcements', element: <AnnouncementsPage /> },
            ],
          },
          {
            element: <RequireRole route="rankings" />,
            children: [{ path: 'rankings', element: <RankingsPage /> }],
          },
          {
            element: <RequireRole route="rankings" />,
            children: [{ path: 'honor-roll', element: <HonorRollPage /> }],
          },
          {
            element: <RequireRole route="students" />,
            children: [{ path: 'students/:id', element: <StudentDetailPage /> }],
          },
          {
            element: <RequireRole route="financialManagement" />,
            children: [
              { path: 'fee-structures', element: <FeeStructuresPage /> },
              {
                path: 'fee-structures/:id',
                element: <FeeStructureDetailPage />,
              },
              { path: 'invoices', element: <InvoicesPage /> },
              { path: 'invoices/:id', element: <InvoiceDetailPage /> },
              { path: 'payments', element: <PaymentsPage /> },
              { path: 'payments/:id', element: <PaymentDetailPage /> },
              {
                path: 'financial-dashboard',
                element: <FinancialDashboardPage />,
              },
              {
                path: 'financial-reports',
                element: <FinancialReportsPage />,
              },
            ],
          },
          {
            element: <RequireRole route="timetable" />,
            children: [{ path: 'timetable', element: <TimetablePage /> }],
          },
        ],
      },
    ],
  },
])
