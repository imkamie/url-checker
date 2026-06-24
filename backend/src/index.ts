import express from 'express';
import cors from 'cors';

import { cancelJob, createJob, getJob, getJobs } from './jobs/jobs.service.js';

const app = express();

app.use(cors());
app.use(express.json());

app.post('/api/jobs', (req, res) => {
    const urls = req.body.urls;

    if (!Array.isArray(urls)) {
        res.status(400).json({ message: 'urls should be an array' });
        return;
    }

    const normalizedUrls = urls
        .map((url) => String(url).trim())
        .filter(Boolean);

    if (normalizedUrls.length === 0) {
        res.status(400).json({ message: 'urls should not be empty' });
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

app.get('/api/jobs', (_req, res) => {
    res.json(getJobs());
});

app.get('/api/jobs/:id', (req, res) => {
    const job = getJob(req.params.id);

    if (!job) {
        res.status(404).json({ message: 'Job not found' });
        return;
    }

    res.json(job);
});

app.delete('/api/jobs/:id', (req, res) => {
    const job = cancelJob(req.params.id);

    if (!job) {
        res.status(404).json({ message: 'Job not found' });
        return;
    }

    res.json({ message: 'Job cancelled' });
});

app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
});

const PORT = Number(process.env.PORT) || 3000;

app.listen(PORT, () => {
    console.log(`Backend is running on http://localhost:${PORT}`);
});;

function isValidUrl(value: string) {
    try {
        const url = new URL(value);

        return url.protocol === 'http:' || url.protocol === 'https:';
    } catch {
        return false;
    }
}