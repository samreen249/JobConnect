
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
    getAllJobs,
    getMyApplications,
    getSavedJobs,
    getJobRecommendations,
    saveJob,
    uploadResume,
    applyForJob
} from "../services/jobService";

import "./JobSeekerDashboard.css";

function JobSeekerDashboard() {

    const [jobs, setJobs] = useState([]);
    const [applications, setApplications] = useState([]);
    const [savedJobs, setSavedJobs] = useState([]);
    const [recommendations, setRecommendations] = useState([]);

    const [loading, setLoading] = useState(true);
    const [recommendationLoading, setRecommendationLoading] = useState(true);
    const [error, setError] = useState("");

    const [applyingJobId, setApplyingJobId] = useState(null);
    const [selectedResume, setSelectedResume] = useState(null);
    const [applicationMessage, setApplicationMessage] = useState("");
    const [applicationError, setApplicationError] = useState("");
    const [submittingApplication, setSubmittingApplication] = useState(false);

    const [savingJobId, setSavingJobId] = useState(null);
    const [saveMessage, setSaveMessage] = useState("");

    const user = JSON.parse(localStorage.getItem("user") || "null");
    const userId = user?.userId;

    useEffect(() => {

        const loadDashboard = async () => {

            if (!userId) {
                setError("Please login to view your dashboard.");
                setLoading(false);
                return;
            }

            try {
                const [jobsData, applicationsData, savedJobsData] =
                    await Promise.all([
                        getAllJobs(),
                        getMyApplications(userId),
                        getSavedJobs(userId)
                    ]);

                setJobs(Array.isArray(jobsData) ? jobsData : []);
                setApplications(
                    Array.isArray(applicationsData) ? applicationsData : []
                );
                setSavedJobs(
                    Array.isArray(savedJobsData) ? savedJobsData : []
                );

            } catch (err) {
                console.error("Dashboard loading error:", err);
                setError("Unable to load dashboard. Please try again.");

            } finally {
                setLoading(false);
            }
        };

        loadDashboard();

    }, [userId]);

    useEffect(() => {

        const loadRecommendations = async () => {

            try {
                const data = await getJobRecommendations();

                setRecommendations(
                    Array.isArray(data) ? data : []
                );

            } catch (err) {
                console.error("Recommendation loading error:", err);
                setRecommendations([]);

            } finally {
                setRecommendationLoading(false);
            }
        };

        loadRecommendations();

    }, []);

    const getStatus = (application) =>
        (application.applicationStatus || "PENDING").toUpperCase();

    const acceptedCount = applications.filter(
        app => getStatus(app) === "ACCEPTED"
    ).length;

    const pendingCount = applications.filter(
        app => getStatus(app) === "PENDING"
    ).length;

    const rejectedCount = applications.filter(
        app => getStatus(app) === "REJECTED"
    ).length;

    const getJobDetails = (jobId) =>
        jobs.find(job => String(job.jobId) === String(jobId));

    const getSavedJobDetails = (savedJob) => {

        if (savedJob.job) {
            return savedJob.job;
        }

        return getJobDetails(savedJob.jobId);
    };

    const isJobSaved = (jobId) => {

        return savedJobs.some(savedJob => {
            const savedId = savedJob.job?.jobId || savedJob.jobId;

            return String(savedId) === String(jobId);
        });
    };

    // SAVE JOB
    const handleSaveJob = async (job) => {

        if (!user || !user.userId) {
            setSaveMessage("Please login to save jobs.");
            return;
        }

        if (isJobSaved(job.jobId)) {
            setSaveMessage("This job is already saved.");
            return;
        }

        try {
            setSavingJobId(job.jobId);
            setSaveMessage("");

            await saveJob(user.userId, job.jobId);

            const updatedSavedJobs = await getSavedJobs(user.userId);

            setSavedJobs(
                Array.isArray(updatedSavedJobs) ? updatedSavedJobs : []
            );

            setSaveMessage("Job saved successfully! ⭐");

        } catch (err) {
            console.error("Save job error:", err);

            setSaveMessage(
                err.response?.data?.message ||
                err.response?.data ||
                "Unable to save this job. Please try again."
            );

        } finally {
            setSavingJobId(null);
        }
    };

    // OPEN APPLY FORM
    const handleApplyClick = (jobId) => {

        setApplyingJobId(jobId);
        setSelectedResume(null);
        setApplicationMessage("");
        setApplicationError("");
    };

    // SELECT PDF RESUME
    const handleResumeChange = (event) => {

        const file = event.target.files[0];

        setApplicationMessage("");
        setApplicationError("");

        if (!file) {
            setSelectedResume(null);
            return;
        }

        if (!file.name.toLowerCase().endsWith(".pdf")) {
            setSelectedResume(null);
            setApplicationError("Please select a PDF resume only.");
            event.target.value = "";
            return;
        }

        if (file.type && file.type !== "application/pdf") {
            setSelectedResume(null);
            setApplicationError("Invalid file type. Please select a PDF.");
            event.target.value = "";
            return;
        }

        setSelectedResume(file);
    };

    // UPLOAD RESUME AND APPLY
    const handleSubmitApplication = async (jobId) => {

        if (!selectedResume) {
            setApplicationError("Please select your resume PDF before applying!");
            return;
        }

        try {
            setSubmittingApplication(true);
            setApplicationError("");
            setApplicationMessage("");

            // First upload the resume
            const resumeResponse = await uploadResume(selectedResume);

            // ResumeController returns a plain text path
            const resumePath =
                typeof resumeResponse === "string"
                    ? resumeResponse
                    : resumeResponse?.resumePath || resumeResponse?.data;

            if (!resumePath) {
                throw new Error("Resume uploaded, but resume path was not received.");
            }

            // Then submit the application
            await applyForJob({
                jobId: jobId,
                resumePath: resumePath
            });

            // Refresh applications
            const updatedApplications = await getMyApplications(user.userId);

            setApplications(
                Array.isArray(updatedApplications)
                    ? updatedApplications
                    : []
            );

            setApplicationMessage("Application submitted successfully! 🎉");
            setSelectedResume(null);
            setApplyingJobId(null);

        } catch (err) {
            console.error("Application submission error:", err);

            const responseMessage = err.response?.data;

            setApplicationError(
                typeof responseMessage === "string"
                    ? responseMessage
                    : responseMessage?.message ||
                      err.message ||
                      "Unable to submit your application. Please try again."
            );

        } finally {
            setSubmittingApplication(false);
        }
    };

    const recentApplications = [...applications]
        .sort((a, b) => {
            const dateA = new Date(
                a.appliedAt || a.applicationDate || 0
            );

            const dateB = new Date(
                b.appliedAt || b.applicationDate || 0
            );

            return dateB - dateA;
        })
        .slice(0, 5);

    const recentJobs = [...jobs]
        .sort((a, b) => {

            const dateA = new Date(
                a.createdAt ||
                a.postedAt ||
                a.postedDate ||
                a.datePosted ||
                0
            ).getTime();

            const dateB = new Date(
                b.createdAt ||
                b.postedAt ||
                b.postedDate ||
                b.datePosted ||
                0
            ).getTime();

            if (dateA && dateB && dateA !== dateB) {
                return dateB - dateA;
            }

            return Number(b.jobId || 0) - Number(a.jobId || 0);
        })
        .slice(0, 5);

    const statCards = [
        {
            title: "Available Jobs",
            count: jobs.length,
            icon: "💼",
            color: "blue"
        },
        {
            title: "Total Applications",
            count: applications.length,
            icon: "📄",
            color: "purple"
        },
        {
            title: "Accepted",
            count: acceptedCount,
            icon: "🎉",
            color: "green"
        },
        {
            title: "Pending",
            count: pendingCount,
            icon: "⏳",
            color: "orange"
        },
        {
            title: "Rejected",
            count: rejectedCount,
            icon: "❌",
            color: "red"
        },
        {
            title: "Saved Jobs",
            count: savedJobs.length,
            icon: "⭐",
            color: "yellow"
        }
    ];

    if (loading) {
        return (
            <div className="seeker-loading">
                <div className="seeker-spinner"></div>
                <p>Loading your dashboard...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="seeker-error">
                <h2>Something went wrong</h2>
                <p>{error}</p>
                <Link to="/">Back to Home</Link>
            </div>
        );
    }

    return (
        <div className="seeker-dashboard">

            {/* Welcome Section */}

            <section className="seeker-dashboard-header">
                <div className="seeker-welcome-content">

                    <span className="seeker-welcome-label">
                        JOB CONNECT
                    </span>

                    <h1>
                        Welcome back, {user?.fullName || "Job Seeker"}! 👋
                    </h1>

                    <p>
                        Your career journey starts here.
                        Track applications and discover new opportunities.
                    </p>

                    <Link to="/" className="browse-jobs-btn">
                        Explore Jobs →
                    </Link>

                </div>

                <div className="seeker-header-illustration">
                    💼
                </div>
            </section>

            {/* Dashboard Statistics */}

            <section className="seeker-stats-section">

                <div className="seeker-section-heading">
                    <div>
                        <span className="seeker-subtitle">OVERVIEW</span>
                        <h2>Your Dashboard</h2>
                    </div>
                </div>

                <div className="seeker-stats">

                    {statCards.map(card => (
                        <div
                            className={`seeker-stat-card ${card.color}`}
                            key={card.title}
                        >
                            <div className="seeker-stat-top">
                                <div className="seeker-stat-icon">
                                    {card.icon}
                                </div>
                                <span className="seeker-stat-dot"></span>
                            </div>

                            <p className="seeker-stat-count">
                                {card.count}
                            </p>

                            <h3>{card.title}</h3>
                        </div>
                    ))}

                </div>
            </section>

            {/* Job Recommendations */}

            <section className="seeker-section">

                <div className="seeker-section-heading">
                    <div>
                        <span className="seeker-subtitle">
                            PERSONALIZED FOR YOU
                        </span>
                        <h2>Recommended Jobs 🎯</h2>
                    </div>

                    <Link to="/" className="seeker-view-all">
                        Explore All Jobs →
                    </Link>
                </div>

                {recommendationLoading ? (

                    <div className="seeker-recommendation-loading">
                        <div className="seeker-spinner"></div>
                        <p>Finding jobs that match your profile...</p>
                    </div>

                ) : recommendations.length === 0 ? (

                    <div className="seeker-empty-state">
                        <div>🔍</div>
                        <h3>No matching jobs found</h3>
                        <p>
                            Update your skills and preferred location
                            in your profile to get better recommendations.
                        </p>
                        <Link to="/profile" className="browse-jobs-btn">
                            Update My Profile
                        </Link>
                    </div>

                ) : (

                    <div className="seeker-recommendation-grid">

                        {recommendations.map(job => (
                            <div
                                className="seeker-recommendation-card"
                                key={job.jobId}
                            >

                                <div className="seeker-recommendation-top">
                                    <div className="seeker-saved-icon">
                                        💼
                                    </div>

                                    <span className="seeker-match-badge">
                                        {job.matchPercentage}% Match
                                    </span>
                                </div>

                                <h3>{job.jobTitle}</h3>

                                <p className="seeker-company">
                                    {job.companyName}
                                </p>

                                <p className="seeker-location">
                                    📍 {job.location}
                                </p>

                                <p className="seeker-recommendation-salary">
                                    💰 {job.salary || "Salary not specified"}
                                </p>

                                <div className="seeker-match-progress">
                                    <div
                                        className="seeker-match-progress-fill"
                                        style={{
                                            width: `${job.matchPercentage}%`
                                        }}
                                    ></div>
                                </div>

                                <p className="seeker-matching-skills-title">
                                    Matching Skills
                                </p>

                                <div className="seeker-skill-tags">

                                    {job.matchingSkills?.length > 0 ? (

                                        job.matchingSkills.map((skill, index) => (
                                            <span key={index}>
                                                {skill}
                                            </span>
                                        ))

                                    ) : (
                                        <span>Location Match</span>
                                    )}

                                </div>

                                <Link
                                    to={`/jobs/${job.jobId}`}
                                    className="seeker-recommendation-btn"
                                >
                                    View Job Details →
                                </Link>

                                <div className="seeker-job-actions">

                                    <button
                                        type="button"
                                        className="seeker-save-job-btn"
                                        onClick={() => handleSaveJob(job)}
                                        disabled={
                                            savingJobId === job.jobId ||
                                            isJobSaved(job.jobId)
                                        }
                                    >
                                        {savingJobId === job.jobId
                                            ? "Saving..."
                                            : isJobSaved(job.jobId)
                                                ? "Saved ✓"
                                                : "Save Job ⭐"}
                                    </button>

                                    <button
                                        type="button"
                                        className="seeker-apply-job-btn"
                                        onClick={() => handleApplyClick(job.jobId)}
                                    >
                                        Apply Now 🚀
                                    </button>

                                </div>

                                {applyingJobId === job.jobId && (

                                    <div className="seeker-apply-form">

                                        <h4>Apply for {job.jobTitle}</h4>

                                        <label>
                                            Select your resume (PDF only)
                                        </label>

                                        <input
                                            type="file"
                                            accept=".pdf,application/pdf"
                                            onChange={handleResumeChange}
                                        />

                                        {selectedResume && (
                                            <p>
                                                Selected: {selectedResume.name}
                                            </p>
                                        )}

                                        {applicationError && (
                                            <p className="seeker-apply-error">
                                                {applicationError}
                                            </p>
                                        )}

                                        <button
                                            type="button"
                                            onClick={() =>
                                                handleSubmitApplication(job.jobId)
                                            }
                                            disabled={submittingApplication}
                                        >
                                            {submittingApplication
                                                ? "Submitting..."
                                                : "Submit Application"}
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() => {
                                                setApplyingJobId(null);
                                                setSelectedResume(null);
                                                setApplicationError("");
                                                setApplicationMessage("");
                                            }}
                                            disabled={submittingApplication}
                                        >
                                            Cancel
                                        </button>

                                    </div>
                                )}

                            </div>
                        ))}

                    </div>
                )}

                {applicationMessage && (
                    <p className="seeker-success-message">
                        {applicationMessage}
                    </p>
                )}

                {saveMessage && (
                    <p className="seeker-success-message">
                        {saveMessage}
                    </p>
                )}

            </section>

            {/* Recently Applied Jobs */}

            <section className="seeker-section">

                <div className="seeker-section-heading">
                    <div>
                        <span className="seeker-subtitle">
                            APPLICATION TRACKER
                        </span>
                        <h2>Recently Applied Jobs</h2>
                    </div>

                    <Link to="/my-applications" className="seeker-view-all">
                        View All →
                    </Link>
                </div>

                {recentApplications.length === 0 ? (

                    <div className="seeker-empty-state">
                        <div>📭</div>
                        <h3>No applications yet</h3>
                        <p>
                            Apply for jobs to track your progress here.
                        </p>
                        <Link to="/" className="browse-jobs-btn">
                            Browse Jobs
                        </Link>
                    </div>

                ) : (

                    <div className="seeker-table-wrapper">
                        <table className="seeker-table">

                            <thead>
                                <tr>
                                    <th>JOB TITLE</th>
                                    <th>COMPANY</th>
                                    <th>APPLICATION STATUS</th>
                                    <th>ACTION</th>
                                </tr>
                            </thead>

                            <tbody>
                                {recentApplications.map(application => {

                                    const job = getJobDetails(
                                        application.jobId
                                    );

                                    const status = getStatus(application);

                                    return (
                                        <tr key={application.applicationId}>

                                            <td>
                                                <strong>
                                                    {job?.jobTitle || "Job"}
                                                </strong>
                                            </td>

                                            <td>
                                                {job?.companyName || "Company"}
                                            </td>

                                            <td>
                                                <span className={
                                                    `application-status ${status.toLowerCase()}`
                                                }>
                                                    {status}
                                                </span>
                                            </td>

                                            <td>
                                                {job ? (
                                                    <Link
                                                        className="seeker-action-link"
                                                        to={`/jobs/${job.jobId}`}
                                                    >
                                                        View Job →
                                                    </Link>
                                                ) : (
                                                    "Unavailable"
                                                )}
                                            </td>

                                        </tr>
                                    );
                                })}
                            </tbody>

                        </table>
                    </div>
                )}

            </section>

            {/* Saved Jobs */}

            <section className="seeker-section">

                <div className="seeker-section-heading">
                    <div>
                        <span className="seeker-subtitle">
                            YOUR COLLECTION
                        </span>
                        <h2>My Saved Jobs ⭐</h2>
                    </div>

                    <Link to="/saved-jobs" className="seeker-view-all">
                        View All →
                    </Link>
                </div>

                {savedJobs.length === 0 ? (

                    <div className="seeker-empty-state">
                        <div>⭐</div>
                        <h3>No saved jobs yet</h3>
                        <p>
                            Save interesting jobs and come back to them later.
                        </p>
                        <Link to="/" className="browse-jobs-btn">
                            Find Jobs
                        </Link>
                    </div>

                ) : (

                    <div className="seeker-saved-jobs">

                        {savedJobs.map((savedJob, index) => {

                            const job = getSavedJobDetails(savedJob);

                            if (!job) return null;

                            return (
                                <div
                                    className="seeker-saved-card"
                                    key={
                                        savedJob.savedJobId ||
                                        `${job.jobId}-${index}`
                                    }
                                >

                                    <div className="seeker-saved-icon">
                                        💼
                                    </div>

                                    <h3>{job.jobTitle}</h3>

                                    <p className="seeker-company">
                                        {job.companyName}
                                    </p>

                                    <p className="seeker-location">
                                        📍 {job.location}
                                    </p>

                                    <Link to={`/jobs/${job.jobId}`}>
                                        View Details →
                                    </Link>

                                </div>
                            );
                        })}

                    </div>
                )}

            </section>

            {/* Recently Posted Jobs */}

            <section className="seeker-section">

                <div className="seeker-section-heading">
                    <div>
                        <span className="seeker-subtitle">
                            NEW OPPORTUNITIES
                        </span>
                        <h2>Recently Posted Jobs 💼</h2>
                    </div>

                    <Link to="/" className="seeker-view-all">
                        View All Jobs →
                    </Link>
                </div>

                {recentJobs.length === 0 ? (

                    <div className="seeker-empty-state">
                        <div>💼</div>
                        <h3>No jobs available</h3>
                        <p>
                            New job opportunities will appear here.
                        </p>
                    </div>

                ) : (

                    <div className="seeker-saved-jobs">

                        {recentJobs.map(job => (
                            <div
                                className="seeker-saved-card"
                                key={job.jobId}
                            >

                                <div className="seeker-saved-icon">
                                    💼
                                </div>

                                <h3>{job.jobTitle}</h3>

                                <p className="seeker-company">
                                    {job.companyName}
                                </p>

                                <p className="seeker-location">
                                    📍 {job.location}
                                </p>

                                <p>
                                    {job.jobType || "Job Opportunity"}
                                </p>

                                <Link to={`/jobs/${job.jobId}`}>
                                    View Details →
                                </Link>

                            </div>
                        ))}

                    </div>
                )}

            </section>

        </div>
    );
}

export default JobSeekerDashboard;
