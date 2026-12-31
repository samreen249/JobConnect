
import { useEffect, useState } from 'react';

import {
    BrowserRouter,
    Routes,
    Route,
    Link
} from 'react-router-dom';

import ProtectedRoute from './components/ProtectedRoute';
import MyApplications from './components/MyApplications';
import JobDetails from './components/JobDetails';
import Login from './components/Login';
import Register from './components/Register';
import Profile from './components/Profile';
import JobAlerts from './components/JobAlerts';
import AdminDashboard from './components/AdminDashboard';
import AdminUsers from './components/AdminUsers';
import JobSeekerDashboard from './components/JobSeekerDashboard';
import NotificationPage from './components/NotificationPage';

// FORGOT PASSWORD COMPONENTS
import ForgotPassword from './components/ForgotPassword';
import VerifyOtp from './components/VerifyOtp';
import ResetPassword from './components/ResetPassword';

import {
    getAllJobs,
    addJob,
    updateJob,
    deleteJob,
    saveJob,
    getSavedJobs,
    removeSavedJob,
    getUnreadNotificationCount
} from './services/jobService';

import './App.css';


function SavedJobsPage() {

    const user = JSON.parse(
        localStorage.getItem('user') || 'null'
    );
    const userId = user?.userId;

    const [savedJobs, setSavedJobs] = useState([]);
    const [loading, setLoading] = useState(Boolean(userId));

    useEffect(() => {

        if (!userId) {
            return;
        }

        const fetchSavedJobs = async () => {

            try {
                const data = await getSavedJobs(userId);
                setSavedJobs(data);
            } catch (error) {
                console.error('Error fetching saved jobs:', error);
                alert('Unable to load saved jobs.');
            } finally {
                setLoading(false);
            }
        };

        fetchSavedJobs();

    }, [userId]);

    const handleRemove = async (jobId) => {

        try {

            await removeSavedJob(user.userId, jobId);

            setSavedJobs(previousJobs =>
                previousJobs.filter(
                    item => item.job.jobId !== jobId
                )
            );

            alert('Saved job removed successfully!');

        } catch (error) {

            console.error('Error removing saved job:', error);
            alert('Unable to remove saved job.');

        }
    };

    return (

        <div className="app">

            <nav className="navbar">
                <h2 className="logo">JobConnect</h2>

                <div className="nav-links">
                    <Link to="/">Home</Link>
                    <Link to="/my-applications">My Applications</Link>
                    <Link to="/profile">My Profile</Link>
                </div>
            </nav>

            <section className="jobs">

                <h2>My Saved Jobs</h2>

                {loading ? (
                    <p>Loading saved jobs...</p>
                ) : savedJobs.length === 0 ? (
                    <p>You have not saved any jobs yet.</p>
                ) : (

                    <div className="category-container">

                        {savedJobs.map(item => (

                            <div
                                className="category-card"
                                key={item.savedJobId}
                            >

                                <h3>{item.job.jobTitle}</h3>

                                <p>
                                    <strong>Company:</strong>
                                    {' '}{item.job.companyName}
                                </p>

                                <p>
                                    <strong>Location:</strong>
                                    {' '}{item.job.location}
                                </p>

                                <p>
                                    <strong>Job Type:</strong>
                                    {' '}{item.job.jobType}
                                </p>

                                <p>
                                    <strong>Salary:</strong>
                                    {' '}{item.job.salary}
                                </p>

                                <p>
                                    <strong>Skills:</strong>
                                    {' '}{item.job.requiredSkills}
                                </p>

                                <p>
                                    <strong>Saved At:</strong>
                                    {' '}
                                    {item.savedAt
                                        ? new Date(item.savedAt).toLocaleString()
                                        : 'Not available'}
                                </p>

                                <Link
                                    to={`/jobs/${item.job.jobId}`}
                                    className="view-details-btn"
                                >
                                    View Details
                                </Link>

                                <button
                                    type="button"
                                    onClick={() => handleRemove(item.job.jobId)}
                                >
                                    Remove Saved Job
                                </button>

                            </div>

                        ))}

                    </div>

                )}

                <Link to="/">Back to Home</Link>

            </section>

        </div>

    );
}


function App() {

    const categories = [
        'Java Developer',
        'Python Developer',
        'Frontend Developer',
        'Backend Developer',
        'Full Stack Developer',
        'Software Engineer'
    ];

    const [loggedInUser, setLoggedInUser] = useState(() => {
        return JSON.parse(localStorage.getItem('user') || 'null');
    });

    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    const [savedJobIds, setSavedJobIds] = useState([]);

    // NOTIFICATION COUNT
    const [unreadNotificationCount, setUnreadNotificationCount] = useState(0);

    const [jobForm, setJobForm] = useState({
        jobTitle: '',
        companyName: '',
        location: '',
        jobType: '',
        description: '',
        salary: '',
        requiredSkills: '',
        postedBy: 1
    });

    const [editingJobId, setEditingJobId] = useState(null);

    const filteredJobs = jobs.filter((job) =>
        (job.jobTitle || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (job.requiredSkills || '').toLowerCase().includes(searchTerm.toLowerCase())
    );

    // UPDATE USER AFTER LOGIN OR LOGOUT
    useEffect(() => {

        const updateUser = () => {
            setLoggedInUser(
                JSON.parse(localStorage.getItem('user') || 'null')
            );
        };

        window.addEventListener('authChanged', updateUser);

        return () => {
            window.removeEventListener('authChanged', updateUser);
        };

    }, []);

    // FETCH UNREAD NOTIFICATION COUNT
    useEffect(() => {

        const fetchUnreadCount = async () => {

            if (!loggedInUser) {
                setUnreadNotificationCount(0);
                return;
            }

            try {

                const data = await getUnreadNotificationCount();

                setUnreadNotificationCount(
                    Number(data.unreadCount) || 0
                );

            } catch (error) {

                console.error(
                    'Error fetching notification count:',
                    error
                );

            }
        };

        fetchUnreadCount();

        window.addEventListener(
            'notificationsUpdated',
            fetchUnreadCount
        );

        return () => {
            window.removeEventListener(
                'notificationsUpdated',
                fetchUnreadCount
            );
        };

    }, [loggedInUser]);

    // FETCH SAVED JOB IDS
    useEffect(() => {

        const fetchSavedJobIds = async () => {

            if (!loggedInUser?.userId) {
                setSavedJobIds([]);
                return;
            }

            try {

                const data = await getSavedJobs(loggedInUser.userId);

                setSavedJobIds(
                    data.map(item => item.job.jobId)
                );

            } catch (error) {

                console.error('Error fetching saved job IDs:', error);

            }
        };

        fetchSavedJobIds();

    }, [loggedInUser]);

    // LOGOUT
    const handleLogout = () => {

        localStorage.removeItem('user');
        localStorage.removeItem('token');

        setLoggedInUser(null);
        setSavedJobIds([]);
        setUnreadNotificationCount(0);

        window.dispatchEvent(new Event('authChanged'));

        alert('You have logged out successfully!');

    };

    // FETCH JOBS
    useEffect(() => {

        const fetchJobs = async () => {

            try {

                const data = await getAllJobs();
                setJobs(data);

            } catch (error) {

                console.error('Error fetching jobs:', error);

            } finally {

                setLoading(false);

            }
        };

        fetchJobs();

    }, []);

    // SAVE JOB
    const handleSaveJob = async (jobId) => {

        if (!loggedInUser) {
            alert('Please login to save a job.');
            return;
        }

        if (savedJobIds.includes(jobId)) {
            alert('You have already saved this job!');
            return;
        }

        try {

            await saveJob(loggedInUser.userId, jobId);

            setSavedJobIds(previousIds => [
                ...previousIds,
                jobId
            ]);

            alert('Job saved successfully!');

        } catch (error) {

            console.error('Error saving job:', error);

            alert(
                error.response?.data?.message ||
                'Unable to save job. Please try again.'
            );

        }
    };

    // SEARCH JOBS
    const handleSearch = () => {

        document.getElementById('jobs')?.scrollIntoView({
            behavior: 'smooth'
        });

    };

    // ADD OR UPDATE JOB
    const handleJobSubmit = async (e) => {

        e.preventDefault();

        try {

            if (editingJobId !== null) {

                const updatedJob = await updateJob(editingJobId, jobForm);

                setJobs(previousJobs =>
                    previousJobs.map(job =>
                        job.jobId === editingJobId ? updatedJob : job
                    )
                );

                alert('Job updated successfully!');

            } else {

                const newJob = await addJob(jobForm);

                setJobs(previousJobs => [...previousJobs, newJob]);

                alert('Job posted successfully!');

            }

            resetForm();

        } catch (error) {

            console.error('Job submission failed:', error);
            alert('Failed to save job. Please try again.');

        }

    };

    // RESET JOB FORM
    const resetForm = () => {

        setJobForm({
            jobTitle: '',
            companyName: '',
            location: '',
            jobType: '',
            description: '',
            salary: '',
            requiredSkills: '',
            postedBy: 1
        });

        setEditingJobId(null);

    };

    // EDIT JOB
    const handleEdit = (job) => {

        setEditingJobId(job.jobId);

        setJobForm({
            jobTitle: job.jobTitle || '',
            companyName: job.companyName || '',
            location: job.location || '',
            jobType: job.jobType || '',
            description: job.description || '',
            salary: job.salary || '',
            requiredSkills: job.requiredSkills || '',
            postedBy: job.postedBy ?? 1
        });

        document.querySelector('.post-job')?.scrollIntoView({
            behavior: 'smooth'
        });

    };

    // DELETE JOB
    const handleDelete = async (jobId) => {

        const confirmDelete = window.confirm(
            'Are you sure you want to delete this job?'
        );

        if (!confirmDelete) {
            return;
        }

        try {

            await deleteJob(jobId);

            setJobs(previousJobs =>
                previousJobs.filter(job => job.jobId !== jobId)
            );

            alert('Job deleted successfully!');

            if (editingJobId === jobId) {
                resetForm();
            }

        } catch (error) {

            console.error('Job deletion failed:', error);
            alert('Failed to delete job. Please try again.');

        }

    };

    return (

        <BrowserRouter>

            <Routes>

                {/* HOME PAGE */}
                <Route
                    path="/"
                    element={

                        <div className="app">

                            <nav className="navbar">

                                <h2 className="logo">JobConnect</h2>

                                <div className="nav-links">

                                    <a href="#home">Home</a>
                                    <a href="#categories">Categories</a>
                                    <a href="#jobs">Jobs</a>
                                    <a href="#about">About</a>

                                    {loggedInUser?.userRole === 'JOB_SEEKER' && (
                                        <Link to="/job-seeker-dashboard">
                                            Dashboard
                                        </Link>
                                    )}

                                    <Link to="/my-applications">
                                        My Applications
                                    </Link>

                                    {loggedInUser && (
                                        <>
                                            <Link to="/profile">
                                                My Profile
                                            </Link>

                                            <Link to="/saved-jobs">
                                                My Saved Jobs
                                            </Link>

                                            <Link to="/job-alerts">
                                                My Job Alerts
                                            </Link>

                                            <Link to="/notifications">
                                                Notifications

                                                {unreadNotificationCount > 0 && (
                                                    <span
                                                        style={{
                                                            backgroundColor: 'red',
                                                            color: 'white',
                                                            borderRadius: '50%',
                                                            padding: '2px 7px',
                                                            marginLeft: '5px',
                                                            fontSize: '12px',
                                                            fontWeight: 'bold'
                                                        }}
                                                    >
                                                        {unreadNotificationCount}
                                                    </span>
                                                )}
                                            </Link>
                                        </>
                                    )}

                                    {loggedInUser?.userRole === 'ADMIN' && (
                                        <>
                                            <Link to="/admin">
                                                Admin Dashboard
                                            </Link>

                                            <Link to="/admin-users">
                                                Manage Users
                                            </Link>
                                        </>
                                    )}

                                </div>

                                <div className="auth-buttons">

                                    {loggedInUser ? (

                                        <>
                                            <span className="welcome-user">
                                                Welcome, {loggedInUser.fullName}
                                            </span>

                                            <button
                                                type="button"
                                                className="logout-btn"
                                                onClick={handleLogout}
                                            >
                                                Logout
                                            </button>
                                        </>

                                    ) : (

                                        <>
                                            <Link
                                                to="/login"
                                                className="login-btn"
                                            >
                                                Login
                                            </Link>

                                            <Link
                                                to="/register"
                                                className="register-btn"
                                            >
                                                Register
                                            </Link>
                                        </>

                                    )}

                                </div>

                            </nav>

                            {/* HERO SECTION */}
                            <section className="hero" id="home">

                                <h1>Find Your Dream Job Today!</h1>

                                <p>
                                    Discover opportunities, build your career
                                    and connect with great companies.
                                </p>

                                <div className="search-box">

                                    <input
                                        type="text"
                                        placeholder="Enter job title or skill..."
                                        value={searchTerm}
                                        onChange={(e) =>
                                            setSearchTerm(e.target.value)
                                        }
                                    />

                                    <button onClick={handleSearch}>
                                        Search Jobs
                                    </button>

                                </div>

                                <p className="small-text">
                                    Start your career journey with JobConnect.
                                </p>

                            </section>

                            {/* JOB CATEGORIES */}
                            <section className="categories" id="categories">

                                <h2>Explore Popular Job Categories</h2>

                                <p>Choose your preferred career path.</p>

                                <div className="category-container">

                                    {categories.map((category, index) => (

                                        <div
                                            className="category-card"
                                            key={index}
                                        >

                                            <h3>{category}</h3>
                                            <p>Explore opportunities</p>

                                        </div>

                                    ))}

                                </div>

                            </section>

                            {/* POST OR EDIT JOB FORM */}
                            <section className="post-job">

                                <h2>
                                    {editingJobId !== null
                                        ? 'Edit Job'
                                        : 'Post a New Job'}
                                </h2>

                                <p>
                                    Recruiters can share and manage job opportunities here.
                                </p>

                                <form onSubmit={handleJobSubmit}>

                                    <input
                                        type="text"
                                        placeholder="Job Title"
                                        value={jobForm.jobTitle}
                                        onChange={(e) =>
                                            setJobForm({
                                                ...jobForm,
                                                jobTitle: e.target.value
                                            })
                                        }
                                        required
                                    />

                                    <input
                                        type="text"
                                        placeholder="Company Name"
                                        value={jobForm.companyName}
                                        onChange={(e) =>
                                            setJobForm({
                                                ...jobForm,
                                                companyName: e.target.value
                                            })
                                        }
                                        required
                                    />

                                    <input
                                        type="text"
                                        placeholder="Location"
                                        value={jobForm.location}
                                        onChange={(e) =>
                                            setJobForm({
                                                ...jobForm,
                                                location: e.target.value
                                            })
                                        }
                                    />

                                    <input
                                        type="text"
                                        placeholder="Job Type"
                                        value={jobForm.jobType}
                                        onChange={(e) =>
                                            setJobForm({
                                                ...jobForm,
                                                jobType: e.target.value
                                            })
                                        }
                                    />

                                    <input
                                        type="text"
                                        placeholder="Salary"
                                        value={jobForm.salary}
                                        onChange={(e) =>
                                            setJobForm({
                                                ...jobForm,
                                                salary: e.target.value
                                            })
                                        }
                                    />

                                    <input
                                        type="text"
                                        placeholder="Required Skills"
                                        value={jobForm.requiredSkills}
                                        onChange={(e) =>
                                            setJobForm({
                                                ...jobForm,
                                                requiredSkills: e.target.value
                                            })
                                        }
                                    />

                                    <textarea
                                        placeholder="Job Description"
                                        value={jobForm.description}
                                        onChange={(e) =>
                                            setJobForm({
                                                ...jobForm,
                                                description: e.target.value
                                            })
                                        }
                                        required
                                    />

                                    <button type="submit">
                                        {editingJobId !== null
                                            ? 'Update Job'
                                            : 'Post Job'}
                                    </button>

                                    {editingJobId !== null && (
                                        <button
                                            type="button"
                                            onClick={resetForm}
                                        >
                                            Cancel Edit
                                        </button>
                                    )}

                                </form>

                            </section>

                            {/* AVAILABLE JOBS */}
                            <section className="jobs" id="jobs">

                                <h2>Available Jobs</h2>

                                {loading ? (

                                    <p>Loading jobs...</p>

                                ) : filteredJobs.length === 0 ? (

                                    <p>No matching jobs found.</p>

                                ) : (

                                    <div className="category-container">

                                        {filteredJobs.map((job) => (

                                            <div
                                                className="category-card"
                                                key={job.jobId}
                                            >

                                                <h3>{job.jobTitle}</h3>

                                                <p>
                                                    <strong>Company:</strong>
                                                    {' '}{job.companyName}
                                                </p>

                                                <p>
                                                    <strong>Location:</strong>
                                                    {' '}{job.location}
                                                </p>

                                                <p>
                                                    <strong>Job Type:</strong>
                                                    {' '}{job.jobType}
                                                </p>

                                                <p>
                                                    <strong>Salary:</strong>
                                                    {' '}{job.salary}
                                                </p>

                                                <p>
                                                    <strong>Skills:</strong>
                                                    {' '}{job.requiredSkills}
                                                </p>

                                                <p>{job.description}</p>

                                                <Link
                                                    to={`/jobs/${job.jobId}`}
                                                    className="view-details-btn"
                                                >
                                                    View Details
                                                </Link>

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        handleSaveJob(job.jobId)
                                                    }
                                                >
                                                    {savedJobIds.includes(job.jobId)
                                                        ? '✓ Saved'
                                                        : '☆ Save Job'}
                                                </button>

                                                <div className="job-actions">

                                                    <button
                                                        type="button"
                                                        className="edit-btn"
                                                        onClick={() =>
                                                            handleEdit(job)
                                                        }
                                                    >
                                                        Edit
                                                    </button>

                                                    <button
                                                        type="button"
                                                        className="delete-btn"
                                                        onClick={() =>
                                                            handleDelete(job.jobId)
                                                        }
                                                    >
                                                        Delete
                                                    </button>

                                                </div>

                                            </div>

                                        ))}

                                    </div>

                                )}

                            </section>

                            {/* ABOUT SECTION */}
                            <section className="about" id="about">

                                <h2>Why Choose JobConnect?</h2>

                                <p>
                                    JobConnect helps job seekers discover opportunities,
                                    connect with recruiters and track their applications
                                    in one place.
                                </p>

                            </section>

                            <footer>
                                <p>© 2026 JobConnect. All rights reserved.</p>
                            </footer>

                        </div>

                    }
                />

                <Route
                    path="/job-seeker-dashboard"
                    element={
                        <ProtectedRoute>
                            <JobSeekerDashboard />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/admin"
                    element={
                        <ProtectedRoute>
                            <AdminDashboard />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/admin-users"
                    element={
                        <ProtectedRoute>
                            <AdminUsers />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/jobs/:id"
                    element={<JobDetails />}
                />

                <Route
                    path="/my-applications"
                    element={
                        <ProtectedRoute>
                            <MyApplications />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/saved-jobs"
                    element={
                        <ProtectedRoute>
                            <SavedJobsPage />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/profile"
                    element={
                        <ProtectedRoute>
                            <Profile />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/job-alerts"
                    element={
                        <ProtectedRoute>
                            <JobAlerts />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/notifications"
                    element={
                        <ProtectedRoute>
                            <NotificationPage />
                        </ProtectedRoute>
                    }
                />

                {/* LOGIN AND REGISTER */}
                <Route
                    path="/login"
                    element={<Login />}
                />

                <Route
                    path="/register"
                    element={<Register />}
                />

                {/* FORGOT PASSWORD ROUTES */}
                <Route
                    path="/forgot-password"
                    element={<ForgotPassword />}
                />

                <Route
                    path="/verify-otp"
                    element={<VerifyOtp />}
                />

                <Route
                    path="/reset-password"
                    element={<ResetPassword />}
                />

            </Routes>

        </BrowserRouter>

    );

}

export default App;
