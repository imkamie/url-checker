import { useJobsStore } from '../store/jobsStore';

export function JobsList() {
    const jobs = useJobsStore((state) => state.jobs);
    const activeJobId = useJobsStore((state) => state.activeJobId);
    const setActiveJobId = useJobsStore((state) => state.setActiveJobId);
    const isJobsLoading = useJobsStore((state) => state.isJobsLoading);

    if (isJobsLoading) {
        return <p>Loading jobs...</p>;
    }

    if (jobs.length === 0) {
        return <p>No jobs yet</p>;
    }

    return (
        <section className="section">
            <h2>Jobs</h2>

            <ul className="job-list">
                {jobs.map((job) => (
                    <li key={job.id}>
                        <button
                            className={
                                job.id === activeJobId
                                    ? 'job-button job-button--active'
                                    : 'job-button'
                            }
                            type="button"
                            onClick={() => setActiveJobId(job.id)}
                            disabled={job.id === activeJobId}
                        >
                            <strong>{job.id.slice(0, 8)}</strong>
                            <br />
                            {job.status} · {job.success}/{job.total} success · {job.error}{' '}
                            errors
                        </button>
                    </li>
                ))}
            </ul>
        </section>
    );
}