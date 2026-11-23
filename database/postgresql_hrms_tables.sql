-- ============================================================================
-- NEXAWORK HRMS — COMPLETE POSTGRESQL DATABASE CREATION SCRIPT
-- Application Modules: Employee Master, Employee Profile, Leave Management, Org Masters
-- Target Engine      : PostgreSQL 12+
-- Generated Date     : 17-Nov-2026
-- ============================================================================

-- Optional: Create and activate dedicated schema
-- CREATE SCHEMA IF NOT EXISTS hrms;
-- SET search_path TO hrms, public;

-- Drop existing tables in reverse dependency order (Clean build for Dev/Staging)
DROP TABLE IF EXISTS leave_application_history CASCADE;
DROP TABLE IF EXISTS leave_applications CASCADE;
DROP TABLE IF EXISTS leave_balances CASCADE;
DROP TABLE IF EXISTS leave_types_master CASCADE;
DROP TABLE IF EXISTS employee_skills CASCADE;
DROP TABLE IF EXISTS employee_documents CASCADE;
DROP TABLE IF EXISTS employee_master CASCADE;
DROP TABLE IF EXISTS branches_master CASCADE;
DROP TABLE IF EXISTS designations_master CASCADE;
DROP TABLE IF EXISTS departments_master CASCADE;

-- ============================================================================
-- 1. DEPARTMENTS MASTER TABLE
-- ============================================================================
CREATE TABLE departments_master (
    department_id       BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    department_code     VARCHAR(20) NOT NULL UNIQUE,
    department_name     VARCHAR(100) NOT NULL UNIQUE,
    department_head_id  BIGINT, -- FK will be added after employee_master is created
    description         TEXT,
    is_active           BOOLEAN NOT NULL DEFAULT TRUE,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_by          VARCHAR(50) NOT NULL DEFAULT CURRENT_USER,
    updated_at          TIMESTAMPTZ,
    updated_by          VARCHAR(50)
);

CREATE INDEX idx_dept_code ON departments_master (department_code);
CREATE INDEX idx_dept_name ON departments_master (department_name);

-- ============================================================================
-- 2. DESIGNATIONS MASTER TABLE
-- ============================================================================
CREATE TABLE designations_master (
    designation_id      BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    designation_code    VARCHAR(20) NOT NULL UNIQUE,
    designation_title   VARCHAR(100) NOT NULL,
    grade_level         VARCHAR(30),
    is_active           BOOLEAN NOT NULL DEFAULT TRUE,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_by          VARCHAR(50) NOT NULL DEFAULT CURRENT_USER,
    updated_at          TIMESTAMPTZ,
    updated_by          VARCHAR(50)
);

CREATE INDEX idx_desig_code ON designations_master (designation_code);

-- ============================================================================
-- 3. BRANCHES MASTER TABLE
-- ============================================================================
CREATE TABLE branches_master (
    branch_id           BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    branch_code         VARCHAR(20) NOT NULL UNIQUE,
    branch_name         VARCHAR(100) NOT NULL,
    city                VARCHAR(60) NOT NULL DEFAULT 'Bangalore',
    state               VARCHAR(60) NOT NULL DEFAULT 'Karnataka',
    pincode             VARCHAR(10),
    address             VARCHAR(255),
    is_active           BOOLEAN NOT NULL DEFAULT TRUE,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_by          VARCHAR(50) NOT NULL DEFAULT CURRENT_USER,
    updated_at          TIMESTAMPTZ,
    updated_by          VARCHAR(50)
);

CREATE INDEX idx_branch_code ON branches_master (branch_code);

-- ============================================================================
-- 4. EMPLOYEE MASTER TABLE (Core Central Registry)
-- ============================================================================
CREATE TABLE employee_master (
    employee_id             BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    employee_code           VARCHAR(20) NOT NULL UNIQUE,
    first_name              VARCHAR(50) NOT NULL,
    middle_name             VARCHAR(50),
    last_name               VARCHAR(50) NOT NULL,
    full_name               VARCHAR(120) NOT NULL,
    gender                  VARCHAR(10) NOT NULL CONSTRAINT ck_emp_gender CHECK (gender IN ('Male', 'Female', 'Other')),
    date_of_birth           DATE NOT NULL,
    blood_group             VARCHAR(5) DEFAULT 'O+',
    marital_status          VARCHAR(20) DEFAULT 'Single' CONSTRAINT ck_emp_marital CHECK (marital_status IN ('Single', 'Married', 'Divorced', 'Widowed')),
    nationality             VARCHAR(50) DEFAULT 'Indian',
    profile_photo_url       VARCHAR(500),

    -- Employment Details
    designation_id          BIGINT REFERENCES designations_master (designation_id),
    designation             VARCHAR(100) NOT NULL,
    department_id           BIGINT REFERENCES departments_master (department_id),
    department              VARCHAR(100) NOT NULL,
    branch_id               BIGINT REFERENCES branches_master (branch_id),
    branch                  VARCHAR(100) NOT NULL DEFAULT 'Headquarters (Bangalore)',
    date_of_joining         DATE NOT NULL,
    probation_end_date      DATE,
    confirmation_date       DATE,
    employment_type         VARCHAR(30) NOT NULL DEFAULT 'Full-Time Regular' CONSTRAINT ck_emp_emptype CHECK (employment_type IN ('Full-Time Regular', 'Part-Time', 'Contract', 'Intern', 'Consultant')),
    grade                   VARCHAR(40) DEFAULT 'L4 · Senior Specialist',
    employee_status         VARCHAR(20) NOT NULL DEFAULT 'Active' CONSTRAINT ck_emp_status CHECK (employee_status IN ('Active', 'Inactive', 'Probation', 'Terminated', 'Resigned')),
    work_location           VARCHAR(100) NOT NULL DEFAULT 'Bangalore',
    shift                   VARCHAR(80) DEFAULT 'General Shift (09:30 AM – 06:30 PM IST)',
    reporting_manager_id    BIGINT REFERENCES employee_master (employee_id),
    reporting_manager_name  VARCHAR(120),

    -- Contact & Address Details
    work_email              VARCHAR(100) NOT NULL UNIQUE,
    personal_email          VARCHAR(100) UNIQUE,
    mobile_number           VARCHAR(20) NOT NULL,
    emergency_contact_name  VARCHAR(100),
    emergency_relation      VARCHAR(50),
    emergency_phone         VARCHAR(20),
    current_address         VARCHAR(250) NOT NULL,
    current_city            VARCHAR(60),
    current_state           VARCHAR(60),
    current_pincode         VARCHAR(10),
    permanent_address       VARCHAR(250) NOT NULL,
    permanent_city          VARCHAR(60),
    permanent_state         VARCHAR(60),
    permanent_pincode       VARCHAR(10),

    -- Bank & Statutory Details
    bank_name               VARCHAR(100),
    bank_branch_name        VARCHAR(100),
    bank_account_number     VARCHAR(30),
    bank_account_type       VARCHAR(30) DEFAULT 'Corporate Salary Account',
    bank_ifsc_code          VARCHAR(15),
    pan_number              VARCHAR(10) UNIQUE,
    uan_number              VARCHAR(15),
    esic_number             VARCHAR(25),
    tax_regime              VARCHAR(50) DEFAULT 'New Tax Regime (FY 2026-27)',
    ctc_annual              NUMERIC(12,2) DEFAULT 0.00 CONSTRAINT ck_emp_ctc CHECK (ctc_annual >= 0),
    currency                CHAR(3) NOT NULL DEFAULT 'INR',

    -- System Access & Roles
    system_role             VARCHAR(30) NOT NULL DEFAULT 'Employee' CONSTRAINT ck_emp_sysrole CHECK (system_role IN ('Employee', 'Supervisor', 'HR', 'Admin')),
    portal_access           VARCHAR(20) NOT NULL DEFAULT 'Enabled' CONSTRAINT ck_emp_portal CHECK (portal_access IN ('Enabled', 'Disabled')),
    last_login_at           TIMESTAMPTZ,

    -- Audit Columns
    created_by              VARCHAR(50) NOT NULL DEFAULT CURRENT_USER,
    created_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_by              VARCHAR(50),
    updated_at              TIMESTAMPTZ,
    is_active               BOOLEAN NOT NULL DEFAULT TRUE,

    -- Business Consistency Constraints
    CONSTRAINT ck_emp_age CHECK (date_of_birth <= CURRENT_DATE - INTERVAL '18 years'),
    CONSTRAINT ck_emp_doj CHECK (date_of_joining >= date_of_birth),
    CONSTRAINT ck_emp_mobile CHECK (mobile_number ~ '^[+0-9\s-]{10,20}$'),
    CONSTRAINT ck_emp_pan CHECK (pan_number IS NULL OR pan_number ~ '^[A-Z]{5}[0-9]{4}[A-Z]{1}$')
);

CREATE INDEX idx_emp_code ON employee_master (employee_code);
CREATE INDEX idx_emp_dept ON employee_master (department);
CREATE INDEX idx_emp_desig ON employee_master (designation);
CREATE INDEX idx_emp_status ON employee_master (employee_status);
CREATE INDEX idx_emp_manager ON employee_master (reporting_manager_id);
CREATE INDEX idx_emp_work_email ON employee_master (work_email);
CREATE INDEX idx_emp_mobile ON employee_master (mobile_number);

-- Add self-referential department head FK now that employee_master is present
ALTER TABLE departments_master ADD CONSTRAINT fk_dept_head FOREIGN KEY (department_head_id) REFERENCES employee_master (employee_id);

-- ============================================================================
-- 5. EMPLOYEE DOCUMENTS TABLE
-- ============================================================================
CREATE TABLE employee_documents (
    document_id         BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    employee_id         BIGINT NOT NULL REFERENCES employee_master (employee_id) ON DELETE CASCADE,
    document_title      VARCHAR(150) NOT NULL,
    document_type       VARCHAR(50) NOT NULL DEFAULT 'PDF',
    file_url            VARCHAR(500) NOT NULL,
    file_size           VARCHAR(30),
    verification_status VARCHAR(20) NOT NULL DEFAULT 'Verified' CONSTRAINT ck_doc_status CHECK (verification_status IN ('Pending', 'Verified', 'Rejected')),
    uploaded_at         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    verified_by         VARCHAR(50)
);

CREATE INDEX idx_doc_employee ON employee_documents (employee_id);

-- ============================================================================
-- 6. EMPLOYEE SKILLS TABLE
-- ============================================================================
CREATE TABLE employee_skills (
    skill_id            BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    employee_id         BIGINT NOT NULL REFERENCES employee_master (employee_id) ON DELETE CASCADE,
    skill_name          VARCHAR(100) NOT NULL,
    proficiency_level   VARCHAR(30) DEFAULT 'Proficient',
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_emp_skill UNIQUE (employee_id, skill_name)
);

CREATE INDEX idx_skill_emp ON employee_skills (employee_id);

-- ============================================================================
-- 7. LEAVE TYPES MASTER TABLE (Policy Settings)
-- ============================================================================
CREATE TABLE leave_types_master (
    leave_type_id       BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    leave_type_code     VARCHAR(20) NOT NULL UNIQUE,
    leave_type_name     VARCHAR(100) NOT NULL,
    annual_quota        NUMERIC(5,2) NOT NULL DEFAULT 0.00 CONSTRAINT ck_quota_pos CHECK (annual_quota >= 0),
    carry_forward_allowed BOOLEAN NOT NULL DEFAULT FALSE,
    max_carry_forward   NUMERIC(5,2),
    color_code          VARCHAR(20) DEFAULT '#2563eb',
    requires_attachment BOOLEAN NOT NULL DEFAULT FALSE,
    is_active           BOOLEAN NOT NULL DEFAULT TRUE,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_by          VARCHAR(50) NOT NULL DEFAULT CURRENT_USER
);

CREATE INDEX idx_leave_code ON leave_types_master (leave_type_code);

-- ============================================================================
-- 8. LEAVE BALANCES TABLE (Live Accrual Ledger)
-- ============================================================================
CREATE TABLE leave_balances (
    balance_id              BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    employee_id             BIGINT NOT NULL REFERENCES employee_master (employee_id) ON DELETE CASCADE,
    leave_type_code         VARCHAR(20) NOT NULL REFERENCES leave_types_master (leave_type_code),
    calendar_year           INTEGER NOT NULL DEFAULT 2026,
    allocated_days          NUMERIC(5,2) NOT NULL DEFAULT 0.00 CONSTRAINT ck_alloc_pos CHECK (allocated_days >= 0),
    used_days               NUMERIC(5,2) NOT NULL DEFAULT 0.00 CONSTRAINT ck_used_pos CHECK (used_days >= 0),
    pending_approval_days   NUMERIC(5,2) NOT NULL DEFAULT 0.00 CONSTRAINT ck_pend_pos CHECK (pending_approval_days >= 0),
    available_days          NUMERIC(5,2) GENERATED ALWAYS AS (allocated_days - used_days) STORED,
    updated_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_emp_leave_year UNIQUE (employee_id, leave_type_code, calendar_year)
);

CREATE INDEX idx_balance_emp ON leave_balances (employee_id, calendar_year);

-- ============================================================================
-- 9. LEAVE APPLICATIONS TABLE (Core Leave Transactions)
-- ============================================================================
CREATE TABLE leave_applications (
    leave_application_id    BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    application_number      VARCHAR(30) NOT NULL UNIQUE,
    employee_id             BIGINT NOT NULL REFERENCES employee_master (employee_id),
    employee_name           VARCHAR(120) NOT NULL,
    department              VARCHAR(100) NOT NULL,
    leave_type_code         VARCHAR(20) NOT NULL REFERENCES leave_types_master (leave_type_code),
    duration_mode           VARCHAR(20) NOT NULL DEFAULT 'Full Day' CONSTRAINT ck_duration CHECK (duration_mode IN ('Full Day', 'First Half', 'Second Half')),
    from_date               DATE NOT NULL,
    to_date                 DATE NOT NULL,
    total_days              NUMERIC(4,1) NOT NULL CONSTRAINT ck_days_pos CHECK (total_days > 0),
    reason                  TEXT NOT NULL,
    handover_to             VARCHAR(100) NOT NULL,
    emergency_phone         VARCHAR(25) NOT NULL,
    attachment_name         VARCHAR(255),
    attachment_size         VARCHAR(30),
    attachment_url          VARCHAR(500),
    status                  VARCHAR(40) NOT NULL DEFAULT 'Pending Approval' CONSTRAINT ck_leave_status CHECK (status IN (
                                'Pending Approval',
                                'Approved',
                                'Rejected',
                                'Withdrawn',
                                'Dates Blocked (Pending Regularisation)',
                                'Approved (Regularised)'
                            )),
    approver_manager_id     BIGINT REFERENCES employee_master (employee_id),
    approver_manager_name   VARCHAR(120),
    approver_remarks        TEXT,
    approved_at             TIMESTAMPTZ,
    is_manager_blocked      BOOLEAN NOT NULL DEFAULT FALSE,
    blocked_by              VARCHAR(100),
    blocked_on              DATE,
    regularised             BOOLEAN NOT NULL DEFAULT TRUE,
    regularised_on          TIMESTAMPTZ,
    created_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at              TIMESTAMPTZ,
    CONSTRAINT ck_leave_date_range CHECK (to_date >= from_date)
);

CREATE INDEX idx_leave_app_num ON leave_applications (application_number);
CREATE INDEX idx_leave_emp_id ON leave_applications (employee_id);
CREATE INDEX idx_leave_app_status ON leave_applications (status);
CREATE INDEX idx_leave_app_dates ON leave_applications (from_date, to_date);
CREATE INDEX idx_leave_approver ON leave_applications (approver_manager_id);

-- ============================================================================
-- 10. LEAVE APPLICATION HISTORY TABLE (Audit Trail)
-- ============================================================================
CREATE TABLE leave_application_history (
    history_id              BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    leave_application_id    BIGINT NOT NULL REFERENCES leave_applications (leave_application_id) ON DELETE CASCADE,
    action_type             VARCHAR(40) NOT NULL CONSTRAINT ck_hist_action CHECK (action_type IN (
                                'SUBMITTED', 'EDITED', 'WITHDRAWN', 'APPROVED',
                                'REJECTED', 'MANAGER_BLOCKED', 'REGULARISED'
                            )),
    action_by               VARCHAR(100) NOT NULL,
    action_by_role          VARCHAR(30) NOT NULL,
    comments                TEXT,
    action_timestamp        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_hist_application ON leave_application_history (leave_application_id);

-- ============================================================================
-- 11. AUDIT TIMESTAMP AUTO-UPDATE TRIGGER
-- ============================================================================
CREATE OR REPLACE FUNCTION fn_auto_update_timestamp()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_emp_master_modtime BEFORE UPDATE ON employee_master FOR EACH ROW EXECUTE FUNCTION fn_auto_update_timestamp();
CREATE TRIGGER trg_leave_app_modtime BEFORE UPDATE ON leave_applications FOR EACH ROW EXECUTE FUNCTION fn_auto_update_timestamp();

-- ============================================================================
-- 12. INITIAL SEED DATA (Aligned with Front-End Prototype)
-- ============================================================================

-- Seed Departments
INSERT INTO departments_master (department_code, department_name) VALUES
('ENG', 'Engineering'),
('HR', 'HR'),
('FIN', 'Finance'),
('SALES', 'Sales'),
('OPS', 'Operations'),
('QA', 'Quality Assurance'),
('MAINT', 'Maintenance'),
('DESIGN', 'Design & UX'),
('PROD', 'Production');

-- Seed Designations
INSERT INTO designations_master (designation_code, designation_title, grade_level) VALUES
('VP-TECH', 'VP Technology & Team Supervisor', 'L6 · Executive'),
('LEAD-ARCH', 'Senior Lead Architect', 'L5 · Principal Lead'),
('SR-DESIGN', 'Senior Product Designer', 'L4 · Senior Specialist'),
('HR-LEAD', 'HR Operations Lead', 'L4 · Senior Specialist'),
('ROBOTICS-LEAD', 'Robotics & Automation Lead', 'L4 · Senior Specialist'),
('QA-LEAD', 'QA Validation Specialist', 'L3 · Specialist'),
('MAINT-ENG', 'Plant Maintenance Engineer', 'L2 · Associate');

-- Seed Branches
INSERT INTO branches_master (branch_code, branch_name, city, state) VALUES
('HQ-BLR', 'Headquarters (Bangalore)', 'Bangalore', 'Karnataka'),
('PLANT-WFD', 'Whitefield Plant (Bangalore)', 'Bangalore', 'Karnataka'),
('DEV-CHN', 'Chennai Innovation Center', 'Chennai', 'Tamil Nadu');

-- Seed Leave Types Master
INSERT INTO leave_types_master (leave_type_code, leave_type_name, annual_quota, carry_forward_allowed, color_code) VALUES
('CL', 'Casual Leave (CL)', 12.00, FALSE, '#2563eb'),
('SL', 'Sick Leave (SL)', 10.00, FALSE, '#ef4444'),
('EL', 'Earned Leave (EL)', 18.00, TRUE, '#10b981'),
('MAT', 'Maternity/Paternity', 90.00, FALSE, '#8b5cf6'),
('COMP', 'Compensatory Off', 5.00, FALSE, '#f59e0b');

-- Seed Core Employees
INSERT INTO employee_master (
    employee_code, first_name, last_name, full_name, gender, date_of_birth, blood_group,
    designation, department, branch, date_of_joining, employment_type, grade, employee_status,
    work_email, personal_email, mobile_number, current_address, permanent_address,
    pan_number, uan_number, esic_number, bank_name, bank_account_number, bank_ifsc_code,
    system_role, portal_access
) VALUES
('EMP-1002', 'Vikram', 'Malhotra', 'Vikram Malhotra', 'Male', '1985-04-12', 'B+',
 'VP Technology & Team Supervisor', 'Engineering', 'Headquarters (Bangalore)', '2020-01-15', 'Full-Time Regular', 'L6 · Executive', 'Active',
 'vikram.m@nexasphere.io', 'vikram.personal@gmail.com', '+91 98450 11111', '101 UB City, Vittal Mallya Road, Bangalore', '101 UB City, Bangalore',
 'ABCVM1002K', '100111222333', '310111222333001', 'HDFC Bank Ltd.', '50100111222333', 'HDFC0001042',
 'Supervisor', 'Enabled'),

('EMP-2041', 'Priya', 'Sundaram', 'Priya Sundaram', 'Female', '1994-08-14', 'O+',
 'Senior Product Designer', 'Design & UX', 'Headquarters (Bangalore)', '2022-05-12', 'Full-Time Regular', 'L4 · Senior Specialist', 'Active',
 'priya.s@nexasphere.io', 'priya.sundaram.design@gmail.com', '+91 98450 67890', 'Flat 402, Green Glen Layout, Bellandur, Bangalore', '18, Temple Ring Road, Alwarpet, Chennai',
 'ABCPS1234K', '100928374615', '310928374615001', 'HDFC Bank Ltd.', '50100492819201', 'HDFC0001042',
 'Employee', 'Enabled'),

('EMP00101', 'Aarav', 'Sharma', 'Aarav Sharma', 'Male', '1992-06-15', 'O+',
 'Senior Lead Architect', 'Engineering', 'Headquarters (Bangalore)', '2023-04-10', 'Full-Time Regular', 'L5 · Principal Lead', 'Active',
 'aarav.sharma@nexasphere.com', 'aarav.personal@gmail.com', '+91 98450 12345', '42, Indiranagar 100ft Road, Bangalore', '42, Indiranagar 100ft Road, Bangalore',
 'ABCAS9988P', '100928374699', '310928374699001', 'HDFC Bank Ltd.', '50100492819299', 'HDFC0001042',
 'Employee', 'Enabled'),

('EMP00102', 'Priya', 'Patel', 'Priya Patel', 'Female', '1995-11-20', 'B+',
 'HR Operations Lead', 'HR', 'Headquarters (Bangalore)', '2024-01-15', 'Full-Time Regular', 'L4 · Senior Specialist', 'Active',
 'priya.patel@nexasphere.com', 'priya.p@gmail.com', '+91 98112 55443', '78, Koramangala 4th Block, Bangalore', '78, Koramangala 4th Block, Bangalore',
 'BKRPA9876M', '100874512984', '310874512984001', 'ICICI Bank', '001205018294', 'ICIC0000012',
 'HR', 'Enabled');

-- Link Reporting Managers
UPDATE employee_master SET reporting_manager_id = 1, reporting_manager_name = 'Vikram Malhotra (VP Tech)' WHERE employee_code IN ('EMP-2041', 'EMP00101');

-- Seed Leave Balances for Priya Sundaram
INSERT INTO leave_balances (employee_id, leave_type_code, calendar_year, allocated_days, used_days) VALUES
(2, 'CL', 2026, 12.00, 4.00),
(2, 'SL', 2026, 10.00, 2.00),
(2, 'EL', 2026, 18.00, 6.00),
(2, 'MAT', 2026, 90.00, 0.00);

-- Seed Sample Leave Applications
INSERT INTO leave_applications (
    application_number, employee_id, employee_name, department, leave_type_code, duration_mode,
    from_date, to_date, total_days, reason, handover_to, emergency_phone, status,
    approver_manager_id, approver_manager_name
) VALUES
('LR-2026-104', 2, 'Priya Sundaram', 'Design & UX', 'SL', 'Full Day',
 '2026-10-14', '2026-10-15', 2.0, 'Severe viral throat infection and fever, doctor advised 2 days rest.',
 'Arun Kumar', '+91 98401 23456', 'Pending Approval', 1, 'Vikram Malhotra'),

('LR-2026-092', 2, 'Priya Sundaram', 'Design & UX', 'CL', 'Full Day',
 '2026-09-26', '2026-09-28', 3.0, 'Attending family wedding reception in hometown.',
 'Arun Kumar', '+91 98401 23456', 'Approved', 1, 'Vikram Malhotra');

-- ============================================================================
-- END OF POSTGRESQL DDL SCRIPT
-- ============================================================================
