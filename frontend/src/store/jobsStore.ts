import { create } from 'zustand';
import type { JobDetails, JobSummary } from '../types/jobs';
import * as jobsApi from '../api/jobsApi';

interface FetchOptions {
    silent?: boolean;
}

interface JobsState {
    jobs: JobSummary[];
    activeJobId: string | null;
    activeJob: JobDetails | null;

    isJobsLoading: boolean;
    isJobLoading: boolean;
    error: string | null;

    fetchJobs: (options?: FetchOptions) => Promise<void>;
    fetchJob: (
        id: string,
        signal?: AbortSignal,
        options?: FetchOptions,
    ) => Promise<void>;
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

    fetchJobs: async (options) => {
        if (!options?.silent) {
            set({ isJobsLoading: true, error: null });
        }

        try {
            const jobs = await jobsApi.fetchJobs();
            set({ jobs });
        } catch (error) {
            set({ error: getErrorMessage(error) });
        } finally {
            if (!options?.silent) {
                set({ isJobsLoading: false });
            }
        }
    },

    fetchJob: async (id, signal, options) => {
        if (!options?.silent) {
            set({ isJobLoading: true, error: null });
        }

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
            if (!options?.silent) {
                set({ isJobLoading: false });
            }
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

            await Promise.all([
                get().fetchJobs({ silent: true }),
                get().fetchJob(jobId, undefined, { silent: false }),
            ]);
        } catch (error) {
            set({ error: getErrorMessage(error) });
        }
    },

    cancelJob: async (id) => {
        set({ error: null });

        try {
            await jobsApi.cancelJob(id);

            await Promise.all([
                get().fetchJobs({ silent: true }),
                get().fetchJob(id, undefined, { silent: true }),
            ]);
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

function getErrorMessage(error: unknown): string {
    if (error instanceof Error) {
        return error.message;
    }

    return 'Unknown error';
}
