import { useEffect } from 'react';
import { JobDetails } from './components/JobDetails';
import { JobForm } from './components/JobForm';
import { JobsList } from './components/JobsList';
import { useJobsStore } from './store/jobsStore';
import { FINAL_JOB_STATUSES } from './types/jobs';

function App() {
  const activeJobId = useJobsStore((state) => state.activeJobId);
  const activeJobStatus = useJobsStore((state) => state.activeJob?.status);
  const fetchJobs = useJobsStore((state) => state.fetchJobs);
  const fetchJob = useJobsStore((state) => state.fetchJob);

  useEffect(() => {
    void fetchJobs();
  }, [fetchJobs]);

  useEffect(() => {
    if (!activeJobId) {
      return;
    }

    let currentController: AbortController | null = null;

    const loadJob = (silent = true) => {
      currentController?.abort();

      const controller = new AbortController();
      currentController = controller;

      void fetchJob(activeJobId, controller.signal, { silent });
    };

    loadJob(false);

    if (activeJobStatus && FINAL_JOB_STATUSES.includes(activeJobStatus)) {
      void fetchJobs({ silent: true });

      return () => {
        currentController?.abort();
      };
    }

    const intervalId = window.setInterval(() => {
      loadJob(true);
      void fetchJobs({ silent: true });
    }, 1500);

    return () => {
      currentController?.abort();
      window.clearInterval(intervalId);
    };
  }, [activeJobId, activeJobStatus, fetchJob, fetchJobs]);

  return (
    <main className="app">
      <header className="app__header">
        <h1>URL Checker</h1>
        <p>Asynchronous URL status checker with background jobs</p>
      </header>

      <div className="app__grid">
        <div className="app__sidebar">
          <JobForm />
          <JobsList />
        </div>

        <div className="app__content">
          <JobDetails />
        </div>
      </div>
    </main>
  );
}

export default App;
