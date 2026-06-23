import express from 'express';
import cors from 'cors';

import { cancelJob, createJob, getJob, getJobs } from './jobs/jobs.service.js';

const app = express();

app.use(cors());
app.use(express.json());

app.post('/api/jobs', (req, res) => {
    const urls = req.body.urls;

    if (!Array.isArray(urls) || urls.length === 0) {
        res.status(400).json({ message: 'urls should be a non-empty array' });
        return;
    }

    const job = createJob(urls);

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

app.listen(3000, () => {
    console.log('Backend is running on http://localhost:3000');
});