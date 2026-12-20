-- Migration 001: Initial Hospital Management System Schema (SQL Server / SSMS)
-- Execute ../schema.sql on a fresh SQL Server instance first.

USE hospitalDB;
GO

IF OBJECT_ID(N'dbo.schema_migrations', N'U') IS NULL
BEGIN
  CREATE TABLE dbo.schema_migrations (
    id INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
    version NVARCHAR(50) NOT NULL UNIQUE,
    description NVARCHAR(255) NOT NULL,
    applied_at DATETIME2 NOT NULL DEFAULT SYSDATETIME()
  );
END
GO

IF NOT EXISTS (SELECT 1 FROM dbo.schema_migrations WHERE version = N'001_initial_schema')
BEGIN
  INSERT INTO dbo.schema_migrations (version, description)
  VALUES (N'001_initial_schema', N'Baseline HMS SQL Server schema covering all specification modules');
END
GO
