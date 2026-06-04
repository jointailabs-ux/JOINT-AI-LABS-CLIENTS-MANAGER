-- Supabase PostgreSQL Schema for Forge CMS

-- Use pgcrypto for encryption functions
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. ROLES AND USERS
CREATE TYPE user_role AS ENUM ('admin', 'partner', 'staff');

CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  full_name TEXT,
  role user_role DEFAULT 'staff' NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- App Config for PIN
CREATE TABLE IF NOT EXISTS public.app_config (
  key TEXT PRIMARY KEY,
  value_hash TEXT NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- 2. CUSTOMERS
CREATE TABLE IF NOT EXISTS public.customers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT,
  phone TEXT,
  company_name TEXT,
  custom_details JSONB DEFAULT '[]'::JSONB,
  is_deleted BOOLEAN DEFAULT false NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- 3. APPLICATIONS
CREATE TABLE IF NOT EXISTS public.applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID REFERENCES public.customers(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  url TEXT,
  status TEXT DEFAULT 'active' NOT NULL, -- active, maintenance, archived
  tech_stack TEXT[],
  
  -- Project specifics
  domain_names TEXT[] DEFAULT '{}'::TEXT[],
  domain_account_id TEXT,
  domain_password TEXT,
  
  database_account_id TEXT,
  database_account_password TEXT,
  database_id TEXT,
  database_password TEXT,
  database_company TEXT,

  host_id TEXT,
  host_password TEXT,
  hosting_company TEXT,
  host_name TEXT,
  
  project_start_date DATE,
  project_end_date DATE,
  yearly_payment_due_date DATE,
  hosting_renew_date DATE,
  domain_renew_date DATE,
  
  image_urls TEXT[] DEFAULT '{}'::TEXT[],
  custom_details JSONB DEFAULT '[]'::JSONB,

  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- 4. CREDENTIALS (Encrypted storage - kept for general purpose)
CREATE TABLE IF NOT EXISTS public.credentials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  app_id UUID REFERENCES public.applications(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  username TEXT,
  encrypted_password TEXT NOT NULL,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- 5. TASKS
CREATE TYPE task_priority AS ENUM ('low', 'medium', 'high');
CREATE TYPE task_status AS ENUM ('pending', 'in-progress', 'completed');

CREATE TABLE IF NOT EXISTS public.tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  app_id UUID REFERENCES public.applications(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  status task_status DEFAULT 'pending' NOT NULL,
  priority task_priority DEFAULT 'medium' NOT NULL,
  due_date DATE,
  demo_date DATE, -- Added demo_date
  progress_details TEXT, -- Added progress_details
  assigned_to UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- 6. TASK COMMENTS
CREATE TABLE IF NOT EXISTS public.task_comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id UUID REFERENCES public.tasks(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE DEFAULT auth.uid() NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);


-- 8. FINANCIALS
CREATE TABLE IF NOT EXISTS public.financials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  app_id UUID REFERENCES public.applications(id) ON DELETE CASCADE NOT NULL,
  
  -- Updated costing fields
  development_cost DECIMAL(12, 2) DEFAULT 0.00 NOT NULL,
  maintenance_cost_yearly DECIMAL(12, 2) DEFAULT 0.00 NOT NULL,
  domain_charges DECIMAL(12, 2) DEFAULT 0.00 NOT NULL,
  hosting_charges DECIMAL(12, 2) DEFAULT 0.00 NOT NULL,
  database_charges DECIMAL(12, 2) DEFAULT 0.00 NOT NULL,
  ai_token_charges DECIMAL(12, 2) DEFAULT 0.00 NOT NULL,
  other_charges DECIMAL(12, 2) DEFAULT 0.00 NOT NULL,
  
  advance_paid DECIMAL(12, 2) DEFAULT 0.00 NOT NULL,
  advance_date DATE,
  next_renewal_date DATE,
  
  total_cost DECIMAL(12, 2) DEFAULT 0.00 NOT NULL, -- Calculated usually
  currency TEXT DEFAULT 'INR' NOT NULL,
  billing_cycle TEXT DEFAULT 'yearly' NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- 8. PAYMENTS
CREATE TABLE IF NOT EXISTS public.payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  app_id UUID REFERENCES public.applications(id) ON DELETE CASCADE NOT NULL,
  amount DECIMAL(12, 2) NOT NULL,
  payment_date DATE DEFAULT current_date NOT NULL,
  status TEXT DEFAULT 'completed' NOT NULL, -- pending, completed, failed
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- 9. AUDIT LOGS
CREATE TABLE IF NOT EXISTS public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id),
  action TEXT NOT NULL, -- CREATE, UPDATE, DELETE, ACCESS_CREDENTIAL
  table_name TEXT NOT NULL,
  record_id UUID,
  details JSONB,
  ip_address TEXT,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- INDEXES FOR PERFORMANCE
CREATE INDEX IF NOT EXISTS idx_apps_customer ON public.applications(customer_id);
CREATE INDEX IF NOT EXISTS idx_tasks_app ON public.tasks(app_id);
CREATE INDEX IF NOT EXISTS idx_tasks_status ON public.tasks(status);
CREATE INDEX IF NOT EXISTS idx_tasks_due ON public.tasks(due_date);
CREATE INDEX IF NOT EXISTS idx_credentials_app ON public.credentials(app_id);
CREATE INDEX IF NOT EXISTS idx_payments_app ON public.payments(app_id);

-- ROW LEVEL SECURITY (RLS)
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.app_config ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.credentials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.task_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.financials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- POLICIES

-- Admin Policy (Full Access)
CREATE POLICY admin_all ON public.profiles FOR ALL TO authenticated USING (
  (SELECT role FROM public.profiles WHERE id = auth.uid()) = 'admin'
);

-- Helper function to check if user is admin
CREATE OR REPLACE FUNCTION is_admin() RETURNS BOOLEAN AS $$
  BEGIN
    RETURN (SELECT role = 'admin' FROM public.profiles WHERE id = auth.uid());
  END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Profiles: Users can view all, but edit only their own (Admin can edit all)
CREATE POLICY view_profiles ON public.profiles FOR SELECT TO authenticated USING (true);
CREATE POLICY update_own_profile ON public.profiles FOR UPDATE TO authenticated USING (auth.uid() = id OR is_admin());

-- Customers: Staff can view/create/update, Admin can delete (soft delete handled via is_deleted)
CREATE POLICY staff_customer_policy ON public.customers FOR ALL TO authenticated USING (true);

-- Applications: Same as customers
CREATE POLICY staff_app_policy ON public.applications FOR ALL TO authenticated USING (true);

-- Tasks: Users can view all, update if assigned (Admin/Partner can update all)
CREATE POLICY view_tasks ON public.tasks FOR SELECT TO authenticated USING (true);
CREATE POLICY modify_tasks ON public.tasks FOR ALL TO authenticated USING (
  is_admin() OR 
  (SELECT role FROM public.profiles WHERE id = auth.uid()) = 'partner' OR
  assigned_to = auth.uid() OR
  EXISTS (SELECT 1 FROM public.tasks t WHERE t.id = tasks.id AND t.assigned_to IS NULL)
);

-- Task Comments: All authenticated users can view/create comments
CREATE POLICY staff_comments_policy ON public.task_comments FOR ALL TO authenticated USING (true);

----------------------------------------------------------------------
-- 4. STORAGE BUCKETS (FOR MEDIA UPLOADS)
----------------------------------------------------------------------
-- Note: You MUST run this if you encounter "Bucket not found" or "Row Level Security" errors!

-- Create a new public bucket for project images
insert into storage.buckets (id, name, public)
values ('project_images', 'project_images', true)
on conflict (id) do nothing;

-- Drop previous restrictive policies
DROP POLICY IF EXISTS "Public Access" ON storage.objects;
DROP POLICY IF EXISTS "Auth Uploads" ON storage.objects;
DROP POLICY IF EXISTS "Auth Deletes" ON storage.objects;

-- Allow full public access to the project_images bucket (Upload, Read, Delete)
CREATE POLICY "Project Images Full Access"
ON storage.objects FOR ALL
TO public
USING ( bucket_id = 'project_images' )
WITH CHECK ( bucket_id = 'project_images' );


-- Credentials: Admin can ALL, Partner can SELECT, Staff NONE
CREATE POLICY admin_credentials ON public.credentials FOR ALL TO authenticated USING (is_admin());
CREATE POLICY partner_view_credentials ON public.credentials FOR SELECT TO authenticated USING (
  (SELECT role FROM public.profiles WHERE id = auth.uid()) = 'partner'
);

-- Financials: Admin/Partner ALL, Staff NONE
CREATE POLICY admin_partner_financials ON public.financials FOR ALL TO authenticated 
USING (
  (SELECT role FROM public.profiles WHERE id = auth.uid()) IN ('admin', 'partner')
)
WITH CHECK (
  (SELECT role FROM public.profiles WHERE id = auth.uid()) IN ('admin', 'partner')
);

-- Payments: Same as financials
CREATE POLICY admin_partner_payments ON public.payments FOR ALL TO authenticated 
USING (
  (SELECT role FROM public.profiles WHERE id = auth.uid()) IN ('admin', 'partner')
)
WITH CHECK (
  (SELECT role FROM public.profiles WHERE id = auth.uid()) IN ('admin', 'partner')
);

-- Audit Logs: Admin SELECT only
CREATE POLICY admin_view_logs ON public.audit_logs FOR SELECT TO authenticated USING (is_admin());

-- SOFT DELETE FUNCTIONALITY
CREATE OR REPLACE RULE "_soft_delete" AS
    ON DELETE TO public.customers
    DO INSTEAD
    UPDATE public.customers
    SET is_deleted = true
    WHERE id = OLD.id;
