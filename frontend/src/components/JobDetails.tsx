import { useJobsStore } from '../store/jobsStore';

const FINAL_STATUSES = ['completed', 'cancelled', 'failed'];

export function JobDetails() {
    const activeJob = useJobsStore((state) => state.activeJob);
    const activeJobId = useJobsStore((state) => state.activeJobId);
    const isJobLoading = useJobsStore((state) => state.isJobLoading);
    const cancelJob = useJobsStore((state) => state.cancelJob);

    if (!activeJobId) {
        return <p>Select a job to see details</p>;
    }

    if (isJobLoading && !activeJob) {
        return <p>Loading job details...</p>;
    }

    if (!activeJob) {
        return null;
    }

    const processed = activeJob.urls.filter(
        (item) =>
            item.status === 'success' ||
            item.status === 'error' ||
            item.status === 'cancelled',
    ).length;

    const isFinal = FINAL_STATUSES.includes(activeJob.status);

    return (
        <section className="section">
            <h2>Job details</h2>

            <p>
                <strong>ID:</strong> {activeJob.id}
            </p>

            <p>
                <strong>Status:</strong> {activeJob.status}
            </p>

            <p>
                <strong>Progress:</strong> {processed} / {activeJob.urls.length}
            </p>

            {!isFinal && (
                <button
                    className="secondary-button"
                    type="button"
                    onClick={() => cancelJob(activeJob.id)}
                >
                    Cancel job
                </button>
            )}

            <ul className="url-list">
                {activeJob.urls.map((item) => (
                    <li className="card" key={item.url}>
                        <p>
                            <strong>{item.url}</strong>
                        </p>

                        <p>Status: {item.status}</p>

                        {item.httpStatus && <p>HTTP status: {item.httpStatus}</p>}

                        {item.error && <p className="error">Error: {item.error}</p>}

                        {item.durationMs !== undefined && (
                            <p>Duration: {item.durationMs} ms</p>
                        )}
                    </li>
                ))}
            </ul>
        </section>
    );
}