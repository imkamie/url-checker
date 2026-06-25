export type JobStatus =
    | 'pending'
    | 'in_progress'
    | 'completed'
    | 'cancelled';

export type UrlStatus =
    | 'pending'
    | 'in_progress'
    | 'success'
    | 'error'
    | 'cancelled';

export interface JobSummary {
    id: string;
    createdAt: string;
    status: JobStatus;
    total: number;
    success: number;
    error: number;
}

export interface UrlCheck {
    url: string;
    status: UrlStatus;
    httpStatus?: number;
    error?: string;
    startedAt?: string;
    finishedAt?: string;
    durationMs?: number;
}

export interface JobDetails {
    id: string;
    createdAt: string;
    status: JobStatus;
    urls: UrlCheck[];
}

export const FINAL_JOB_STATUSES: JobStatus[] = [
    'completed',
    'cancelled',
];
