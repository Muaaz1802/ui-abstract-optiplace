// ─── Type Definitions ───
export interface SentimentHistory {
  date: string;
  score: number; // -1 to 1
  source: 'email' | 'call' | 'support_ticket' | 'survey';
  summary?: string;
}

export interface AccountActivity {
  id: string;
  date: string;
  type: 'call' | 'email' | 'meeting' | 'support_ticket' | 'contract_change' | 'usage_spike' | 'usage_drop' | 'payment';
  title: string;
  description: string;
  sentiment?: 'positive' | 'neutral' | 'negative';
}

export interface MetricsHistory {
  date: string;
  healthScore: number;
  riskScore: number;
  relationshipScore: number;
  churnProbability: number; // Historical churn predictions
  utilization: number;
  sentimentScore: number;
}

// ─── Account Data Type ───
export interface Account {
  id: string;
  name: string;
  arr?: number | null; // Annual recurring revenue (can be null)
  mrr?: number | null; // Monthly wise instalment (can be null)
  /** 'monthly' | 'annual' - used to filter when Annual/Monthly toggle is selected */
  billingInterval?: 'monthly' | 'annual' | null;
  healthScore: number;
  riskScore: number;
  sentiment: "positive" | "neutral" | "negative";
  relationshipScore: number; // 0-100: Strength of relationship with account
  churnProbability: number; // 0-1: ML-predicted probability of churn
  sentimentScore: number; // -1 to 1: Numeric sentiment analysis score
  utilization: number;
  licensesUsed: number;
  licensesTotal: number;
  renewalDate: string;
  renewalStage: "q1" | "q2" | "q3" | "q4" | "m1" | "no_renewed" | "renewed" | "lost";
  industry: string;
  company_size?: string; // Added to match Supabase schema
  csm: string;
  /** Partner name (from partner_name or csm_name in DB) */
  partnerName?: string;
  lastContact: string;
  contractStart: string;
  contractEnd?: string;
  /** Account status: active, churned, at_risk, renewed */
  status?: string;
  // Contact information
  contactName?: string;
  contactEmail?: string;
  contactPhone?: string;
  contactCity?: string;
  contactState?: string;
  // Historical data
  sentimentHistory?: SentimentHistory[];
  activityTimeline?: AccountActivity[];
  metricsHistory?: MetricsHistory[];
}

// ─── Voice Call Type ───
export interface VoiceCall {
  id: string;
  accountId: string;
  accountName: string;
  date: string;
  duration: string;
  outcome: "picked_up" | "missed" | "retry" | "voicemail";
  sentiment?: "positive" | "neutral" | "negative";
  retryCount: number;
  transcript?: string[];
}

// ─── Opportunity Type ───
export interface Opportunity {
  id: string;
  accountId: string;
  accountName: string;
  type: "upsell";
  value: number;
  probability: number;
  stage: "identified" | "quote_sent" | "negotiation" | "closed_won" | "closed_lost";
  createdDate: string;
}

// ─── Helper Formatters ───
export const formatCurrency = (value: number) => {
  if (value >= 1000000) {
    // Millions: $1.4M
    return `$${(value / 1000000).toFixed(1)}M`;
  } else if (value >= 1000) {
    // Thousands: $200K
    return `$${Math.round(value / 1000)}K`;
  } else {
    // Less than 1K: $500
    return `$${value}`;
  }
};

export const getRiskColor = (score: number) =>
  score >= 70 ? "destructive" : score >= 40 ? "warning" : "success";

export const getHealthColor = (score: number) =>
  score >= 70 ? "success" : score >= 40 ? "warning" : "destructive";

export const getSentimentEmoji = (s: string) =>
  s === "positive" ? "😊" : s === "neutral" ? "😐" : "😟";

export const getDaysUntil = (date: string) => {
  const diff = new Date(date).getTime() - new Date().getTime();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
};

/** Renewal in days = days from today. When status is renewed and renewal_date is set, use contract_end − today; else use renewal_date if set, else contract_end. */
export function getRenewalInDays(
  renewalDate: string | undefined | null,
  contractEnd: string | undefined | null,
  status?: string | null
): number | null {
  const s = (status ?? '').toString().trim().toLowerCase();
  const isRenewed = s === 'renewed' || s === 'renewal';
  const hasRenewalDate = renewalDate && String(renewalDate).trim();
  const hasContractEnd = contractEnd && String(contractEnd).trim();
  const useDate = isRenewed && hasRenewalDate && hasContractEnd
    ? (contractEnd && String(contractEnd).trim()) || null
    : hasRenewalDate
      ? (renewalDate && String(renewalDate).trim()) || null
      : hasContractEnd
        ? (contractEnd && String(contractEnd).trim()) || null
        : null;
  if (!useDate) return null;
  return getDaysUntil(useDate);
}

/** Days since a date (e.g. contract start). Positive = past, negative = future. */
export function getDaysSinceStart(date: string): number {
  const diff = new Date().getTime() - new Date(date).getTime();
  return Math.floor(diff / (1000 * 60 * 60 * 24));
}

/** Pipeline stage: Q1–Q4 by days to renewal; days < 0 and not renewed → no_renewed. Renewed accounts go to Q1–Q4 by days to apply renewal (no separate column). */
export type RenewalStage = "q1" | "q2" | "q3" | "q4" | "no_renewed";

export interface RenewalStageOptions {
  milestonePercents?: number[];
  reminderDaysBeforeRenewal?: number;
}

export function getRenewalStageFromPlan(
  _contractStartDate: string | undefined | null,
  renewalDate: string | undefined | null,
  status?: string | null,
  _options?: RenewalStageOptions | null,
  contractEnd?: string | undefined | null,
  _renewalStage?: string | undefined | null
): RenewalStage {
  const today = new Date().toISOString().split("T")[0];
  const s = (status ?? "").toString().trim().toLowerCase();
  const isRenewed = s === "renewed" || s === "renewal";
  // Renewed accounts: bucket by days to contract end (apply renewal); others by renewal/contract end
  const end =
    isRenewed && contractEnd && String(contractEnd).trim()
      ? String(contractEnd).trim()
      : (renewalDate && renewalDate.trim())
        ? renewalDate.trim()
        : (contractEnd && String(contractEnd).trim())
          ? contractEnd.trim()
          : today;
  if (Number.isNaN(new Date(end).getTime())) return "q4";

  const daysToRenewal = getDaysUntil(end);

  // Past renewal date and not renewed → No Renewed column
  if (!isRenewed && daysToRenewal < 0) return "no_renewed";
  // Renewed with past contract end → Q4; else bucket by days
  if (daysToRenewal > 270) return "q1";
  if (daysToRenewal > 180) return "q2";
  if (daysToRenewal > 90) return "q3";
  return "q4";
}

/** Stage for monthly billing: only M1 or no_renewed.
 * - If renewal_stage is 'no_renewed' → stay in Not Renewed (even if date changes)
 * - Otherwise use days to renewal (same logic as the badge) so negative days go to Not Renewed
 */
export function getRenewalStageForMonthly(
  contractStartDate: string | undefined | null,
  renewalDate: string | undefined | null,
  status?: string | null,
  contractEnd?: string | undefined | null,
  renewalStage?: string | undefined | null
): "m1" | "no_renewed" {
  const stage = (renewalStage ?? "").toString().trim().toLowerCase();
  if (stage === "no_renewed") return "no_renewed";
  // Otherwise derive from days to renewal (like getRenewalInDays), so overdue accounts go to Not Renewed
  const days = getRenewalInDays(renewalDate, contractEnd, status) ?? getDaysUntil(renewalDate ?? "");
  if (days < 0) return "no_renewed";
  return "m1";
}

// ─── Mock Data ───

// Generate historical data for charts
function generateMetricsHistory(baseHealth: number, baseRisk: number, baseRelationship: number): MetricsHistory[] {
  const history: MetricsHistory[] = [];
  const today = new Date();
  
  for (let i = 11; i >= 0; i--) {
    const date = new Date(today);
    date.setMonth(date.getMonth() - i);
    
    history.push({
      date: date.toISOString().split('T')[0],
      healthScore: Math.max(0, Math.min(100, baseHealth + Math.random() * 20 - 10)),
      riskScore: Math.max(0, Math.min(100, baseRisk + Math.random() * 20 - 10)),
      relationshipScore: Math.max(0, Math.min(100, baseRelationship + Math.random() * 15 - 7.5)),
      churnProbability: Math.random() * 0.3,
      utilization: Math.max(0, Math.min(1, 0.65 + Math.random() * 0.2 - 0.1)),
      sentimentScore: Math.random() * 2 - 1,
    });
  }
  
  return history;
}

function generateSentimentHistory(): SentimentHistory[] {
  const sources: Array<'email' | 'call' | 'support_ticket' | 'survey'> = ['email', 'call', 'support_ticket', 'survey'];
  const history: SentimentHistory[] = [];
  const today = new Date();
  
  for (let i = 0; i < 10; i++) {
    const date = new Date(today);
    date.setDate(date.getDate() - i * 7);
    
    history.push({
      date: date.toISOString().split('T')[0],
      score: Math.random() * 2 - 1,
      source: sources[Math.floor(Math.random() * sources.length)],
      summary: 'Recent interaction showed positive engagement',
    });
  }
  
  return history;
}

function generateActivityTimeline(accountName: string): AccountActivity[] {
  const activities: AccountActivity[] = [
    {
      id: '1',
      date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      type: 'call',
      title: 'Quarterly Business Review',
      description: 'Discussed expansion plans and addressed concerns',
      sentiment: 'positive',
    },
    {
      id: '2',
      date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
      type: 'email',
      title: 'Follow-up on Support Ticket',
      description: 'Resolved technical issue with integration',
      sentiment: 'neutral',
    },
    {
      id: '3',
      date: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
      type: 'meeting',
      title: 'Product Demo - New Features',
      description: 'Showcased upcoming features for Q2 release',
      sentiment: 'positive',
    },
    {
      id: '4',
      date: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
      type: 'usage_spike',
      title: 'Usage Increased 45%',
      description: 'Significant increase in active users',
      sentiment: 'positive',
    },
    {
      id: '5',
      date: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString(),
      type: 'payment',
      title: 'Payment Received',
      description: 'Monthly invoice paid on time',
      sentiment: 'positive',
    },
  ];
  
  return activities;
}

export const mockAccounts: Account[] = [
  // Annual billing accounts - Q1 (>270 days)
  {
    id: 'acc-001',
    name: 'Acme Corporation',
    arr: 500000,
    billingInterval: 'annual',
    healthScore: 85,
    riskScore: 15,
    sentiment: 'positive',
    relationshipScore: 92,
    churnProbability: 0.08,
    sentimentScore: 0.75,
    utilization: 0.88,
    licensesUsed: 88,
    licensesTotal: 100,
    renewalDate: '2026-12-15',
    renewalStage: 'q1',
    industry: 'Technology',
    company_size: 'Enterprise',
    csm: 'Sarah Johnson',
    partnerName: 'Sarah Johnson',
    lastContact: '2026-03-05',
    contractStart: '2024-12-15',
    contractEnd: '2026-12-15',
    status: 'active',
    contactName: 'John Smith',
    contactEmail: 'john.smith@acme.com',
    contactPhone: '+1 (555) 123-4567',
    contactCity: 'San Francisco',
    contactState: 'CA',
    sentimentHistory: generateSentimentHistory(),
    activityTimeline: generateActivityTimeline('Acme Corporation'),
    metricsHistory: generateMetricsHistory(85, 15, 92),
  },
  {
    id: 'acc-002',
    name: 'TechVision Inc',
    arr: 750000,
    billingInterval: 'annual',
    healthScore: 78,
    riskScore: 22,
    sentiment: 'positive',
    relationshipScore: 85,
    churnProbability: 0.12,
    sentimentScore: 0.65,
    utilization: 0.75,
    licensesUsed: 150,
    licensesTotal: 200,
    renewalDate: '2027-01-20',
    renewalStage: 'q1',
    industry: 'Software',
    company_size: 'Enterprise',
    csm: 'Michael Chen',
    partnerName: 'Michael Chen',
    lastContact: '2026-03-08',
    contractStart: '2025-01-20',
    contractEnd: '2027-01-20',
    status: 'active',
    contactName: 'Emily Davis',
    contactEmail: 'emily.davis@techvision.com',
    contactPhone: '+1 (555) 234-5678',
    contactCity: 'Austin',
    contactState: 'TX',
    sentimentHistory: generateSentimentHistory(),
    activityTimeline: generateActivityTimeline('TechVision Inc'),
    metricsHistory: generateMetricsHistory(78, 22, 85),
  },
  // Annual billing accounts - Q2 (180-270 days)
  {
    id: 'acc-003',
    name: 'Global Solutions LLC',
    arr: 320000,
    billingInterval: 'annual',
    healthScore: 72,
    riskScore: 35,
    sentiment: 'neutral',
    relationshipScore: 68,
    churnProbability: 0.25,
    sentimentScore: 0.15,
    utilization: 0.62,
    licensesUsed: 62,
    licensesTotal: 100,
    renewalDate: '2026-10-15',
    renewalStage: 'q2',
    industry: 'Consulting',
    company_size: 'Mid-Market',
    csm: 'David Williams',
    partnerName: 'David Williams',
    lastContact: '2026-02-28',
    contractStart: '2024-10-15',
    contractEnd: '2026-10-15',
    status: 'active',
    contactName: 'Robert Martinez',
    contactEmail: 'r.martinez@globalsolutions.com',
    contactPhone: '+1 (555) 345-6789',
    contactCity: 'Chicago',
    contactState: 'IL',
    sentimentHistory: generateSentimentHistory(),
    activityTimeline: generateActivityTimeline('Global Solutions LLC'),
    metricsHistory: generateMetricsHistory(72, 35, 68),
  },
  {
    id: 'acc-004',
    name: 'DataCore Systems',
    arr: 450000,
    billingInterval: 'annual',
    healthScore: 65,
    riskScore: 48,
    sentiment: 'neutral',
    relationshipScore: 58,
    churnProbability: 0.38,
    sentimentScore: -0.05,
    utilization: 0.55,
    licensesUsed: 110,
    licensesTotal: 200,
    renewalDate: '2026-09-30',
    renewalStage: 'q2',
    industry: 'Data Analytics',
    company_size: 'Enterprise',
    csm: 'Lisa Anderson',
    partnerName: 'Lisa Anderson',
    lastContact: '2026-03-01',
    contractStart: '2024-09-30',
    contractEnd: '2026-09-30',
    status: 'active',
    contactName: 'Jennifer Wilson',
    contactEmail: 'j.wilson@datacore.com',
    contactPhone: '+1 (555) 456-7890',
    contactCity: 'Boston',
    contactState: 'MA',
    sentimentHistory: generateSentimentHistory(),
    activityTimeline: generateActivityTimeline('DataCore Systems'),
    metricsHistory: generateMetricsHistory(65, 48, 58),
  },
  // Annual billing accounts - Q3 (90-180 days)
  {
    id: 'acc-005',
    name: 'InnovateTech Partners',
    arr: 280000,
    billingInterval: 'annual',
    healthScore: 58,
    riskScore: 62,
    sentiment: 'negative',
    relationshipScore: 45,
    churnProbability: 0.55,
    sentimentScore: -0.35,
    utilization: 0.42,
    licensesUsed: 42,
    licensesTotal: 100,
    renewalDate: '2026-07-15',
    renewalStage: 'q3',
    industry: 'Technology',
    company_size: 'Mid-Market',
    csm: 'James Taylor',
    partnerName: 'James Taylor',
    lastContact: '2026-02-15',
    contractStart: '2024-07-15',
    contractEnd: '2026-07-15',
    status: 'at_risk',
    contactName: 'Thomas Brown',
    contactEmail: 't.brown@innovatetech.com',
    contactPhone: '+1 (555) 567-8901',
    contactCity: 'Seattle',
    contactState: 'WA',
    sentimentHistory: generateSentimentHistory(),
    activityTimeline: generateActivityTimeline('InnovateTech Partners'),
    metricsHistory: generateMetricsHistory(58, 62, 45),
  },
  {
    id: 'acc-006',
    name: 'CloudNet Solutions',
    arr: 180000,
    billingInterval: 'annual',
    healthScore: 48,
    riskScore: 75,
    sentiment: 'negative',
    relationshipScore: 38,
    churnProbability: 0.68,
    sentimentScore: -0.52,
    utilization: 0.35,
    licensesUsed: 35,
    licensesTotal: 100,
    renewalDate: '2026-08-01',
    renewalStage: 'q3',
    industry: 'Cloud Services',
    company_size: 'Small Business',
    csm: 'Michelle Rodriguez',
    partnerName: 'Michelle Rodriguez',
    lastContact: '2026-02-10',
    contractStart: '2024-08-01',
    contractEnd: '2026-08-01',
    status: 'at_risk',
    contactName: 'Daniel Garcia',
    contactEmail: 'd.garcia@cloudnet.com',
    contactPhone: '+1 (555) 678-9012',
    contactCity: 'Denver',
    contactState: 'CO',
    sentimentHistory: generateSentimentHistory(),
    activityTimeline: generateActivityTimeline('CloudNet Solutions'),
    metricsHistory: generateMetricsHistory(48, 75, 38),
  },
  // Annual billing accounts - Q4 (<90 days)
  {
    id: 'acc-007',
    name: 'Enterprise Dynamics',
    arr: 620000,
    billingInterval: 'annual',
    healthScore: 88,
    riskScore: 12,
    sentiment: 'positive',
    relationshipScore: 94,
    churnProbability: 0.05,
    sentimentScore: 0.88,
    utilization: 0.92,
    licensesUsed: 230,
    licensesTotal: 250,
    renewalDate: '2026-05-30',
    renewalStage: 'q4',
    industry: 'Enterprise Software',
    company_size: 'Enterprise',
    csm: 'Sarah Johnson',
    partnerName: 'Sarah Johnson',
    lastContact: '2026-03-09',
    contractStart: '2024-05-30',
    contractEnd: '2026-05-30',
    status: 'active',
    contactName: 'Patricia Lee',
    contactEmail: 'p.lee@entdynamics.com',
    contactPhone: '+1 (555) 789-0123',
    contactCity: 'New York',
    contactState: 'NY',
    sentimentHistory: generateSentimentHistory(),
    activityTimeline: generateActivityTimeline('Enterprise Dynamics'),
    metricsHistory: generateMetricsHistory(88, 12, 94),
  },
  {
    id: 'acc-008',
    name: 'Digital Transform Co',
    arr: 195000,
    billingInterval: 'annual',
    healthScore: 42,
    riskScore: 82,
    sentiment: 'negative',
    relationshipScore: 32,
    churnProbability: 0.78,
    sentimentScore: -0.65,
    utilization: 0.28,
    licensesUsed: 28,
    licensesTotal: 100,
    renewalDate: '2026-04-15',
    renewalStage: 'q4',
    industry: 'Digital Marketing',
    company_size: 'Small Business',
    csm: 'David Williams',
    partnerName: 'David Williams',
    lastContact: '2026-01-20',
    contractStart: '2024-04-15',
    contractEnd: '2026-04-15',
    status: 'at_risk',
    contactName: 'Christopher White',
    contactEmail: 'c.white@digitaltransform.com',
    contactPhone: '+1 (555) 890-1234',
    contactCity: 'Miami',
    contactState: 'FL',
    sentimentHistory: generateSentimentHistory(),
    activityTimeline: generateActivityTimeline('Digital Transform Co'),
    metricsHistory: generateMetricsHistory(42, 82, 32),
  },
  // Renewed accounts
  {
    id: 'acc-009',
    name: 'ProServe Industries',
    arr: 425000,
    billingInterval: 'annual',
    healthScore: 91,
    riskScore: 8,
    sentiment: 'positive',
    relationshipScore: 96,
    churnProbability: 0.03,
    sentimentScore: 0.92,
    utilization: 0.95,
    licensesUsed: 190,
    licensesTotal: 200,
    renewalDate: '2026-02-28',
    renewalStage: 'q4',
    industry: 'Professional Services',
    company_size: 'Enterprise',
    csm: 'Michael Chen',
    partnerName: 'Michael Chen',
    lastContact: '2026-03-09',
    contractStart: '2024-02-28',
    contractEnd: '2028-02-28',
    status: 'renewed',
    contactName: 'Sarah Anderson',
    contactEmail: 's.anderson@proserve.com',
    contactPhone: '+1 (555) 901-2345',
    contactCity: 'Los Angeles',
    contactState: 'CA',
    sentimentHistory: generateSentimentHistory(),
    activityTimeline: generateActivityTimeline('ProServe Industries'),
    metricsHistory: generateMetricsHistory(91, 8, 96),
  },
  // Not renewed (past renewal date)
  {
    id: 'acc-010',
    name: 'Legacy Systems Corp',
    arr: 150000,
    billingInterval: 'annual',
    healthScore: 25,
    riskScore: 95,
    sentiment: 'negative',
    relationshipScore: 18,
    churnProbability: 0.92,
    sentimentScore: -0.85,
    utilization: 0.15,
    licensesUsed: 15,
    licensesTotal: 100,
    renewalDate: '2026-02-01',
    renewalStage: 'no_renewed',
    industry: 'Manufacturing',
    company_size: 'Mid-Market',
    csm: 'Lisa Anderson',
    partnerName: 'Lisa Anderson',
    lastContact: '2025-12-15',
    contractStart: '2024-02-01',
    contractEnd: '2026-02-01',
    status: 'at_risk',
    contactName: 'Richard Johnson',
    contactEmail: 'r.johnson@legacysystems.com',
    contactPhone: '+1 (555) 012-3456',
    contactCity: 'Detroit',
    contactState: 'MI',
    sentimentHistory: generateSentimentHistory(),
    activityTimeline: generateActivityTimeline('Legacy Systems Corp'),
    metricsHistory: generateMetricsHistory(25, 95, 18),
  },
  // Monthly billing accounts
  {
    id: 'acc-011',
    name: 'StartUp Labs',
    mrr: 5000,
    billingInterval: 'monthly',
    healthScore: 82,
    riskScore: 18,
    sentiment: 'positive',
    relationshipScore: 88,
    churnProbability: 0.10,
    sentimentScore: 0.72,
    utilization: 0.85,
    licensesUsed: 17,
    licensesTotal: 20,
    renewalDate: '2026-04-10',
    renewalStage: 'm1',
    industry: 'Software',
    company_size: 'Small Business',
    csm: 'Sarah Johnson',
    partnerName: 'Sarah Johnson',
    lastContact: '2026-03-07',
    contractStart: '2025-10-10',
    contractEnd: '2026-04-10',
    status: 'active',
    contactName: 'Alex Kumar',
    contactEmail: 'alex@startuplabs.com',
    contactPhone: '+1 (555) 111-2222',
    contactCity: 'San Diego',
    contactState: 'CA',
    sentimentHistory: generateSentimentHistory(),
    activityTimeline: generateActivityTimeline('StartUp Labs'),
    metricsHistory: generateMetricsHistory(82, 18, 88),
  },
  {
    id: 'acc-012',
    name: 'Growth Ventures',
    mrr: 8500,
    billingInterval: 'monthly',
    healthScore: 75,
    riskScore: 28,
    sentiment: 'positive',
    relationshipScore: 78,
    churnProbability: 0.15,
    sentimentScore: 0.58,
    utilization: 0.72,
    licensesUsed: 36,
    licensesTotal: 50,
    renewalDate: '2026-03-25',
    renewalStage: 'm1',
    industry: 'Finance',
    company_size: 'Mid-Market',
    csm: 'Michael Chen',
    partnerName: 'Michael Chen',
    lastContact: '2026-03-05',
    contractStart: '2025-09-25',
    contractEnd: '2026-03-25',
    status: 'active',
    contactName: 'Maria Rodriguez',
    contactEmail: 'm.rodriguez@growthventures.com',
    contactPhone: '+1 (555) 222-3333',
    contactCity: 'Atlanta',
    contactState: 'GA',
    sentimentHistory: generateSentimentHistory(),
    activityTimeline: generateActivityTimeline('Growth Ventures'),
    metricsHistory: generateMetricsHistory(75, 28, 78),
  },
  {
    id: 'acc-013',
    name: 'Agile Solutions',
    mrr: 3200,
    billingInterval: 'monthly',
    healthScore: 52,
    riskScore: 68,
    sentiment: 'neutral',
    relationshipScore: 48,
    churnProbability: 0.58,
    sentimentScore: -0.25,
    utilization: 0.45,
    licensesUsed: 9,
    licensesTotal: 20,
    renewalDate: '2026-03-20',
    renewalStage: 'm1',
    industry: 'Consulting',
    company_size: 'Small Business',
    csm: 'David Williams',
    partnerName: 'David Williams',
    lastContact: '2026-02-18',
    contractStart: '2025-09-20',
    contractEnd: '2026-03-20',
    status: 'at_risk',
    contactName: 'Kevin Zhang',
    contactEmail: 'k.zhang@agilesolutions.com',
    contactPhone: '+1 (555) 333-4444',
    contactCity: 'Portland',
    contactState: 'OR',
    sentimentHistory: generateSentimentHistory(),
    activityTimeline: generateActivityTimeline('Agile Solutions'),
    metricsHistory: generateMetricsHistory(52, 68, 48),
  },
  {
    id: 'acc-014',
    name: 'Quick Deploy Inc',
    mrr: 2800,
    billingInterval: 'monthly',
    healthScore: 38,
    riskScore: 85,
    sentiment: 'negative',
    relationshipScore: 28,
    churnProbability: 0.82,
    sentimentScore: -0.68,
    utilization: 0.22,
    licensesUsed: 4,
    licensesTotal: 20,
    renewalDate: '2026-02-15',
    renewalStage: 'no_renewed',
    industry: 'Technology',
    company_size: 'Small Business',
    csm: 'Lisa Anderson',
    partnerName: 'Lisa Anderson',
    lastContact: '2026-01-05',
    contractStart: '2025-08-15',
    contractEnd: '2026-02-15',
    status: 'at_risk',
    contactName: 'Brian Foster',
    contactEmail: 'b.foster@quickdeploy.com',
    contactPhone: '+1 (555) 444-5555',
    contactCity: 'Phoenix',
    contactState: 'AZ',
    sentimentHistory: generateSentimentHistory(),
    activityTimeline: generateActivityTimeline('Quick Deploy Inc'),
    metricsHistory: generateMetricsHistory(38, 85, 28),
  },
  // Additional diverse accounts for a richer demo
  {
    id: 'acc-015',
    name: 'MegaCorp International',
    arr: 1200000,
    billingInterval: 'annual',
    healthScore: 92,
    riskScore: 7,
    sentiment: 'positive',
    relationshipScore: 98,
    churnProbability: 0.02,
    sentimentScore: 0.95,
    utilization: 0.97,
    licensesUsed: 485,
    licensesTotal: 500,
    renewalDate: '2027-02-01',
    renewalStage: 'q1',
    industry: 'Enterprise Software',
    company_size: 'Enterprise',
    csm: 'Sarah Johnson',
    partnerName: 'Sarah Johnson',
    lastContact: '2026-03-10',
    contractStart: '2025-02-01',
    contractEnd: '2027-02-01',
    status: 'active',
    contactName: 'Catherine Williams',
    contactEmail: 'c.williams@megacorp.com',
    contactPhone: '+1 (555) 555-6666',
    contactCity: 'Houston',
    contactState: 'TX',
    sentimentHistory: generateSentimentHistory(),
    activityTimeline: generateActivityTimeline('MegaCorp International'),
    metricsHistory: generateMetricsHistory(92, 7, 98),
  },
];

export const mockOpportunities: Opportunity[] = [
  {
    id: 'opp-001',
    accountId: 'acc-001',
    accountName: 'Acme Corporation',
    type: 'upsell',
    value: 150000,
    probability: 0.85,
    stage: 'negotiation',
    createdDate: '2026-02-15',
  },
  {
    id: 'opp-002',
    accountId: 'acc-002',
    accountName: 'TechVision Inc',
    type: 'upsell',
    value: 225000,
    probability: 0.72,
    stage: 'quote_sent',
    createdDate: '2026-02-20',
  },
  {
    id: 'opp-003',
    accountId: 'acc-007',
    accountName: 'Enterprise Dynamics',
    type: 'upsell',
    value: 180000,
    probability: 0.90,
    stage: 'negotiation',
    createdDate: '2026-01-10',
  },
  {
    id: 'opp-004',
    accountId: 'acc-009',
    accountName: 'ProServe Industries',
    type: 'upsell',
    value: 125000,
    probability: 0.95,
    stage: 'negotiation',
    createdDate: '2026-02-01',
  },
  {
    id: 'opp-005',
    accountId: 'acc-003',
    accountName: 'Global Solutions LLC',
    type: 'upsell',
    value: 95000,
    probability: 0.58,
    stage: 'identified',
    createdDate: '2026-03-01',
  },
  {
    id: 'opp-006',
    accountId: 'acc-004',
    accountName: 'DataCore Systems',
    type: 'upsell',
    value: 135000,
    probability: 0.45,
    stage: 'identified',
    createdDate: '2026-02-28',
  },
  {
    id: 'opp-007',
    accountId: 'acc-011',
    accountName: 'StartUp Labs',
    type: 'upsell',
    value: 12000,
    probability: 0.68,
    stage: 'quote_sent',
    createdDate: '2026-02-25',
  },
  {
    id: 'opp-008',
    accountId: 'acc-012',
    accountName: 'Growth Ventures',
    type: 'upsell',
    value: 24000,
    probability: 0.75,
    stage: 'quote_sent',
    createdDate: '2026-02-18',
  },
  {
    id: 'opp-009',
    accountId: 'acc-015',
    accountName: 'MegaCorp International',
    type: 'upsell',
    value: 350000,
    probability: 0.88,
    stage: 'negotiation',
    createdDate: '2026-01-15',
  },
];

export const mockVoiceCalls: VoiceCall[] = [
  {
    id: 'call-001',
    accountId: 'acc-001',
    accountName: 'Acme Corporation',
    date: '2026-03-09',
    duration: '12:34',
    outcome: 'picked_up',
    sentiment: 'positive',
    retryCount: 0,
    transcript: [
      'Agent: Hello, this is Sarah from Revenue Navigator. Is this a good time to discuss your account?',
      'Customer: Yes, perfect timing. I wanted to talk about expanding our licenses.',
      'Agent: Great! I can definitely help with that. How many additional licenses are you looking at?',
      'Customer: We\'re growing the team and need about 20 more seats.',
      'Agent: Excellent. I\'ll prepare a proposal and send it over by end of day.',
      'Customer: That sounds perfect. Thanks for the quick response.',
    ],
  },
  {
    id: 'call-002',
    accountId: 'acc-007',
    accountName: 'Enterprise Dynamics',
    date: '2026-03-09',
    duration: '8:15',
    outcome: 'picked_up',
    sentiment: 'positive',
    retryCount: 0,
    transcript: [
      'Agent: Hi Patricia, this is Sarah from Revenue Navigator.',
      'Customer: Hi Sarah! Good to hear from you.',
      'Agent: I wanted to check in on how the new features are working for your team.',
      'Customer: They\'re fantastic. The team loves the new dashboard.',
      'Agent: That\'s wonderful to hear. Any feedback or concerns?',
      'Customer: None at all. Everything is running smoothly.',
    ],
  },
  {
    id: 'call-003',
    accountId: 'acc-005',
    accountName: 'InnovateTech Partners',
    date: '2026-03-08',
    duration: '15:42',
    outcome: 'picked_up',
    sentiment: 'negative',
    retryCount: 1,
    transcript: [
      'Agent: Hello Thomas, this is James from Revenue Navigator.',
      'Customer: I was actually about to call you. We\'re having serious issues.',
      'Agent: I\'m sorry to hear that. Can you tell me more about the problems?',
      'Customer: The system has been slow all week, and support hasn\'t resolved it.',
      'Agent: I apologize for the inconvenience. Let me escalate this immediately.',
      'Customer: We need this fixed soon or we\'ll have to consider alternatives.',
      'Agent: Understood. I\'ll have our senior technical team on this within the hour.',
    ],
  },
  {
    id: 'call-004',
    accountId: 'acc-008',
    accountName: 'Digital Transform Co',
    date: '2026-03-08',
    duration: '0:45',
    outcome: 'voicemail',
    sentiment: 'neutral',
    retryCount: 2,
    transcript: [
      'System: You\'ve reached Digital Transform Co. Please leave a message.',
      'Agent: Hi Christopher, this is David from Revenue Navigator. I wanted to connect about your upcoming renewal and see how we can better support your team. Please call me back at your convenience.',
    ],
  },
  {
    id: 'call-005',
    accountId: 'acc-006',
    accountName: 'CloudNet Solutions',
    date: '2026-03-07',
    duration: '6:22',
    outcome: 'picked_up',
    sentiment: 'negative',
    retryCount: 0,
    transcript: [
      'Agent: Hi Daniel, Michelle calling from Revenue Navigator.',
      'Customer: Look, I don\'t have much time. We\'re not happy with the service.',
      'Agent: I understand. What specific issues are you experiencing?',
      'Customer: Low adoption, features don\'t match what we were promised.',
      'Agent: I\'d like to schedule a detailed review to address these concerns.',
      'Customer: Maybe. Send me some times.',
    ],
  },
  {
    id: 'call-006',
    accountId: 'acc-011',
    accountName: 'StartUp Labs',
    date: '2026-03-07',
    duration: '10:18',
    outcome: 'picked_up',
    sentiment: 'positive',
    retryCount: 0,
    transcript: [
      'Agent: Hi Alex, Sarah here from Revenue Navigator.',
      'Customer: Hey Sarah! How are things?',
      'Agent: Great! I wanted to touch base about your usage patterns.',
      'Customer: Yeah, we\'ve been using it a lot. Really helpful for our team.',
      'Agent: That\'s excellent. Have you thought about adding more seats?',
      'Customer: Actually yes, we just hired three more people.',
      'Agent: Perfect timing. I\'ll send over an upgrade proposal.',
    ],
  },
  {
    id: 'call-007',
    accountId: 'acc-003',
    accountName: 'Global Solutions LLC',
    date: '2026-03-06',
    duration: '0:00',
    outcome: 'missed',
    sentiment: 'neutral',
    retryCount: 1,
    transcript: [],
  },
  {
    id: 'call-008',
    accountId: 'acc-012',
    accountName: 'Growth Ventures',
    date: '2026-03-06',
    duration: '9:05',
    outcome: 'picked_up',
    sentiment: 'positive',
    retryCount: 0,
    transcript: [
      'Agent: Hi Maria, Michael from Revenue Navigator.',
      'Customer: Hi Michael, good timing. I wanted to discuss expansion.',
      'Agent: Wonderful! What are you thinking?',
      'Customer: We want to roll out to the entire finance department.',
      'Agent: That\'s great news. That would be about 15 additional users?',
      'Customer: Yes, exactly. Can you send pricing?',
      'Agent: Absolutely, I\'ll have that to you today.',
    ],
  },
  {
    id: 'call-009',
    accountId: 'acc-010',
    accountName: 'Legacy Systems Corp',
    date: '2026-03-05',
    duration: '0:32',
    outcome: 'voicemail',
    sentiment: 'neutral',
    retryCount: 3,
    transcript: [
      'System: Please leave a message after the tone.',
      'Agent: Hi Richard, this is Lisa from Revenue Navigator. I\'ve been trying to reach you regarding your account. Please give me a call back when you have a moment.',
    ],
  },
  {
    id: 'call-010',
    accountId: 'acc-002',
    accountName: 'TechVision Inc',
    date: '2026-03-05',
    duration: '11:50',
    outcome: 'picked_up',
    sentiment: 'positive',
    retryCount: 0,
    transcript: [
      'Agent: Hello Emily, Michael here from Revenue Navigator.',
      'Customer: Hi Michael, thanks for calling.',
      'Agent: I wanted to discuss the upsell opportunity we identified.',
      'Customer: Yes, we\'re interested in the premium features.',
      'Agent: Great! I\'ve prepared a detailed proposal with ROI projections.',
      'Customer: Send it over and I\'ll review with the team.',
      'Agent: Will do. I\'ll also include some case studies from similar companies.',
    ],
  },
];

export const mockDashboardStats = {
  total_accounts: mockAccounts.length,
  total_arr: mockAccounts.filter(a => a.billingInterval === 'annual').reduce((sum, a) => sum + (a.arr ?? 0), 0),
  total_mrr: mockAccounts.filter(a => a.billingInterval === 'monthly').reduce((sum, a) => sum + (a.mrr ?? 0), 0),
  churn_risk_count: mockAccounts.filter(a => a.riskScore >= 70 && a.status !== 'renewed').length,
  avg_health_score: mockAccounts.reduce((sum, a) => sum + a.healthScore, 0) / mockAccounts.length,
  avg_relationship_score: mockAccounts.reduce((sum, a) => sum + a.relationshipScore, 0) / mockAccounts.length,
  avg_sentiment_score: mockAccounts.reduce((sum, a) => sum + a.sentimentScore, 0) / mockAccounts.length,
  total_opportunities: mockOpportunities.length,
  total_pipeline_value: mockOpportunities.reduce((sum, o) => sum + o.value, 0),
};
