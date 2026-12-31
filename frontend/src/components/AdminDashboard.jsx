
import { useEffect, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

function AdminDashboard() {

    const [stats, setStats] = useState({
        totalUsers: 0,
        totalJobs: 0,
        totalApplications: 0
    });

    const [users, setUsers] = useState([]);
    const [jobs, setJobs] = useState([]);
    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [updatingId, setUpdatingId] = useState(null);

    const [editingJobId, setEditingJobId] = useState(null);
    const [savingJob, setSavingJob] = useState(false);
    const [deletingJobId, setDeletingJobId] = useState(null);
    const [jobMessage, setJobMessage] = useState('');
    const [jobError, setJobError] = useState('');

    const [editJob, setEditJob] = useState({
        jobTitle: '',
        companyName: '',
        location: '',
        jobType: '',
        description: '',
        salary: '',
        requiredSkills: ''
    });

    const user = JSON.parse(
        localStorage.getItem('user') || 'null'
    );
    const userId = user?.userId;
    const userRole = user?.userRole;

    const token = localStorage.getItem('token');

    const config = {
        headers: {
            Authorization: `Bearer ${token}`
        }
    };

    // Load dashboard data
    useEffect(() => {

        const fetchDashboard = async () => {

            if (!userId || userRole !== 'ADMIN') {
                setError('Access denied! Admin only.');
                setLoading(false);
                return;
            }

            if (!token) {
                setError('Login session expired. Please login again.');
                setLoading(false);
                return;
            }

            try {

                const requestConfig = {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                };

                const [s, u, j, a] = await Promise.all([

                    axios.get(
                        `https://jobconnect-fvcb.onrender.com/api/admin/dashboard/${userId}`,
                        requestConfig
                    ),

                    axios.get(
                        `https://jobconnect-fvcb.onrender.com/api/admin/users/${userId}`,
                        requestConfig
                    ),

                    axios.get(
                        `https://jobconnect-fvcb.onrender.com/api/admin/jobs/${userId}`,
                        requestConfig
                    ),

                    axios.get(
                        `https://jobconnect-fvcb.onrender.com/api/admin/applications/${userId}`,
                        requestConfig
                    )

                ]);

                setStats(s.data);
                setUsers(u.data);
                setJobs(j.data);
                setApplications(a.data);

            } catch (err) {

                console.error('Admin dashboard error:', err);

                setError(
                    err.response?.data?.message ||
                    'Unable to load Admin Dashboard.'
                );

            } finally {

                setLoading(false);

            }
        };

        fetchDashboard();

    }, [userId, userRole, token]);

    // Update application status
    const handleStatusChange = async (
        applicationId,
        newStatus
    ) => {

        try {

            setUpdatingId(applicationId);

            const response = await axios.put(
                `https://jobconnect-fvcb.onrender.com/api/applications/${applicationId}/status`,
                {
                    applicationStatus: newStatus
                },
                config
            );

            setApplications(previous =>
                previous.map(application =>
                    application.applicationId === applicationId
                        ? response.data
                        : application
                )
            );

            alert('Application status updated successfully!');

        } catch (err) {

            console.error('Status update error:', err);

            alert(
                err.response?.data?.message ||
                'Unable to update application status.'
            );

        } finally {

            setUpdatingId(null);

        }
    };

    // Open job edit form
    const handleEditJob = (job) => {

        setEditingJobId(job.jobId);

        setEditJob({
            jobTitle: job.jobTitle || '',
            companyName: job.companyName || '',
            location: job.location || '',
            jobType: job.jobType || '',
            description: job.description || '',
            salary: job.salary || '',
            requiredSkills: job.requiredSkills || ''
        });

        setJobMessage('');
        setJobError('');

    };

    // Handle edit form fields
    const handleJobInputChange = (event) => {

        const { name, value } = event.target;

        setEditJob(previous => ({
            ...previous,
            [name]: value
        }));

    };

    // Save edited job
    const handleSaveJob = async (event) => {

        event.preventDefault();

        if (!editingJobId) return;

        setSavingJob(true);
        setJobMessage('');
        setJobError('');

        try {

            const response = await axios.put(
                `https://jobconnect-fvcb.onrender.com/api/jobs/${editingJobId}`,
                {
                    ...editJob,
                    postedBy: jobs.find(
                        job => job.jobId === editingJobId
                    )?.postedBy ?? null
                },
                config
            );

            setJobs(previous =>
                previous.map(job =>
                    job.jobId === editingJobId
                        ? response.data
                        : job
                )
            );

            setEditingJobId(null);
            setJobMessage('Job updated successfully!');

        } catch (err) {

            console.error('Job update error:', err);

            setJobError(
                err.response?.data?.message ||
                'Unable to update job.'
            );

        } finally {

            setSavingJob(false);

        }

    };

    // Cancel editing
    const handleCancelEdit = () => {

        setEditingJobId(null);
        setJobError('');
        setJobMessage('');

    };

    // Delete job
    const handleDeleteJob = async (job) => {

        const confirmed = window.confirm(
            `Are you sure you want to permanently delete "${job.jobTitle}"?`
        );

        if (!confirmed) return;

        setDeletingJobId(job.jobId);
        setJobMessage('');
        setJobError('');

        try {

            await axios.delete(
                `https://jobconnect-fvcb.onrender.com/api/jobs/${job.jobId}`,
                config
            );

            setJobs(previous =>
                previous.filter(item =>
                    item.jobId !== job.jobId
                )
            );

            setStats(previous => ({
                ...previous,
                totalJobs: Math.max(0, previous.totalJobs - 1)
            }));

            setJobMessage('Job deleted successfully!');

        } catch (err) {

            console.error('Job delete error:', err);

            setJobError(
                err.response?.data?.message ||
                (err.response?.status === 409
                    ? 'Cannot delete this job because applications are linked to it.'
                    : 'Unable to delete job.')
            );

        } finally {

            setDeletingJobId(null);

        }

    };

    // Access check
    if (!user || user.userRole !== 'ADMIN') {

        return (
            <div className="app">
                <h2>Access Denied</h2>
                <p>Only administrators can access this page.</p>
                <Link to="/">Back to Home</Link>
            </div>
        );

    }

    if (loading) {

        return (
            <div className="app">
                <h2>Loading Admin Dashboard...</h2>
            </div>
        );

    }

    if (error) {

        return (
            <div className="app">
                <h2>Admin Dashboard</h2>
                <p>{error}</p>
                <Link to="/">Back to Home</Link>
            </div>
        );

    }

    return (

        <div className="app">

            <nav className="navbar">

                <h2 className="logo">
                    JobConnect Admin
                </h2>

                <div className="nav-links">
                    <Link to="/">Home</Link>
                    <Link to="/profile">My Profile</Link>
                </div>

            </nav>

            <section className="jobs">

                <h2>Admin Dashboard</h2>

                <p>Welcome, {user.fullName}!</p>

                {/* Dashboard statistics */}
                <div className="category-container">

                    <div className="category-card">
                        <h3>Total Users</h3>
                        <h1>{stats.totalUsers}</h1>
                    </div>

                    <div className="category-card">
                        <h3>Total Jobs</h3>
                        <h1>{stats.totalJobs}</h1>
                    </div>

                    <div className="category-card">
                        <h3>Total Applications</h3>
                        <h1>{stats.totalApplications}</h1>
                    </div>

                </div>

                {/* Registered users */}
                <h2>Registered Users</h2>

                <div className="category-container">

                    {users.map(item => (

                        <div
                            className="category-card"
                            key={item.userId}
                        >

                            <h3>{item.fullName}</h3>

                            <p><strong>User ID:</strong> {item.userId}</p>
                            <p><strong>Email:</strong> {item.email}</p>
                            <p><strong>Role:</strong> {item.userRole}</p>

                        </div>

                    ))}

                </div>

                {/* Posted jobs */}
                <h2>All Posted Jobs</h2>

                {jobMessage && (
                    <p style={{ color: 'green' }}>{jobMessage}</p>
                )}

                {jobError && (
                    <p style={{ color: 'red' }}>{jobError}</p>
                )}

                <div className="category-container">

                    {jobs.map(job => (

                        <div
                            className="category-card"
                            key={job.jobId}
                        >

                            <h3>{job.jobTitle}</h3>

                            <p><strong>Job ID:</strong> {job.jobId}</p>
                            <p><strong>Company:</strong> {job.companyName}</p>
                            <p><strong>Location:</strong> {job.location}</p>
                            <p><strong>Job Type:</strong> {job.jobType}</p>
                            <p><strong>Salary:</strong> {job.salary}</p>

                            {editingJobId === job.jobId ? (

                                <form onSubmit={handleSaveJob}>

                                    <h3>Edit Job Details</h3>

                                    <label>Job Title</label>
                                    <input
                                        type="text"
                                        name="jobTitle"
                                        value={editJob.jobTitle}
                                        onChange={handleJobInputChange}
                                        required
                                    />

                                    <label>Company Name</label>
                                    <input
                                        type="text"
                                        name="companyName"
                                        value={editJob.companyName}
                                        onChange={handleJobInputChange}
                                        required
                                    />

                                    <label>Location</label>
                                    <input
                                        type="text"
                                        name="location"
                                        value={editJob.location}
                                        onChange={handleJobInputChange}
                                        required
                                    />

                                    <label>Job Type</label>
                                    <select
                                        name="jobType"
                                        value={editJob.jobType}
                                        onChange={handleJobInputChange}
                                        required
                                    >
                                        <option value="">Select Job Type</option>
                                        <option value="Full-time">Full-time</option>
                                        <option value="Part-time">Part-time</option>
                                        <option value="Internship">Internship</option>
                                        <option value="Contract">Contract</option>
                                    </select>

                                    <label>Salary</label>
                                    <input
                                        type="text"
                                        name="salary"
                                        value={editJob.salary}
                                        onChange={handleJobInputChange}
                                        required
                                    />

                                    <label>Description</label>
                                    <textarea
                                        name="description"
                                        value={editJob.description}
                                        onChange={handleJobInputChange}
                                        rows="4"
                                    />

                                    <label>Required Skills</label>
                                    <textarea
                                        name="requiredSkills"
                                        value={editJob.requiredSkills}
                                        onChange={handleJobInputChange}
                                        rows="3"
                                    />

                                    <button
                                        type="submit"
                                        disabled={savingJob}
                                    >
                                        {savingJob ? 'Saving...' : 'Save Changes'}
                                    </button>

                                    <button
                                        type="button"
                                        onClick={handleCancelEdit}
                                        disabled={savingJob}
                                    >
                                        Cancel
                                    </button>

                                </form>

                            ) : (

                                <>

                                    <button
                                        type="button"
                                        onClick={() => handleEditJob(job)}
                                    >
                                        Edit Job
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => handleDeleteJob(job)}
                                        disabled={deletingJobId === job.jobId}
                                        style={{
                                            backgroundColor: 'red',
                                            color: 'white',
                                            marginLeft: '8px'
                                        }}
                                    >
                                        {deletingJobId === job.jobId
                                            ? 'Deleting...'
                                            : 'Delete Job'}
                                    </button>

                                </>

                            )}

                        </div>

                    ))}

                </div>

                {/* Applications */}
                <h2>All Job Applications</h2>

                <div className="category-container">

                    {applications.map(application => (

                        <div
                            className="category-card"
                            key={application.applicationId}
                        >

                            <h3>
                                Application #{application.applicationId}
                            </h3>

                            <p>
                                <strong>User ID:</strong> {application.userId}
                            </p>

                            <p>
                                <strong>Job ID:</strong> {application.jobId}
                            </p>

                            <p>
                                <strong>Applied On:</strong>{' '}
                                {application.applicationDate
                                    ? new Date(application.applicationDate).toLocaleString()
                                    : 'Not available'}
                            </p>

                            <p>
                                <strong>Current Status:</strong>{' '}
                                {application.applicationStatus}
                            </p>

                            <label>
                                <strong>Update Application Status:</strong>
                            </label>

                            <select
                                value={application.applicationStatus || 'PENDING'}
                                disabled={updatingId === application.applicationId}
                                onChange={event =>
                                    handleStatusChange(
                                        application.applicationId,
                                        event.target.value
                                    )
                                }
                                style={{
                                    display: 'block',
                                    width: '100%',
                                    padding: '10px',
                                    marginTop: '10px',
                                    marginBottom: '10px',
                                    borderRadius: '5px'
                                }}
                            >

                                <option value="PENDING">Pending</option>
                                <option value="ACCEPTED">Accepted</option>
                                <option value="REJECTED">Rejected</option>

                            </select>

                            {updatingId === application.applicationId && (
                                <p>Updating status...</p>
                            )}

                            <p>
                                <strong>Resume:</strong>{' '}
                                {application.resumePath
                                    ? 'Uploaded'
                                    : 'Not uploaded'}
                            </p>

                        </div>

                    ))}

                </div>

                <Link to="/">Back to Home</Link>

            </section>

        </div>

    );

}

export default AdminDashboard;
