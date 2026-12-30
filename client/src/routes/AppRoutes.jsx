import { Navigate, Route, Routes } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import MainLayout from '../components/layout/MainLayout';

import Login from '../pages/auth/Login';
import Register from '../pages/auth/Register';
import ForgotPassword from '../pages/auth/ForgotPassword';
import Dashboard from '../pages/dashboard/Dashboard';
import PatientList from '../pages/patients/PatientList';
import AddPatient from '../pages/patients/AddPatient';
import EditPatient from '../pages/patients/EditPatient';
import PatientDetails from '../pages/patients/PatientDetails';
import DoctorList from '../pages/doctors/DoctorList';
import AddDoctor from '../pages/doctors/AddDoctor';
import DoctorDetails from '../pages/doctors/DoctorDetails';
import AppointmentList from '../pages/appointments/AppointmentList';
import BookAppointment from '../pages/appointments/BookAppointment';
import AppointmentCalendar from '../pages/appointments/AppointmentCalendar';
import MedicalRecords from '../pages/medical-records/MedicalRecords';
import AddMedicalRecord from '../pages/medical-records/AddMedicalRecord';
import LabTests from '../pages/laboratory/LabTests';
import LabResults from '../pages/laboratory/LabResults';
import MedicineList from '../pages/pharmacy/MedicineList';
import AddMedicine from '../pages/pharmacy/AddMedicine';
import StockManagement from '../pages/pharmacy/StockManagement';
import BillingList from '../pages/billing/BillingList';
import CreateBill from '../pages/billing/CreateBill';
import PaymentList from '../pages/billing/PaymentList';
import StaffList from '../pages/staff/StaffList';
import AddStaff from '../pages/staff/AddStaff';
import Attendance from '../pages/staff/Attendance';
import PatientReports from '../pages/reports/PatientReports';
import RevenueReports from '../pages/reports/RevenueReports';
import PharmacyReports from '../pages/reports/PharmacyReports';

function ProtectedRoute({ children, roles }) {
  const { isAuthenticated, hasRole } = useAuth();
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  if (roles && !hasRole(...roles)) {
    return <Navigate to="/dashboard" replace />;
  }
  return children;
}

export default function AppRoutes() {
  const { isAuthenticated } = useAuth();

  return (
    <Routes>
      <Route
        path="/login"
        element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <Login />}
      />
      <Route
        path="/register"
        element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <Register />}
      />
      <Route path="/forgot-password" element={<ForgotPassword />} />

      <Route
        path="/"
        element={
          <ProtectedRoute>
            <MainLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />

        <Route path="patients" element={<PatientList />} />
        <Route path="patients/new" element={<AddPatient />} />
        <Route path="patients/:id" element={<PatientDetails />} />
        <Route path="patients/:id/edit" element={<EditPatient />} />

        <Route path="doctors" element={<DoctorList />} />
        <Route path="doctors/new" element={<ProtectedRoute roles={['Administrator']}><AddDoctor /></ProtectedRoute>} />
        <Route path="doctors/:id" element={<DoctorDetails />} />

        <Route path="appointments" element={<AppointmentList />} />
        <Route path="appointments/book" element={<BookAppointment />} />
        <Route path="appointments/calendar" element={<AppointmentCalendar />} />

        <Route path="medical-records" element={<MedicalRecords />} />
        <Route path="medical-records/new" element={<AddMedicalRecord />} />

        <Route path="laboratory" element={<LabTests />} />
        <Route path="laboratory/results" element={<LabResults />} />

        <Route path="pharmacy" element={<MedicineList />} />
        <Route path="pharmacy/add" element={<ProtectedRoute roles={['Administrator', 'Pharmacist']}><AddMedicine /></ProtectedRoute>} />
        <Route path="pharmacy/stock" element={<StockManagement />} />

        <Route path="billing" element={<ProtectedRoute roles={['Administrator', 'Accountant', 'Receptionist']}><BillingList /></ProtectedRoute>} />
        <Route path="billing/create" element={<ProtectedRoute roles={['Administrator', 'Accountant', 'Receptionist']}><CreateBill /></ProtectedRoute>} />
        <Route path="billing/payments" element={<ProtectedRoute roles={['Administrator', 'Accountant', 'Receptionist']}><PaymentList /></ProtectedRoute>} />

        <Route path="staff" element={<ProtectedRoute roles={['Administrator', 'Accountant', 'Receptionist']}><StaffList /></ProtectedRoute>} />
        <Route path="staff/new" element={<ProtectedRoute roles={['Administrator']}><AddStaff /></ProtectedRoute>} />
        <Route path="staff/attendance" element={<Attendance />} />

        <Route path="reports" element={<Navigate to="/reports/patients" replace />} />
        <Route path="reports/patients" element={<PatientReports />} />
        <Route path="reports/revenue" element={<RevenueReports />} />
        <Route path="reports/pharmacy" element={<PharmacyReports />} />
      </Route>

      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
