import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Login from './pages/auth/Login';
import Signup from './pages/auth/SignUp';
import DashboardHome from './pages/superadmin/DashboardHome';
import Companies from './pages/superadmin/Companies';
import CompanyDetails from './pages/superadmin/CompanyDetails';
import TrainerList from './pages/superadmin/TrainerList';
import RejectedTrainers from './pages/superadmin/RejectedTrainers';
import TrainerProfile from './pages/superadmin/TrainerProfile';
import AttendanceReport from './pages/superadmin/AttendanceReport';
import SalaryCalculation from './pages/superadmin/SalaryCalculation';
import PaymentTracking from './pages/superadmin/PaymentTracking';
import FinancialReports from './pages/superadmin/FinancialReports';
import SystemAccounts from './pages/superadmin/SystemAccounts';
import Subscriptions from './pages/superadmin/Subscriptions';
import ActivityLogs from './pages/superadmin/ActivityLogs';
import TrainerDocuments from './pages/superadmin/TrainerDocuments';
import SuperAdminCollegeDetails from './pages/superadmin/SuperAdminCollegeDetails';
import TrainerAttendance from './pages/superadmin/TrainerAttendance';
import PendingApprovals from './pages/superadmin/PendingApprovals';
import CityManagement from './pages/superadmin/CityManagement';
import CityDetails from './pages/superadmin/CityDetails';
import SpocDashboard from './pages/SPOC/SpocDashboard';
import SpocCourses from './pages/SPOC/SpocCourses';
import SpocColleges from './pages/SPOC/SpocColleges';
import CollegeDetails from './pages/SPOC/CollegeDetails';
import SpocTrainers from './pages/SPOC/SpocTrainers';
// import TrainerSchedule from './pages/SPOC/TrainerSchedule';
import TrainerAnalytics from './pages/SPOC/TrainerAnalytics';
// import SpocTrainerReports from './pages/SPOC/SpocTrainerReports';
import AttendanceVerification from './pages/SPOC/AttendanceVerification';
import GeoTagVerification from './pages/SPOC/GeoTagVerification';
import Unauthorized from './pages/auth/Unauthorized';
import AuthLayout from './layouts/AuthLayout';
import MainLayout from './layouts/MainLayout';
import ProtectedRoute from './components/common/ProtectedRoute';
import TrainerDashboard from './pages/trainer/TrainerDashboard';
import TrainerScheduleView from './pages/trainer/TrainerSchedule';
import TrainerPaySlips from './pages/trainer/TrainerPaySlips';
import TrainerMyProfile from './pages/trainer/TrainerProfile';
import AccountantDashboard from './pages/accountant/AccountantDashboard';
import ForgotPassword from './pages/auth/ForgotPassword';
import VerifyEmail from './pages/auth/VerifyEmail';
import VerifyAccount from './pages/auth/VerifyAccount';
import TrainerSignup from './pages/auth/TrainerSignup';

import RoleBasedRedirect from './components/auth/RoleBasedRedirect';

import LandingPage from './pages/auth/LandingPage';
import PendingApproval from './pages/auth/PendingApproval';

function App() {
  console.log('App component rendering...');
  try {
    return (
      <AuthProvider>
        <Router>
          <Routes>
            {/* Root Landing Page */}
            <Route path="/" element={<LandingPage />} />

            {/* Redirect Helper */}
            <Route path="/redirect" element={<RoleBasedRedirect />} />

            {/* Pending Approval */}
            <Route path="/pending-approval" element={<PendingApproval />} />

            {/* Public Routes */}
            <Route element={<AuthLayout />}>
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/verify-email" element={<VerifyEmail />} />
              <Route path="/verify-account" element={<VerifyAccount />} />
              <Route path="/trainer-signup" element={<TrainerSignup />} />
              <Route path="/login/super-admin" element={<Login specificRole="SuperAdmin" />} />
              <Route path="/login/spoc-admin" element={<Login specificRole="CollegeAdmin" />} />
              <Route path="/login/accountant" element={<Login specificRole="Accountant" />} />
              <Route path="/login/trainer" element={<Login specificRole="Trainer" />} />
              <Route path="/login/spoc" element={<Login specificRole="SPOCAdmin" />} />
            </Route>
            <Route path="/unauthorized" element={<Unauthorized />} />

            {/* Protected Routes - SuperAdmin & Accountant */}
            <Route element={<ProtectedRoute allowedRoles={['SuperAdmin', 'Accountant']} />}>
              <Route element={<MainLayout />}>
                {/* Shared Routes */}
                <Route path="attendance" element={<AttendanceReport />} />
                <Route path="salary" element={<SalaryCalculation />} />
                <Route path="payments" element={<PaymentTracking />} />
                <Route path="financial-reports" element={<FinancialReports />} />
                <Route path="documents" element={<TrainerDocuments />} />

                {/* SuperAdmin Only Routes */}
                <Route element={<ProtectedRoute allowedRoles={['SuperAdmin']} />}>
                  <Route path="/dashboard" element={<DashboardHome />} />
                  <Route path="/admin" element={<Navigate to="/dashboard" replace />} /> {/* Added Redirect */}
                  <Route path="/companies" element={<Companies />} />
                  <Route path="/companies/:id" element={<CompanyDetails />} />
                  <Route path="/companies/college/:id" element={<SuperAdminCollegeDetails />} />
                  <Route path="trainers" element={<TrainerList />} />
                  <Route path="trainers/attendance" element={<TrainerAttendance />} />
                  <Route path="trainers/rejected" element={<RejectedTrainers />} />
                  <Route path="trainers/:id" element={<TrainerProfile />} />
                  <Route path="accounts" element={<SystemAccounts />} />
                  <Route path="approvals" element={<PendingApprovals />} />
                  <Route path="cities" element={<CityManagement />} />
                  <Route path="cities/:cityName" element={<CityDetails />} />
                  <Route path="subscriptions" element={<Subscriptions />} />
                  <Route path="logs" element={<ActivityLogs />} />
                  <Route path="/" element={<Navigate to="/dashboard" replace />} />
                </Route>
              </Route>
            </Route>

            {/* Accountant Routes */}
            <Route element={<ProtectedRoute allowedRoles={['Accountant']} />}>
              <Route path="/accountant" element={<MainLayout />}>
                <Route path="dashboard" element={<AccountantDashboard />} />
                {/* Shared Financial Routes */}
                <Route path="salary" element={<SalaryCalculation />} />
                <Route path="payments" element={<PaymentTracking />} />
                <Route path="financial-reports" element={<FinancialReports />} />
                <Route path="documents" element={<TrainerDocuments />} />
                <Route path="" element={<Navigate to="/accountant/dashboard" replace />} />
              </Route>
            </Route>

            {/* SPOC Admin Routes */}
            <Route element={<ProtectedRoute allowedRoles={['SPOCAdmin']} />}>
              <Route path="/spoc" element={<MainLayout />}>
                <Route path="dashboard" element={<SpocDashboard />} />
                {/* <Route path="courses" element={<SpocCourses />} /> */}
                <Route path="colleges" element={<SpocColleges />} />
                <Route path="college/:id" element={<CollegeDetails />} />
                <Route path="trainers" element={<SpocTrainers />} />
                {/* <Route path="trainers/:id/schedule" element={<TrainerSchedule />} /> */}
                <Route path="trainers/:id/analytics" element={<TrainerAnalytics />} />
                {/* <Route path="trainers/:id/reports" element={<SpocTrainerReports />} /> */}
                <Route path="attendance" element={<AttendanceVerification />} />
                <Route path="geo-verification" element={<GeoTagVerification />} />

                <Route path="" element={<Navigate to="/spoc/dashboard" replace />} />
              </Route>
            </Route>

            {/* Trainer Routes */}
            <Route element={<ProtectedRoute allowedRoles={['Trainer']} />}>
              <Route path="/trainer" element={<MainLayout />}>
                <Route path="dashboard" element={<TrainerDashboard />} />
                <Route path="" element={<Navigate to="/trainer/dashboard" replace />} /> {/* Handles /trainer -> /trainer/dashboard */}
                <Route path="schedule" element={<TrainerScheduleView />} />
                <Route path="pay-slips" element={<TrainerPaySlips />} />
                <Route path="profile" element={<TrainerMyProfile />} />
              </Route>
            </Route>

            {/* Catch all - redirect to login */}
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </Router>
      </AuthProvider>
    );
  } catch (error) {
    console.error('App render error:', error);
    return <div style={{ padding: '20px', color: 'red' }}>Error: {error.message}</div>;
  }
}

export default App;
