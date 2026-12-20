import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CalendarPlus, Edit, FilePlus2, Upload } from 'lucide-react';
import patientService from '../../services/patientService';
import { extractError } from '../../services/api';
import { getBadgeClass } from '../../utils/constants';
import { calculateAge, formatDate, formatTime } from '../../utils/formatDate';
import Loader from '../../components/common/Loader';
import Table from '../../components/common/Table';
import Modal from '../../components/common/Modal';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';

export default function PatientDetails() {
  const { id } = useParams();
  const [patient, setPatient] = useState(null);
  const [activeTab, setActiveTab] = useState('history');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [docModal, setDocModal] = useState(false);
  const [docForm, setDocForm] = useState({
    title: '',
    document_type: 'Lab Report',
    file_name: '',
    file_url: '',
    notes: '',
  });
  const [savingDoc, setSavingDoc] = useState(false);

  const loadPatient = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await patientService.getById(id);
      setPatient(data);
    } catch (err) {
      setError(extractError(err));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadPatient();
  }, [loadPatient]);

  const handleUploadDoc = async (e) => {
    e.preventDefault();
    setSavingDoc(true);
    try {
      await patientService.addDocument(id, docForm);
      setDocModal(false);
      setDocForm({ title: '', document_type: 'Lab Report', file_name: '', file_url: '', notes: '' });
      await loadPatient();
    } catch (err) {
      setError(extractError(err));
    } finally {
      setSavingDoc(false);
    }
  };

  if (loading) return <Loader label="Loading patient profile..." />;
  if (!patient) return <div className="alert alert-error">{error || 'Patient not found.'}</div>;

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="row-gap">
            <h1>
              {patient.first_name} {patient.last_name}
            </h1>
            <span className={`badge ${getBadgeClass(patient.patient_type)}`}>
              {patient.patient_type}
            </span>
          </div>
          <p>
            {patient.patient_code} • {calculateAge(patient.date_of_birth)} yrs • {patient.gender} •
            Blood Group: {patient.blood_group || 'Unknown'}
          </p>
        </div>
        <div className="header-actions">
          <Link to="/patients" className="btn btn-secondary">
            <ArrowLeft size={14} /> Back
          </Link>
          <Link to={`/appointments/book?patient_id=${patient.id}`} className="btn btn-secondary">
            <CalendarPlus size={14} /> Book Appointment
          </Link>
          <Link to={`/patients/${patient.id}/edit`} className="btn btn-primary">
            <Edit size={14} /> Edit Patient
          </Link>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 20 }}>
        <div className="card-body">
          <div className="info-grid">
            <div className="info-item"><span>Phone</span><strong>{patient.phone}</strong></div>
            <div className="info-item"><span>Email</span><strong>{patient.email || '—'}</strong></div>
            <div className="info-item"><span>Date of Birth</span><strong>{formatDate(patient.date_of_birth)}</strong></div>
            <div className="info-item"><span>Emergency Contact</span><strong>{patient.emergency_contact_name || '—'} ({patient.emergency_contact_phone || '—'})</strong></div>
            <div className="info-item"><span>Allergies</span><strong style={{ color: patient.allergies && patient.allergies !== 'None' ? '#dc2626' : undefined }}>{patient.allergies || 'None recorded'}</strong></div>
            <div className="info-item"><span>Chronic Conditions</span><strong>{patient.chronic_conditions || 'None recorded'}</strong></div>
          </div>
        </div>
      </div>

      <div className="tabs">
        {[
          { key: 'history', label: `Medical History (${patient.medical_records?.length || 0})` },
          { key: 'appointments', label: `Appointments (${patient.appointments?.length || 0})` },
          { key: 'labs', label: `Lab Tests (${patient.laboratory_tests?.length || 0})` },
          { key: 'documents', label: `Documents (${patient.documents?.length || 0})` },
          { key: 'admissions', label: `Admissions (${patient.admissions?.length || 0})` },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            className={`tab-btn ${activeTab === tab.key ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.key)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'history' && (
        <div className="card">
          <div className="card-header">
            <h3>Electronic Medical Records</h3>
            <Link to={`/medical-records/new?patient_id=${patient.id}`} className="btn btn-primary btn-sm">
              <FilePlus2 size={14} /> Add Record
            </Link>
          </div>
          <Table
            data={patient.medical_records || []}
            emptyMessage="No medical records found for this patient."
            columns={[
              { header: 'Code', key: 'record_code' },
              { header: 'Date', render: (r) => formatDate(r.visit_date) },
              { header: 'Doctor', key: 'doctor_name' },
              { header: 'Diagnosis', key: 'diagnosis' },
              { header: 'Treatment Plan', key: 'treatment_plan' },
            ]}
          />
        </div>
      )}

      {activeTab === 'appointments' && (
        <div className="card">
          <Table
            data={patient.appointments || []}
            emptyMessage="No appointments recorded."
            columns={[
              { header: 'Code', key: 'appointment_code' },
              { header: 'Date', render: (r) => `${formatDate(r.appointment_date)} • ${formatTime(r.appointment_time)}` },
              { header: 'Doctor', key: 'doctor_name' },
              { header: 'Reason', key: 'reason' },
              { header: 'Status', render: (r) => <span className={`badge ${getBadgeClass(r.status)}`}>{r.status}</span> },
            ]}
          />
        </div>
      )}

      {activeTab === 'labs' && (
        <div className="card">
          <Table
            data={patient.laboratory_tests || []}
            emptyMessage="No laboratory tests requested."
            columns={[
              { header: 'Code', key: 'lab_code' },
              { header: 'Test Name', key: 'test_name' },
              { header: 'Result', render: (r) => r.result_value || 'Pending' },
              { header: 'Status', render: (r) => <span className={`badge ${getBadgeClass(r.report_status)}`}>{r.report_status}</span> },
            ]}
          />
        </div>
      )}

      {activeTab === 'documents' && (
        <div className="card">
          <div className="card-header">
            <h3>Patient Documents</h3>
            <Button size="sm" onClick={() => setDocModal(true)}>
              <Upload size={14} /> Upload Document
            </Button>
          </div>
          <Table
            data={patient.documents || []}
            emptyMessage="No documents uploaded yet."
            columns={[
              { header: 'Title', key: 'title' },
              { header: 'Type', key: 'document_type' },
              { header: 'File', key: 'file_name' },
              { header: 'Uploaded', render: (r) => formatDate(r.created_at) },
              { header: 'Link', render: (r) => <a href={r.file_url} target="_blank" rel="noreferrer">Open</a> },
            ]}
          />
        </div>
      )}

      {activeTab === 'admissions' && (
        <div className="card">
          <Table
            data={patient.admissions || []}
            emptyMessage="No inpatient admissions recorded."
            columns={[
              { header: 'Code', key: 'admission_code' },
              { header: 'Ward / Bed', render: (r) => `${r.ward_name} (${r.bed_number})` },
              { header: 'Attending Doctor', key: 'doctor_name' },
              { header: 'Admitted', render: (r) => formatDate(r.admission_date) },
              { header: 'Status', render: (r) => <span className={`badge ${getBadgeClass(r.status)}`}>{r.status}</span> },
            ]}
          />
        </div>
      )}

      <Modal isOpen={docModal} title="Attach Patient Document" onClose={() => setDocModal(false)}>
        <form onSubmit={handleUploadDoc} className="stack-md">
          <Input
            label="Document Title"
            value={docForm.title}
            onChange={(e) => setDocForm((p) => ({ ...p, title: e.target.value }))}
            required
          />
          <Input
            label="Document Type"
            type="select"
            value={docForm.document_type}
            onChange={(e) => setDocForm((p) => ({ ...p, document_type: e.target.value }))}
            options={['ID', 'Insurance', 'Lab Report', 'Prescription', 'Imaging', 'Consent', 'Other'].map((t) => ({
              value: t,
              label: t,
            }))}
          />
          <Input
            label="File Name"
            placeholder="e.g. chest_xray_2026.pdf"
            value={docForm.file_name}
            onChange={(e) => setDocForm((p) => ({ ...p, file_name: e.target.value }))}
            required
          />
          <Input
            label="File URL / Storage Path"
            placeholder="/uploads/documents/file.pdf"
            value={docForm.file_url}
            onChange={(e) => setDocForm((p) => ({ ...p, file_url: e.target.value }))}
            required
          />
          <Input
            label="Notes"
            type="textarea"
            value={docForm.notes}
            onChange={(e) => setDocForm((p) => ({ ...p, notes: e.target.value }))}
          />
          <div className="form-actions">
            <Button variant="secondary" onClick={() => setDocModal(false)}>Cancel</Button>
            <Button type="submit" loading={savingDoc}>Save Document</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
