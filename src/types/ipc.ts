export interface IncidentDetails {
  id: string;
  title: string;
  severity: 'sev1' | 'sev2' | 'sev3' | 'sev4';
  commander: string;
  ttd_minutes: number;
  mttr_minutes: number;
  loss_estimate: number;
  impact_tickets: number;
}

export interface TimelineEvent {
  timestamp: string;
  source: 'slack' | 'pagerduty' | 'github' | 'datadog' | 'manual';
  author: string;
  description: string;
  is_milestone: boolean;
}

export interface FiveWhyItem {
  level: number;
  question: string;
  answer: string;
}

export interface ActionItem {
  id: string;
  category: string;
  description: string;
  owner: string;
  priority: string;
  jira_key: string;
  status: string;
}

export interface IncidentOverviewData {
  incident: IncidentDetails;
  events: TimelineEvent[];
  five_whys: FiveWhyItem[];
  action_items: ActionItem[];
}
