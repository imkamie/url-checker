import type { JobDetails, JobSummary } from '../types/jobs';

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000/api';

export async function createJob(urls: string[]) {
    const response = await fetch(`${API_URL}/jobs`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ urls }),
    });

    if (!response.ok) {
        throw new Error('Failed to create job');
    }

    return response.json() as Promise<{ jobId: string }>;
}

export async function fetchJobs() {
    const response = await fetch(`${API_URL}/jobs`);

    if (!response.ok) {
        throw new Error('Failed to fetch jobs');
    }

    return response.json() as Promise<JobSummary[]>;
}

export async function fetchJob(id: string, signal?: AbortSignal) {
    const response = await fetch(`${API_URL}/jobs/${id}`, { signal });

    if (!response.ok) {
        throw new Error('Failed to fetch job');
    }

    return response.json() as Promise<JobDetails>;
}

export async function cancelJob(id: string) {
    const response = await fetch(`${API_URL}/jobs/${id}`, {
        method: 'DELETE',
    });

    if (!response.ok) {
        throw new Error('Failed to cancel job');
    }
}