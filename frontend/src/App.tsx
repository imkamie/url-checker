import { useEffect } from 'react';
import { JobForm } from './components/JobForm';
import { JobsList } from './components/JobsList';
import { useJobsStore } from './store/jobsStore';

function App() {
  const fetchJobs = useJobsStore((state) => state.fetchJobs);

  useEffect(() => {
    void fetchJobs();
  }, [fetchJobs]);

  return (
    <main>
      <h1>URL Checker</h1>

      <JobForm />

      <JobsList />
    </main>
  );
}

export default App;