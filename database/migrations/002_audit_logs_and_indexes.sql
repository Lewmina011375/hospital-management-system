-- Migration 002: Composite indexes for dashboards, billing, and pharmacy expiry queries (SQL Server / SSMS)

USE hospitalDB;
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'idx_appointments_dept_date' AND object_id = OBJECT_ID(N'dbo.appointments'))
  CREATE INDEX idx_appointments_dept_date ON dbo.appointments (department_id, appointment_date);
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'idx_bills_patient_status' AND object_id = OBJECT_ID(N'dbo.bills'))
  CREATE INDEX idx_bills_patient_status ON dbo.bills (patient_id, payment_status);
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'idx_medicines_active_expiry' AND object_id = OBJECT_ID(N'dbo.medicines'))
  CREATE INDEX idx_medicines_active_expiry ON dbo.medicines (is_active, expiry_date);
GO

IF OBJECT_ID(N'dbo.schema_migrations', N'U') IS NOT NULL
  AND NOT EXISTS (SELECT 1 FROM dbo.schema_migrations WHERE version = N'002_audit_logs_and_indexes')
BEGIN
  INSERT INTO dbo.schema_migrations (version, description)
  VALUES (N'002_audit_logs_and_indexes', N'Composite indexes for dashboards, billing, and pharmacy expiry queries');
END
GO
