export type JobStatus =
    | 'pending'
    | 'in_progress'
    | 'completed'
    | 'cancelled';

// Status of URL processing.
export type UrlStatus =
    | 'pending'
    | 'in_progress'
    | 'success'
    | 'error'
    | 'cancelled';

export interface UrlCheck {
    url: string;
    status: UrlStatus;
    httpStatus?: number;
    error?: string;
    startedAt?: string;
    finishedAt?: string;
    durationMs?: number;
}

// Internal representation of a job stored in memory.
export interface Job {
    id: string;
    createdAt: string;
    status: JobStatus;
    urls: UrlCheck[];
    abortController: AbortController;
}
