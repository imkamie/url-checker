import { useState } from 'react';
import { useJobsStore } from '../store/jobsStore';

export function JobForm() {
    const [value, setValue] = useState('');

    const createJob = useJobsStore((state) => state.createJob);
    const error = useJobsStore((state) => state.error);

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        const urls = value
            .split('\n')
            .map((url) => url.trim())
            .filter(Boolean);

        if (urls.length === 0) {
            return;
        }

        await createJob(urls);

        setValue('');
    };

    return (
        <section className="section">
            <h2>Create job</h2>

            <form onSubmit={handleSubmit}>
                <textarea
                    className="textarea"
                    value={value}
                    onChange={(event) => setValue(event.target.value)}
                    placeholder="https://example.com&#10;https://github.com"
                    rows={6}
                />

                <button className="primary-button" type="submit">
                    Start checking
                </button>
            </form>

            {error && <p className="error">{error}</p>}
        </section>
    );
}