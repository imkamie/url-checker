import { create } from 'zustand';
import type { JobDetails, JobSummary } from '../types/jobs';
import * as jobsApi from '../api/jobsApi';

interface JobsState {
    jobs: JobSummary[];
    activeJobId: string | null;
    activeJob: JobDetails | null;

    isJobsLoading: boolean;
    isJobLoading: boolean;
    error: string | null;

    fetchJobs: () => Promise<void>;
    fetchJob: (id: string, signal?: AbortSignal) => Promise<void>;
    createJob: (urls: string[]) => Promise<void>;
    cancelJob: (id: string) => Promise<void>;
    setActiveJobId: (id: string) => void;
}

export const useJobsStore = create<JobsState>((set, get) => ({
    jobs: [],
    activeJobId: null,
    activeJob: null,

    isJobsLoading: false,
    isJobLoading: false,
    error: null,

    fetchJobs: async () => {
        set({ isJobsLoading: true, error: null });

        try {
            const jobs = await jobsApi.fetchJobs();
            set({ jobs });
        } catch (error) {
            set({ error: getErrorMessage(error) });
        } finally {
            set({ isJobsLoading: false });
        }
    },

    fetchJob: async (id, signal) => {
        set({ isJobLoading: true, error: null });

        try {
            const job = await jobsApi.fetchJob(id, signal);

            if (get().activeJobId !== id) {
                return;
            }

            set({ activeJob: job });
        } catch (error) {
            if (error instanceof DOMException && error.name === 'AbortError') {
                return;
            }

            set({ error: getErrorMessage(error) });
        } finally {
            set({ isJobLoading: false });
        }
    },

    createJob: async (urls) => {
        set({ error: null });

        try {
            const { jobId } = await jobsApi.createJob(urls);

            set({
                activeJobId: jobId,
                activeJob: null,
            });

            await get().fetchJobs();
        } catch (error) {
            set({ error: getErrorMessage(error) });
        }
    },

    cancelJob: async (id) => {
        set({ error: null });

        try {
            await jobsApi.cancelJob(id);
            await get().fetchJob(id);
            await get().fetchJobs();
        } catch (error) {
            set({ error: getErrorMessage(error) });
        }
    },

    setActiveJobId: (id) => {
        set({
            activeJobId: id,
            activeJob: null,
        });

        void get().fetchJob(id);
    },
}));

function getErrorMessage(error: unknown) {
    if (error instanceof Error) {
        return error.message;
    }

    return 'Unknown error';
}