import { FINAL_JOB_STATUSES } from '../types/jobs';
import { useJobsStore } from '../store/jobsStore';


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

    const progressPercent =
        activeJob.urls.length === 0
            ? 0
            : Math.round((processed / activeJob.urls.length) * 100);

    const isFinal = FINAL_JOB_STATUSES.includes(activeJob.status);

    return (
        <section className="section">
            <h2>Job details</h2>

            <p>
                <strong>ID:</strong> {activeJob.id}
            </p>

            <p>
                <strong>Status:</strong>{' '}
                <span className={`status status--${activeJob.status}`}>
                    {activeJob.status}
                </span>
            </p>


            <p>
                <strong>Progress:</strong> {processed} / {activeJob.urls.length}
            </p>

            <div className="progress">
                <div
                    className="progress__fill"
                    style={{ width: `${progressPercent}%` }}
                />
            </div>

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
                {activeJob.urls.map((item, index) => (
                    <li className="card" key={`${item.url}-${index}`}>
                        <p>
                            <strong>{item.url}</strong>
                        </p>

                        <p>
                            Status:{' '}
                            <span className={`status status--${item.status}`}>
                                {item.status}
                            </span>
                        </p>

                        {item.httpStatus !== undefined && <p>HTTP status: {item.httpStatus}</p>}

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
