import type { EmailLog, Lead, LeadStatus, MetricsData, PaginationMeta, Partner } from './api';

const STATUS_COUNTS: Record<LeadStatus, number> = {
  new_lead: 248,
  First_Email_Sent: 310,
  Followup_1_Sent: 180,
  Followup_2_Sent: 116,
  Meeting_Booked: 36,
  Meeting_Reminder_Sent: 12,
  Meeting_Done: 31,
  Deal_Signed: 14,
  Cold: 248,
  Lost: 89,
};

const FIRST_NAMES = [
  'Maya', 'Kenji', 'Sofia', 'Amina', 'Oliver', 'Noor', 'Luca', 'Priya', 'Daniel', 'Fatima',
  'Hana', 'Mateo', 'Amara', 'Ethan', 'Layla', 'Theo', 'Nadia', 'Ravi', 'Elena', 'Samir',
  'Grace', 'Yuki', 'Leila', 'Adam', 'Mina', 'Rafael', 'Zara', 'Jonah', 'Ines', 'Omar',
  'Mariam', 'Felix', 'Anika', 'Hugo', 'Salma', 'Arjun',
];

const LAST_NAMES = [
  'Al-Farsi', 'Sato', 'Alvarez', 'Diallo', 'Grant', 'Hassan', 'Moretti', 'Sharma', 'Mensah', 'Rahman',
  'Tanaka', 'Costa', 'Okafor', 'Bennett', 'Nasser', 'Dubois', 'Patel', 'Kim', 'Garcia', 'Farouk',
  'Wong', 'Ibrahim', 'Silva', 'Khan', 'Martin', 'Yamamoto', 'Ndlovu', 'Cohen', 'Santos', 'Ali',
  'Andersson', 'Nguyen', 'Roberts', 'Kowalski', 'Petrov', 'Abdullah', 'Fischer', 'Larsen', 'Haddad', 'Chowdhury',
];

const INSTITUTES = [
  'Meridian Clinical Academy',
  'Northshore Medical Training Centre',
  'Iberia Institute of Health Education',
  'Cedarbridge Medical College',
  'Aster Health Sciences Academy',
  'Pacific Clinical Learning Institute',
  'Redwood College of Allied Health',
  'Atlas Medical Training Network',
  'Westbridge Academy of Nursing',
  'Bluewater Institute of Clinical Practice',
  'Alpine Medical Education Centre',
  'Sundial Health Training Institute',
  'Monarch School of Medicine & Practice',
  'Harbourview Medical Academy',
];

const POSITIONS = [
  'Partnerships Director',
  'Dean of Clinical Education',
  'Head of International Programs',
  'Director of Medical Training',
  'Chief Academic Officer',
  'Clinical Simulation Lead',
];

const INDUSTRIES = ['Medical Education', 'Nursing Training', 'Clinical Simulation', 'Allied Health'];
const CAMPAIGNS = ['Global Partners — Q4', 'Clinical Education Outreach', 'APAC Institute Network', 'International Academy Program'];
const STAGES: LeadStatus[] = [
  'new_lead', 'First_Email_Sent', 'Followup_1_Sent', 'Followup_2_Sent',
  'Meeting_Booked', 'Meeting_Reminder_Sent', 'Meeting_Done', 'Deal_Signed', 'Cold', 'Lost',
];

function dateDaysFromNow(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() + days);
  date.setHours(12, 0, 0, 0);
  return date.toISOString();
}

function stageForStatus(status: LeadStatus, index: number): number {
  if (status === 'Cold') return index % 2 === 0 ? 1 : 2;
  if (status === 'Lost') return 3;
  return STAGES.indexOf(status);
}

function createLead(index: number, status: LeadStatus): Lead {
  const firstName = FIRST_NAMES[index % FIRST_NAMES.length];
  const lastName = LAST_NAMES[Math.floor(index / FIRST_NAMES.length) % LAST_NAMES.length];
  const companyIndex = index % INSTITUTES.length;
  const fullNameSlug = `${firstName}.${lastName}`.toLowerCase().replace(/[^a-z.]/g, '');
  const email = `${fullNameSlug}.${String(index + 1).padStart(4, '0')}@example.org`;
  const stage = stageForStatus(status, index);
  const firstEmailAt = stage >= 1 ? dateDaysFromNow(-35 - (index % 90)) : null;
  const followup1At = stage >= 2 ? dateDaysFromNow(-21 - (index % 30)) : null;
  const followup2At = stage >= 3 ? dateDaysFromNow(-10 - (index % 15)) : null;
  const hasMeeting = stage >= 4;
  const isMeetingComplete = status === 'Meeting_Done' || status === 'Deal_Signed';
  const meetingAt = hasMeeting
    ? dateDaysFromNow(isMeetingComplete ? -3 - (index % 35) : 1 + (index % 12))
    : null;
  const whatsappSent = index % 4 === 0;

  return {
    id: `demo-lead-${String(index + 1).padStart(4, '0')}`,
    email,
    first_name: firstName,
    last_name: lastName,
    company: INSTITUTES[companyIndex],
    position: POSITIONS[index % POSITIONS.length],
    industry: INDUSTRIES[index % INDUSTRIES.length],
    website: `www.institute-${companyIndex + 1}.example`,
    linkedin: `https://linkedin.example/in/${fullNameSlug.replace('.', '-')}`,
    phone: `+44 7700 ${String(100000 + (index % 899999)).slice(0, 6)}`,
    pain_point: [
      'Expanding international clinical placements',
      'Seeking accredited simulation training partners',
      'Building a stronger continuing-education pathway',
      'Growing cross-border faculty exchange opportunities',
    ][index % 4],
    status,
    campaign_name: CAMPAIGNS[index % CAMPAIGNS.length],
    first_email_sent: stage >= 1,
    first_email_sent_at: firstEmailAt,
    first_email_subject: stage >= 1 ? 'Exploring a clinical education partnership' : undefined,
    first_email_body: stage >= 1 ? '<p>Hello,</p><p>We would love to explore a practical partnership in medical education.</p>' : undefined,
    followup_1_sent: stage >= 2,
    followup_1_sent_at: followup1At,
    followup_1_subject: stage >= 2 ? 'Following up on our partnership conversation' : undefined,
    followup_1_body: stage >= 2 ? '<p>Sharing a brief follow-up and a few possible next steps.</p>' : undefined,
    followup_2_sent: stage >= 3,
    followup_2_sent_at: followup2At,
    followup_2_subject: stage >= 3 ? 'A quick note on clinical training collaboration' : undefined,
    followup_2_body: stage >= 3 ? '<p>Happy to reconnect whenever the timing is right.</p>' : undefined,
    confirmation_email_sent: hasMeeting,
    meeting_reminder_sent: status === 'Meeting_Reminder_Sent' || isMeetingComplete,
    meeting_booked: hasMeeting,
    meeting_datetime: meetingAt,
    meeting_event_title: hasMeeting ? 'Partnership Discovery Call' : '',
    meeting_location: hasMeeting ? 'Online meeting' : undefined,
    meeting_link: hasMeeting ? `https://meet.example/medicpro-${index + 1}` : undefined,
    meeting_duration: hasMeeting ? '30 minutes' : undefined,
    meeting_done: isMeetingComplete,
    deal_signed: status === 'Deal_Signed',
    whatsapp_sent: whatsappSent,
    whatsapp_sent_at: whatsappSent ? dateDaysFromNow(-2 - (index % 18)) : null,
    created_at: dateDaysFromNow(-1 - (index % 240)),
    updated_at: dateDaysFromNow(-(index % 18)),
  };
}

const initialLeads: Lead[] = [];
let leadIndex = 0;
for (const status of STAGES) {
  for (let count = 0; count < STATUS_COUNTS[status]; count += 1) {
    initialLeads.push(createLead(leadIndex, status));
    leadIndex += 1;
  }
}

export const DEMO_LEADS = initialLeads;

function createEmailHistory(lead: Lead): EmailLog[] {
  const history: EmailLog[] = [];
  const events = [
    { key: 'first_email_sent', type: 'cold_email', subject: 'Exploring a clinical education partnership', date: lead.first_email_sent_at },
    { key: 'followup_1_sent', type: 'followup_1', subject: 'Following up on our partnership conversation', date: lead.followup_1_sent_at },
    { key: 'followup_2_sent', type: 'followup_2', subject: 'A quick note on clinical training collaboration', date: lead.followup_2_sent_at },
    { key: 'confirmation_email_sent', type: 'confirmation', subject: 'Your partnership discovery call is confirmed', date: lead.meeting_datetime },
    { key: 'meeting_reminder_sent', type: 'meeting_reminder', subject: 'Reminder: partnership discovery call', date: lead.meeting_datetime },
  ];

  for (const [index, event] of events.entries()) {
    const sent = event.key === 'first_email_sent'
      ? lead.first_email_sent
      : event.key === 'followup_1_sent'
        ? lead.followup_1_sent
        : event.key === 'followup_2_sent'
          ? lead.followup_2_sent
          : event.key === 'confirmation_email_sent'
            ? lead.confirmation_email_sent
            : lead.meeting_reminder_sent;
    if (!sent) continue;
    history.push({
      id: `${lead.id}-email-${index + 1}`,
      lead_email: lead.email,
      lead_name: `${lead.first_name} ${lead.last_name}`,
      company: lead.company,
      email_type: event.type,
      subject: event.subject,
      body_html: `<p>Hello ${lead.first_name},</p><p>${event.subject}. We would be glad to discuss how our teams can support practical medical education.</p><p>Kind regards,<br />MedicPro International Academy</p>`,
      status: 'sent',
      campaign_name: lead.campaign_name,
      sent_at: event.date || lead.updated_at,
    });
  }
  return history;
}

export const DEMO_PARTNERS: Partner[] = DEMO_LEADS
  .filter(lead => lead.deal_signed)
  .map((lead, index) => ({
    id: `demo-partner-${String(index + 1).padStart(3, '0')}`,
    email: lead.email,
    first_name: lead.first_name,
    last_name: lead.last_name,
    company: lead.company,
    position: lead.position,
    industry: lead.industry,
    website: lead.website,
    linkedin: lead.linkedin,
    phone: lead.phone,
    campaign_name: lead.campaign_name,
    partner_since: dateDaysFromNow(-3 - (index * 5)),
    partner_notes: 'Partnership established for clinical training and faculty exchange.',
    deal_signed_at: lead.updated_at,
    first_email_sent_at: lead.first_email_sent_at || lead.created_at,
    meeting_datetime: lead.meeting_datetime || lead.updated_at,
    meeting_done_at: lead.meeting_datetime || lead.updated_at,
  }));

export function getDemoLeads(params: { status?: string; search?: string; page?: number; limit?: number }) {
  const search = (params.search || '').trim().toLowerCase();
  const status = params.status || 'all';
  const filtered = DEMO_LEADS
    .filter(lead => status === 'all' || lead.status === status)
    .filter(lead => !search || [
      lead.first_name, lead.last_name, lead.email, lead.company, lead.position, lead.industry,
    ].some(value => value.toLowerCase().includes(search)))
    .sort((a, b) => b.updated_at.localeCompare(a.updated_at));
  const limit = Math.max(1, params.limit || 20);
  const page = Math.max(1, params.page || 1);
  const total = filtered.length;
  const totalPages = Math.ceil(total / limit);
  const start = (page - 1) * limit;
  const meta: PaginationMeta = { page, limit, total, total_pages: totalPages };
  return { data: filtered.slice(start, start + limit), meta };
}

export function getDemoLeadDetail(email: string) {
  const lead = DEMO_LEADS.find(item => item.email.toLowerCase() === email.toLowerCase());
  if (!lead) throw new Error('Lead not found');
  const emailHistory = createEmailHistory(lead);
  return {
    data: {
      lead,
      email_history: emailHistory,
      stats: { emails_sent: emailHistory.length, meetings_booked: Number(lead.meeting_booked), deal_signed: Number(lead.deal_signed) },
    },
  };
}

export function getDemoPartners(params: { search?: string; page?: number; limit?: number }) {
  const search = (params.search || '').trim().toLowerCase();
  const filtered = DEMO_PARTNERS
    .filter(partner => !search || [
      partner.first_name, partner.last_name, partner.email, partner.company, partner.industry,
    ].some(value => value.toLowerCase().includes(search)))
    .sort((a, b) => b.partner_since.localeCompare(a.partner_since));
  const limit = Math.max(1, params.limit || 20);
  const page = Math.max(1, params.page || 1);
  const total = filtered.length;
  const totalPages = Math.ceil(total / limit);
  const start = (page - 1) * limit;
  const meta: PaginationMeta = { page, limit, total, total_pages: totalPages };
  return { data: filtered.slice(start, start + limit), meta };
}

export function getDemoMetrics(dateFrom: string, dateTo: string): { data: MetricsData } {
  const start = new Date(`${dateFrom}T00:00:00.000Z`);
  const end = new Date(`${dateTo}T00:00:00.000Z`);
  const validStart = Number.isNaN(start.getTime()) ? new Date() : start;
  const validEnd = Number.isNaN(end.getTime()) ? validStart : end;
  const spanDays = Math.max(1, Math.floor((validEnd.getTime() - validStart.getTime()) / 86400000) + 1);
  const pointCount = Math.min(30, spanDays);
  const weights = Array.from({ length: pointCount }, (_, index) => 45 + ((index * 13 + index * index) % 35));
  const weightTotal = weights.reduce((sum, value) => sum + value, 0);
  const dailyValues = weights.map(weight => Math.floor((weight / weightTotal) * 1842));
  dailyValues[dailyValues.length - 1] += 1842 - dailyValues.reduce((sum, value) => sum + value, 0);

  const dailyChart = dailyValues.map((emailsSent, index) => {
    const timestamp = pointCount === 1
      ? validStart.getTime()
      : validStart.getTime() + ((validEnd.getTime() - validStart.getTime()) * index) / (pointCount - 1);
    const date = new Date(timestamp);
    return {
      date: date.toISOString().slice(0, 10),
      label: date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' }),
      emails_sent: emailsSent,
    };
  });

  return {
    data: {
      pipeline: {
        total_leads: 1284,
        by_status: { ...STATUS_COUNTS },
        meetings_booked: 93,
        meetings_done: 31,
        deals_signed: 14,
        cold_leads: STATUS_COUNTS.Cold,
      },
      conversions: { lead_to_meeting_rate: 7.2, meeting_to_deal_rate: 15.1 },
      activity: {
        period: { from: dateFrom, to: dateTo },
        new_leads: 167,
        total_emails_sent: 1842,
        by_email_type: {
          cold_email: 1260,
          followup_1: 390,
          followup_2: 124,
          confirmation: 42,
          meeting_reminder: 26,
        },
        daily_chart: dailyChart,
      },
    },
  };
}

export function updateDemoLeadStatus(email: string, status: LeadStatus) {
  const lead = DEMO_LEADS.find(item => item.email.toLowerCase() === email.toLowerCase());
  if (lead) {
    lead.status = status;
    lead.updated_at = new Date().toISOString();
  }
  return { message: 'Demo lead status updated' };
}

export function toggleDemoWhatsapp(email: string, whatsappSent: boolean) {
  const lead = DEMO_LEADS.find(item => item.email.toLowerCase() === email.toLowerCase());
  if (lead) {
    lead.whatsapp_sent = whatsappSent;
    lead.whatsapp_sent_at = whatsappSent ? new Date().toISOString() : null;
  }
  return { message: 'Demo WhatsApp status updated', whatsapp_sent: whatsappSent };
}

export function addDemoLead(params: {
  email: string; first_name: string; last_name?: string; company?: string;
  position?: string; industry?: string; website?: string; linkedin?: string;
  phone?: string; pain_point?: string; campaign_name?: string;
}) {
  const now = new Date().toISOString();
  DEMO_LEADS.unshift({
    id: `demo-lead-${Date.now()}`,
    email: params.email,
    first_name: params.first_name,
    last_name: params.last_name || '',
    company: params.company || '',
    position: params.position || '',
    industry: params.industry || '',
    website: params.website || '',
    linkedin: params.linkedin,
    phone: params.phone,
    pain_point: params.pain_point,
    status: 'new_lead',
    campaign_name: params.campaign_name || 'Manual Entry',
    first_email_sent: false,
    first_email_sent_at: null,
    followup_1_sent: false,
    followup_1_sent_at: null,
    followup_2_sent: false,
    followup_2_sent_at: null,
    confirmation_email_sent: false,
    meeting_reminder_sent: false,
    meeting_booked: false,
    meeting_datetime: null,
    meeting_event_title: '',
    meeting_done: false,
    deal_signed: false,
    whatsapp_sent: false,
    whatsapp_sent_at: null,
    created_at: now,
    updated_at: now,
  });
  return { message: 'Demo lead added' };
}

export function updateDemoLeadInfo(email: string, fields: Partial<Pick<Lead,
  'first_name' | 'last_name' | 'company' | 'position' | 'industry' | 'website' | 'linkedin' | 'phone' | 'pain_point'
>>) {
  const lead = DEMO_LEADS.find(item => item.email.toLowerCase() === email.toLowerCase());
  if (lead) Object.assign(lead, fields, { updated_at: new Date().toISOString() });
  return { message: 'Demo lead updated' };
}

export function moveDemoLeadToPartner(email: string, partnerNotes: string) {
  const leadIndex = DEMO_LEADS.findIndex(item => item.email.toLowerCase() === email.toLowerCase());
  if (leadIndex >= 0) {
    const [lead] = DEMO_LEADS.splice(leadIndex, 1);
    const now = new Date().toISOString();
    DEMO_PARTNERS.unshift({
      id: `demo-partner-${Date.now()}`,
      email: lead.email,
      first_name: lead.first_name,
      last_name: lead.last_name,
      company: lead.company,
      position: lead.position,
      industry: lead.industry,
      website: lead.website,
      linkedin: lead.linkedin,
      phone: lead.phone,
      campaign_name: lead.campaign_name,
      partner_since: now,
      partner_notes: partnerNotes,
      deal_signed_at: now,
      first_email_sent_at: lead.first_email_sent_at || now,
      meeting_datetime: lead.meeting_datetime || now,
      meeting_done_at: lead.meeting_datetime || now,
    });
  }
  return { message: 'Demo lead moved to partners' };
}

export function addDemoPartner(params: {
  email: string; first_name: string; company: string; last_name?: string;
  position?: string; industry?: string; website?: string; linkedin?: string;
  phone?: string; campaign_name?: string; partner_notes?: string;
}) {
  const now = new Date().toISOString();
  DEMO_PARTNERS.unshift({
    id: `demo-partner-${Date.now()}`,
    email: params.email,
    first_name: params.first_name,
    last_name: params.last_name || '',
    company: params.company,
    position: params.position || '',
    industry: params.industry || '',
    website: params.website || '',
    linkedin: params.linkedin,
    phone: params.phone,
    campaign_name: params.campaign_name || 'Manual Entry',
    partner_since: now,
    partner_notes: params.partner_notes || '',
    deal_signed_at: now,
    first_email_sent_at: now,
    meeting_datetime: now,
  });
  return { message: 'Demo partner added' };
}

export function updateDemoPartner(email: string, fields: Partial<Pick<Partner,
  'first_name' | 'last_name' | 'company' | 'position' | 'industry' | 'website' | 'linkedin' | 'phone' | 'campaign_name' | 'partner_notes'
>>) {
  const partner = DEMO_PARTNERS.find(item => item.email.toLowerCase() === email.toLowerCase());
  if (partner) Object.assign(partner, fields);
  return { message: 'Demo partner updated' };
}