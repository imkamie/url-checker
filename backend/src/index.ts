import express from 'express';
import cors from 'cors';
import { jobsRouter } from './jobs/jobs.routes.js';

const app = express();

app.use(cors());
app.use(express.json({ limit: '100kb' }));

app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
});

app.use('/api/jobs', jobsRouter);

const PORT = Number(process.env.PORT) || 3000;

app.listen(PORT, () => {
    console.log(`Backend is running on http://localhost:${PORT}`);
});
