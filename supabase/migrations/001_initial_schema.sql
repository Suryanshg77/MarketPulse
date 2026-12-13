create extension if not exists "pgcrypto";

create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  email text unique not null,
  full_name text not null,
  role text not null default 'analyst',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists industries (
  id text primary key,
  name text not null,
  business_model text not null,
  is_full_dataset boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists cities (
  id text primary key,
  name text not null,
  region text not null,
  country text not null default 'India',
  metro_population_m numeric(8,2),
  created_at timestamptz not null default now()
);

create table if not exists business_cases (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id) on delete cascade,
  company_name text not null,
  industry_id text references industries(id),
  business_description text not null,
  product_name text not null,
  target_segment text not null,
  target_geography text not null default 'India',
  budget_amount numeric(12,2) not null,
  currency text not null default 'INR',
  horizon_months integer not null default 12,
  business_model text not null,
  launch_objective text not null,
  selected_city_ids text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists company_profiles (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null references business_cases(id) on delete cascade,
  legal_entity text,
  stage text,
  core_differentiator text,
  created_at timestamptz not null default now()
);

create table if not exists sources (
  id uuid primary key default gen_random_uuid(),
  source_name text not null,
  source_url text,
  publication_date date,
  retrieval_date date not null default current_date,
  verification_status text not null check (verification_status in ('VERIFIED','USER INPUT','ASSUMPTION','CALCULATED','UNVERIFIED','STALE')),
  confidence_level text not null default 'Medium',
  created_at timestamptz not null default now()
);

create table if not exists market_assumptions (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null references business_cases(id) on delete cascade,
  scenario text not null check (scenario in ('conservative','base','optimistic')),
  relevant_population bigint not null,
  target_customer_pct numeric(6,2) not null,
  annual_spend numeric(12,2) not null,
  serviceable_geo_pct numeric(6,2) not null,
  achievable_share_pct numeric(6,2) not null,
  month12_adoption_pct numeric(6,2) not null default 100,
  updated_at timestamptz not null default now()
);

create table if not exists market_size_calculations (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null references business_cases(id) on delete cascade,
  scenario text not null,
  tam_cr numeric(14,2) not null,
  sam_cr numeric(14,2) not null,
  som_cr numeric(14,2) not null,
  formula_version text not null default 'v1.0',
  created_at timestamptz not null default now()
);

create table if not exists city_metrics (
  id uuid primary key default gen_random_uuid(),
  city_id text not null references cities(id) on delete cascade,
  metric_name text not null,
  metric_value text not null,
  unit text not null,
  period text not null,
  source_id uuid references sources(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists city_scores (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null references business_cases(id) on delete cascade,
  city_id text not null references cities(id) on delete cascade,
  dimension_key text not null,
  weight_pct numeric(5,2) not null,
  raw_score numeric(5,2) not null,
  weighted_score numeric(6,2) not null,
  updated_at timestamptz not null default now()
);

create table if not exists competitors (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null references business_cases(id) on delete cascade,
  name text not null,
  company_profile text not null,
  business_model text not null,
  product_categories text[] not null default '{}',
  cities text[] not null default '{}',
  target_customer text not null,
  pricing_position numeric(5,2) not null,
  service_differentiation numeric(5,2) not null,
  strengths text not null,
  weaknesses text not null,
  public_expansion_info text,
  source_url text,
  last_verified_date date,
  verification_status text not null default 'VERIFIED',
  created_at timestamptz not null default now()
);

create table if not exists competitor_observations (
  id uuid primary key default gen_random_uuid(),
  competitor_id uuid not null references competitors(id) on delete cascade,
  observation text not null,
  source_id uuid references sources(id) on delete set null,
  observed_at timestamptz not null default now()
);

create table if not exists financial_assumptions (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null references business_cases(id) on delete cascade,
  scenario text not null check (scenario in ('conservative','base','optimistic')),
  aov numeric(10,2) not null,
  gross_margin_pct numeric(5,2) not null,
  delivery_cost numeric(10,2) not null,
  packaging_cost numeric(10,2) not null,
  payment_cost numeric(10,2) not null,
  other_variable_cost numeric(10,2) not null,
  monthly_fixed_costs numeric(14,2) not null,
  orders_per_customer numeric(6,2) not null,
  active_customers integer not null,
  updated_at timestamptz not null default now()
);

create table if not exists financial_scenarios (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null references business_cases(id) on delete cascade,
  strategy_type text not null,
  initial_capital_cr numeric(12,2) not null,
  monthly_opex_lakh numeric(12,2) not null,
  expected_m12_rev_lakh numeric(14,2) not null,
  contribution_margin_pct numeric(6,2) not null,
  breakeven_orders integer,
  created_at timestamptz not null default now()
);

create table if not exists strategy_recommendations (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null references business_cases(id) on delete cascade,
  recommended_city_id text references cities(id),
  executive_summary text not null,
  is_preliminary boolean not null default false,
  payload jsonb not null,
  created_at timestamptz not null default now()
);

create table if not exists evidence_records (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null references business_cases(id) on delete cascade,
  metric_name text not null,
  metric_value text not null,
  unit text not null,
  geographic_scope text not null,
  time_period text not null,
  source_id uuid references sources(id) on delete set null,
  verification_status text not null,
  confidence_level text not null,
  created_at timestamptz not null default now()
);

create table if not exists uploaded_documents (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null references business_cases(id) on delete cascade,
  file_name text not null,
  file_type text not null,
  row_count integer not null default 0,
  source_name text not null,
  uploaded_at timestamptz not null default now()
);

create table if not exists generated_reports (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null references business_cases(id) on delete cascade,
  title text not null,
  scenario text not null,
  snapshot jsonb not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_cases_user on business_cases(user_id);
create index if not exists idx_city_scores_case on city_scores(case_id);
create index if not exists idx_competitors_case on competitors(case_id);
create index if not exists idx_evidence_case on evidence_records(case_id);

alter table business_cases enable row level security;
create policy "users_manage_own_cases" on business_cases
  for all using (auth.uid() = user_id);