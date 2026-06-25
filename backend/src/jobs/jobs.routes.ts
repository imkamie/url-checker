import { Router } from 'express';
import { cancelJob, createJob, getJob, getJobs } from './jobs.service.js';
import { isValidUrl } from './utils.js';

const MAX_URLS_PER_JOB = 100;

export const jobsRouter = Router();

jobsRouter.post('/', (req, res) => {
    const urls = req.body.urls;

    if (!Array.isArray(urls)) {
        res.status(400).json({ message: 'urls should be an array' });
        return;
    }

    const normalizedUrls = [
        ...new Set(
            urls
                .map((url) => String(url).trim())
                .filter(Boolean),
        ),
    ];

    if (normalizedUrls.length === 0) {
        res.status(400).json({ message: 'urls should not be empty' });
        return;
    }

    if (normalizedUrls.length > MAX_URLS_PER_JOB) {
        res.status(400).json({
            message: `Too many URLs. Maximum is ${MAX_URLS_PER_JOB}`,
        });
        return;
    }

    const invalidUrls = normalizedUrls.filter((url) => !isValidUrl(url));

    if (invalidUrls.length > 0) {
        res.status(400).json({
            message: 'Invalid URLs',
            invalidUrls,
        });
        return;
    }

    const job = createJob(normalizedUrls);

    res.status(201).json({ jobId: job.id });
});

jobsRouter.get('/', (_req, res) => {
    res.json(getJobs());
});

jobsRouter.get('/:id', (req, res) => {
    const job = getJob(req.params.id);

    if (!job) {
        res.status(404).json({ message: 'Job not found' });
        return;
    }

    res.json(job);
});

jobsRouter.delete('/:id', (req, res) => {
    const job = cancelJob(req.params.id);

    if (!job) {
        res.status(404).json({ message: 'Job not found' });
        return;
    }

    res.json({ message: 'Job cancelled' });
});
