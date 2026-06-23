import { randomUUID } from 'crypto';
import type { Job } from './types.js';

const jobs = new Map<string, Job>();

export function createJob(urls: string[]) {
    const job: Job = {
        id: randomUUID(),
        createdAt: new Date().toISOString(),
        status: 'pending',
        urls: urls.map((url) => ({
            url,
            status: 'pending',
        })),
        abortController: new AbortController(),
    };

    jobs.set(job.id, job);

    return job;
}

export function getJobs() {
    return Array.from(jobs.values());
}

export function getJob(id: string) {
    return jobs.get(id);
}