import { randomUUID } from 'crypto';
import type { Job, UrlCheck } from './types.js';

const jobs = new Map<string, Job>();

const CONCURRENCY_LIMIT = 5;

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

    void processJob(job.id);

    return job;
}

export function getJobs() {
    return Array.from(jobs.values()).map((job) => ({
        id: job.id,
        createdAt: job.createdAt,
        status: job.status,
        total: job.urls.length,
        success: job.urls.filter((item) => item.status === 'success').length,
        error: job.urls.filter((item) => item.status === 'error').length,
    }));
}

export function getJob(id: string) {
    const job = jobs.get(id);

    if (!job) {
        return null;
    }

    return serializeJob(job);
}

export function cancelJob(id: string) {
    const job = jobs.get(id);

    if (!job) {
        return null;
    }

    job.status = 'cancelled';
    job.abortController.abort();

    for (const item of job.urls) {
        if (item.status === 'pending') {
            item.status = 'cancelled';
        }
    }

    return job;
}

async function processJob(id: string) {
    const job = jobs.get(id);

    if (!job) {
        return;
    }

    job.status = 'in_progress';

    const queue = [...job.urls];
    const workers = Array.from({ length: CONCURRENCY_LIMIT }, () =>
        runWorker(job.id, queue),
    );

    await Promise.all(workers);

    const currentJob = jobs.get(id);

    if (!currentJob || currentJob.status === 'cancelled') {
        return;
    }

    currentJob.status = 'completed';
}

async function runWorker(jobId: string, queue: UrlCheck[]) {
    while (queue.length > 0) {
        const job = jobs.get(jobId);

        if (!job || job.status === 'cancelled') {
            return;
        }

        const item = queue.shift();

        if (!item || item.status !== 'pending') {
            continue;
        }

        await checkUrl(jobId, item);
    }
}

async function checkUrl(jobId: string, item: UrlCheck) {
    const jobBeforeStart = jobs.get(jobId);

    if (!jobBeforeStart || jobBeforeStart.status === 'cancelled') {
        item.status = 'cancelled';
        return;
    }

    item.status = 'in_progress';
    item.startedAt = new Date().toISOString();

    const startedAtMs = Date.now();

    try {
        const response = await fetch(item.url, {
            method: 'HEAD',
            signal: jobBeforeStart.abortController.signal,
        });

        await randomDelay();

        const jobAfterDelay = jobs.get(jobId);

        if (!jobAfterDelay || jobAfterDelay.status === 'cancelled') {
            item.status = 'cancelled';
            return;
        }

        item.status = 'success';
        item.httpStatus = response.status;
    } catch (error) {
        const currentJob = jobs.get(jobId);

        item.status = currentJob?.status === 'cancelled' ? 'cancelled' : 'error';
        item.error = getErrorMessage(error);
    } finally {
        item.finishedAt = new Date().toISOString();
        item.durationMs = Date.now() - startedAtMs;
    }
}

function randomDelay() {
    const delayMs = Math.floor(Math.random() * 10_000);

    return new Promise((resolve) => {
        setTimeout(resolve, delayMs);
    });
}

function getErrorMessage(error: unknown) {
    if (error instanceof Error) {
        return error.message;
    }

    return 'Unknown error';
}

function serializeJob(job: Job) {
    return {
        id: job.id,
        createdAt: job.createdAt,
        status: job.status,
        urls: job.urls,
    };
}