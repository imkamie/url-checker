import { useEffect } from 'react';
import { JobForm } from './components/JobForm';
import { useJobsStore } from './store/jobsStore';

function App() {
  const jobs = useJobsStore((state) => state.jobs);
  const fetchJobs = useJobsStore((state) => state.fetchJobs);

  useEffect(() => {
    void fetchJobs();
  }, [fetchJobs]);

  return (
    <main>
      <h1>URL Checker</h1>

      <JobForm />

      <h2>Jobs</h2>
      <pre>{JSON.stringify(jobs, null, 2)}</pre>
    </main>
  );
}

export default App;