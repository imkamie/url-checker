import { useEffect } from 'react';
import { JobDetails } from './components/JobDetails';
import { JobForm } from './components/JobForm';
import { JobsList } from './components/JobsList';
import { useJobsStore } from './store/jobsStore';

const FINAL_STATUSES = ['completed', 'cancelled', 'failed'];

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

    const controller = new AbortController();

    void fetchJob(activeJobId, controller.signal);

    if (activeJobStatus && FINAL_STATUSES.includes(activeJobStatus)) {
      void fetchJobs();

      return () => {
        controller.abort();
      };
    }

    const intervalId = window.setInterval(() => {
      void fetchJob(activeJobId, controller.signal);
      void fetchJobs();
    }, 1500);

    return () => {
      controller.abort();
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