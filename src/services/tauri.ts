import { IncidentOverviewData } from '../types/ipc';

export const INITIAL_INCIDENT_DATA: IncidentOverviewData = {
  incident: {
    id: 'INC-2026-4820',
    title: 'Production Database Connection Pool Exhaustion (502 Gateway)',
    severity: 'sev1',
    commander: 'Alex Thorne (Staff SRE)',
    ttd_minutes: 4,
    mttr_minutes: 38,
    loss_estimate: 14200.0,
    impact_tickets: 142,
  },
  events: [
    {
      timestamp: '14:18:02 UTC',
      source: 'pagerduty',
      author: 'Datadog AlertBot',
      description: 'Triggered P1 alert: API 502 error rate exceeds 15%',
      is_milestone: true,
    },
    {
      timestamp: '14:19:15 UTC',
      source: 'slack',
      author: 'Alex Thorne',
      description: 'Acknowledged P1. Declared SEV-1 outage. Opening Zoom bridge.',
      is_milestone: false,
    },
    {
      timestamp: '14:22:40 UTC',
      source: 'slack',
      author: 'Sarah Lin (DBA)',
      description: 'Investigating PgBouncer logs. Total active connections = 100/100 max.',
      is_milestone: false,
    },
    {
      timestamp: '14:27:10 UTC',
      source: 'github',
      author: 'CI/CD Deployment',
      description: 'Deployment release-2026-08-15-v4 completed without replica check',
      is_milestone: false,
    },
    {
      timestamp: '14:38:00 UTC',
      source: 'slack',
      author: 'Sarah Lin (DBA)',
      description: 'Identified locked query PID 91842 running unindexed table scan. Terminating query.',
      is_milestone: true,
    },
    {
      timestamp: '14:44:20 UTC',
      source: 'slack',
      author: 'Alex Thorne',
      description: 'Connection pool drained to 18%. 502 error rate dropped to 0.01%.',
      is_milestone: false,
    },
    {
      timestamp: '14:56:00 UTC',
      source: 'slack',
      author: 'Alex Thorne',
      description: 'All health checks green for 12 mins. Outage officially resolved.',
      is_milestone: true,
    },
  ],
  five_whys: [
    { level: 1, question: 'Why did checkout payment fail?', answer: 'The API server returned 502 Bad Gateway to 142 users.' },
    { level: 2, question: 'Why did it return 502 Bad Gateway?', answer: 'All 100 database connection pool slots were completely exhausted.' },
    { level: 3, question: 'Why were all pool slots exhausted?', answer: 'A slow unindexed analytics query locked tables without a statement timeout.' },
    { level: 4, question: 'Why was the analytics query hitting the primary DB?', answer: 'Read-replica routing fallback was silently triggered during deployment.' },
    { level: 5, question: 'Why was there no automated failover check?', answer: 'The pre-flight deployment check did not verify read-replica availability.' },
  ],
  action_items: [
    {
      id: 'act_01',
      category: 'prevention',
      description: 'Enforce 5000ms global statement_timeout on all primary database connections',
      owner: 'Sarah Lin',
      priority: 'P0',
      jira_key: 'INFRA-482',
      status: 'open',
    },
    {
      id: 'act_02',
      category: 'detection',
      description: 'Add PagerDuty alert when PgBouncer pool utilization reaches 80% for > 60s',
      owner: 'Alex Thorne',
      priority: 'P1',
      jira_key: 'INFRA-483',
      status: 'completed',
    },
    {
      id: 'act_03',
      category: 'process',
      description: 'Update deployment pipeline to gate releases on read-replica health',
      owner: 'Dave Miller',
      priority: 'P1',
      jira_key: 'INFRA-484',
      status: 'open',
    },
  ],
};

export async function fetchIncidentData(): Promise<IncidentOverviewData> {
  if (typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window) {
    try {
      const { invoke } = await import('@tauri-apps/api/core');
      return await invoke<IncidentOverviewData>('fetch_incident_data');
    } catch (e) {
      console.warn('Tauri invoke fetch_incident_data fallback:', e);
    }
  }
  return INITIAL_INCIDENT_DATA;
}

export async function addActionItem(
  category: string,
  description: string,
  owner: string,
  priority: string
): Promise<IncidentOverviewData> {
  if (typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window) {
    try {
      const { invoke } = await import('@tauri-apps/api/core');
      return await invoke<IncidentOverviewData>('add_action_item', {
        category,
        description,
        owner,
        priority,
      });
    } catch (e) {
      console.warn('Tauri invoke add_action_item fallback:', e);
    }
  }
  const newItem = {
    id: `act_${Date.now()}`,
    category,
    description,
    owner,
    priority,
    jira_key: `INFRA-${Math.floor(Math.random() * 500) + 500}`,
    status: 'open',
  };
  return {
    ...INITIAL_INCIDENT_DATA,
    action_items: [...INITIAL_INCIDENT_DATA.action_items, newItem],
  };
}
