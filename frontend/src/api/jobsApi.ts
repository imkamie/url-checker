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

    return handleResponse<{ jobId: string }>(response);
}

export async function fetchJobs() {
    const response = await fetch(`${API_URL}/jobs`);

    return handleResponse<JobSummary[]>(response);
}

export async function fetchJob(id: string, signal?: AbortSignal) {
    const response = await fetch(`${API_URL}/jobs/${id}`, { signal });

    return handleResponse<JobDetails>(response);
}

export async function cancelJob(id: string) {
    const response = await fetch(`${API_URL}/jobs/${id}`, {
        method: 'DELETE',
    });

    await handleResponse<{ message: string }>(response);
}

async function handleResponse<T>(response: Response): Promise<T> {
    if (!response.ok) {
        const errorText = await response.text();

        try {
            const errorJson = JSON.parse(errorText) as {
                message?: string;
                invalidUrls?: string[];
            };

            if (errorJson.invalidUrls && errorJson.invalidUrls.length > 0) {
                throw new Error(
                    `${errorJson.message ?? 'Invalid request'}: ${errorJson.invalidUrls.join(', ')}`,
                );
            }

            throw new Error(errorJson.message ?? 'Request failed');
        } catch {
            throw new Error(errorText || 'Request failed');
        }
    }

    return response.json() as Promise<T>;
}
