export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

export const APP_NAME = import.meta.env.VITE_APP_NAME || 'MedCare HMS';

export const SESSION_TIMEOUT_MINUTES =
  Number(import.meta.env.VITE_SESSION_TIMEOUT_MINUTES) || 30;

export const ROLES = [
  'Administrator',
  'Doctor',
  'Nurse',
  'Receptionist',
  'Laboratory Staff',
  'Pharmacist',
  'Accountant',
];

export const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

export const APPOINTMENT_STATUSES = [
  'Scheduled',
  'Checked In',
  'Completed',
  'Cancelled',
  'No Show',
  'Rescheduled',
];

export const LAB_STATUSES = [
  'Requested',
  'Sample Collected',
  'In Progress',
  'Completed',
  'Cancelled',
];

export const DAYS_OF_WEEK = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
];

export const STATUS_BADGE_MAP = {
  Active: 'badge-success',
  Completed: 'badge-success',
  Paid: 'badge-success',
  Approved: 'badge-success',
  Present: 'badge-success',
  Dispensed: 'badge-success',
  Scheduled: 'badge-info',
  'Checked In': 'badge-teal',
  'Sample Collected': 'badge-info',
  'In Progress': 'badge-warning',
  Partial: 'badge-warning',
  Pending: 'badge-warning',
  Late: 'badge-warning',
  Requested: 'badge-neutral',
  Rescheduled: 'badge-info',
  'On Leave': 'badge-warning',
  Unpaid: 'badge-danger',
  Cancelled: 'badge-danger',
  Rejected: 'badge-danger',
  Absent: 'badge-danger',
  'No Show': 'badge-danger',
  Inactive: 'badge-neutral',
  Admitted: 'badge-teal',
  Discharged: 'badge-neutral',
  Outpatient: 'badge-info',
  Inpatient: 'badge-warning',
};

export function getBadgeClass(status) {
  return STATUS_BADGE_MAP[status] || 'badge-neutral';
}
