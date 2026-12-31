
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import {
    createJobAlert,
    getJobAlerts,
    deleteJobAlert
} from '../services/jobService';

function JobAlerts() {

    const user = JSON.parse(localStorage.getItem('user') || 'null');
    const userId = user?.userId;

    const [keyword, setKeyword] = useState('');
    const [location, setLocation] = useState('');

    const [alerts, setAlerts] = useState([]);
    const [loading, setLoading] = useState(Boolean(userId));
    const [message, setMessage] = useState('');
    const [error, setError] = useState(
        userId ? '' : 'Please login to view your job alerts.'
    );

    // Get all job alerts
    const fetchAlerts = async () => {

        if (!userId) {
            setError('Please login to view your job alerts.');
            setLoading(false);
            return;
        }

        try {
            const data = await getJobAlerts(userId);
            setAlerts(data);
        } catch (err) {
            console.error(err);
            setError('Unable to load job alerts.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (!userId) {
            return;
        }

        let cancelled = false;

        const loadInitialAlerts = async () => {
            try {
                const data = await getJobAlerts(userId);
                if (!cancelled) {
                    setAlerts(data);
                }
            } catch (err) {
                console.error(err);
                if (!cancelled) {
                    setError('Unable to load job alerts.');
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        };

        loadInitialAlerts();

        return () => {
            cancelled = true;
        };
    }, [userId]);

    // Create job alert
    const handleCreateAlert = async (e) => {

        e.preventDefault();

        setMessage('');
        setError('');

        if (!keyword.trim() || !location.trim()) {
            setError('Please enter both keyword and location.');
            return;
        }

        try {
            await createJobAlert(user.userId, {
                keyword: keyword.trim(),
                location: location.trim()
            });

            setKeyword('');
            setLocation('');
            setMessage('Job alert created successfully!');

            await fetchAlerts();

        } catch (err) {
            console.error(err);
            setError(
                err.response?.data?.message ||
                'Failed to create job alert.'
            );
        }
    };

    // Delete job alert
    const handleDeleteAlert = async (alertId) => {

        const confirmDelete = window.confirm(
            'Are you sure you want to delete this job alert?'
        );

        if (!confirmDelete) {
            return;
        }

        try {
            await deleteJobAlert(alertId);

            setAlerts(previousAlerts =>
                previousAlerts.filter(
                    alert => alert.alertId !== alertId
                )
            );

            setMessage('Job alert deleted successfully!');
            setError('');

        } catch (err) {
            console.error(err);
            setError('Failed to delete job alert.');
        }
    };

    return (
        <div style={{
            maxWidth: '900px',
            margin: '40px auto',
            padding: '20px'
        }}>

            <Link to="/" style={{
                textDecoration: 'none',
                color: '#2563eb'
            }}>
                ← Back to Home
            </Link>

            <h1 style={{ marginTop: '25px' }}>
                My Job Alerts
            </h1>

            <p>
                Create alerts for jobs matching your preferred
                keyword and location.
            </p>

            <form
                onSubmit={handleCreateAlert}
                style={{
                    background: '#f8fafc',
                    padding: '25px',
                    borderRadius: '10px',
                    marginTop: '25px'
                }}
            >

                <h2>Create New Job Alert</h2>

                <label>Job Keyword</label>

                <input
                    type="text"
                    placeholder="Example: Java Developer"
                    value={keyword}
                    onChange={(e) => setKeyword(e.target.value)}
                    style={{
                        display: 'block',
                        width: '100%',
                        padding: '12px',
                        margin: '10px 0 20px',
                        boxSizing: 'border-box'
                    }}
                />

                <label>Preferred Location</label>

                <input
                    type="text"
                    placeholder="Example: Bengaluru"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    style={{
                        display: 'block',
                        width: '100%',
                        padding: '12px',
                        margin: '10px 0 20px',
                        boxSizing: 'border-box'
                    }}
                />

                <button
                    type="submit"
                    style={{
                        background: '#2563eb',
                        color: 'white',
                        padding: '12px 22px',
                        border: 'none',
                        borderRadius: '6px',
                        cursor: 'pointer'
                    }}
                >
                    Create Job Alert
                </button>

            </form>

            {message && (
                <p style={{ color: 'green', marginTop: '15px' }}>
                    {message}
                </p>
            )}

            {error && (
                <p style={{ color: 'red', marginTop: '15px' }}>
                    {error}
                </p>
            )}

            <h2 style={{ marginTop: '35px' }}>
                Your Saved Alerts
            </h2>

            {loading ? (
                <p>Loading job alerts...</p>
            ) : alerts.length === 0 ? (
                <p>No job alerts found. Create your first alert!</p>
            ) : (

                alerts.map((alert) => (

                    <div
                        key={alert.alertId}
                        style={{
                            border: '1px solid #ddd',
                            padding: '20px',
                            borderRadius: '8px',
                            marginTop: '15px'
                        }}
                    >

                        <h3>{alert.keyword}</h3>

                        <p>
                            <strong>Location:</strong> {alert.location}
                        </p>

                        <p>
                            <strong>Created:</strong>{' '}
                            {new Date(alert.createdAt).toLocaleString()}
                        </p>

                        <button
                            onClick={() =>
                                handleDeleteAlert(alert.alertId)
                            }
                            style={{
                                background: '#dc2626',
                                color: 'white',
                                padding: '10px 16px',
                                border: 'none',
                                borderRadius: '5px',
                                cursor: 'pointer'
                            }}
                        >
                            Delete Alert
                        </button>

                    </div>

                ))
            )}

        </div>
    );
}

export default JobAlerts;
