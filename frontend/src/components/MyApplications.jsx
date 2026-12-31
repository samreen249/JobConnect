
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';

import {
    getMyApplications,
    getAllJobs,
    uploadResume,
    updateApplicationResume
} from '../services/jobService';

function MyApplications() {

    const navigate = useNavigate();

    // Get logged-in user
    const user = JSON.parse(localStorage.getItem('user') || 'null');
    const userId = user?.userId;

    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(Boolean(userId));
    const [error, setError] = useState(
        userId ? '' : 'Please login to view your applications.'
    );
    const [uploadingId, setUploadingId] = useState(null);
    const [uploadMessages, setUploadMessages] = useState({});

    // Fetch applications from backend
    const fetchApplications = async () => {

        if (!userId) {
            setError('Please login to view your applications.');
            setLoading(false);
            return;
        }

        setLoading(true);
        setError('');

        try {

            // Get applications using actual logged-in user ID
            const applicationData = await getMyApplications(userId);

            const jobData = await getAllJobs();

            const combinedData = applicationData.map((application) => {

                const job = jobData.find(
                    (job) => job.jobId === application.jobId
                );

                return { ...application, job };

            });

            setApplications(combinedData);

        } catch (err) {

            console.error('Error fetching applications:', err);
            setError('Unable to load applications.');

        } finally {

            setLoading(false);

        }
    };

    useEffect(() => {
        if (!userId) {
            return;
        }

        let cancelled = false;

        const loadInitialApplications = async () => {
            try {
                const [applicationData, jobData] = await Promise.all([
                    getMyApplications(userId),
                    getAllJobs()
                ]);

                const combinedData = applicationData.map((application) => {
                    const job = jobData.find(
                        (job) => job.jobId === application.jobId
                    );
                    return { ...application, job };
                });

                if (!cancelled) {
                    setApplications(combinedData);
                }
            } catch (err) {
                console.error('Error fetching applications:', err);
                if (!cancelled) {
                    setError('Unable to load applications.');
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        };

        loadInitialApplications();

        return () => {
            cancelled = true;
        };
    }, [userId]);

    // Get application status class
    const getStatusClass = (status) => {
        return (status || 'Pending').toLowerCase();
    };

    // Extract PDF filename
    const getResumeFileName = (resumePath) => {
        return resumePath?.split('/').pop();
    };

    // View resume (with JWT Authorization header via axios)
    const handleViewResume = async (resumePath) => {

        const fileName = getResumeFileName(resumePath);

        if (!fileName) {
            return;
        }

        try {
            const response = await axios.get(
                `https://jobconnect-fvcb.onrender.com/api/resumes/view/${encodeURIComponent(fileName)}`,
                { responseType: 'blob' }
            );

            const blobUrl = URL.createObjectURL(
                new Blob([response.data], { type: 'application/pdf' })
            );

            window.open(blobUrl, '_blank', 'noopener,noreferrer');

            setTimeout(() => URL.revokeObjectURL(blobUrl), 60000);
        } catch (err) {
            console.error('Error viewing resume:', err);
            alert('Unable to view resume. Please try again.');
        }
    };

    // Download resume (with JWT Authorization header via axios)
    const handleDownloadResume = async (resumePath) => {

        const fileName = getResumeFileName(resumePath);

        if (!fileName) {
            return;
        }

        try {
            const response = await axios.get(
                `https://jobconnect-fvcb.onrender.com/api/resumes/download/${encodeURIComponent(fileName)}`,
                { responseType: 'blob' }
            );

            const blobUrl = URL.createObjectURL(
                new Blob([response.data], { type: 'application/pdf' })
            );

            const link = document.createElement('a');
            link.href = blobUrl;
            link.download = fileName;
            document.body.appendChild(link);
            link.click();
            link.remove();

            setTimeout(() => URL.revokeObjectURL(blobUrl), 60000);
        } catch (err) {
            console.error('Error downloading resume:', err);
            alert('Unable to download resume. Please try again.');
        }
    };

    // Upload or replace resume
    const handleUploadResume = async (applicationId, file) => {

        if (!file) {
            return;
        }

        // Validate PDF format
        if (!file.name.toLowerCase().endsWith('.pdf')) {

            setUploadMessages((previous) => ({
                ...previous,
                [applicationId]: 'Please select a PDF file.'
            }));

            return;
        }

        // Validate file size (5 MB maximum)
        if (file.size > 5 * 1024 * 1024) {

            setUploadMessages((previous) => ({
                ...previous,
                [applicationId]: 'Resume must be smaller than 5 MB.'
            }));

            return;
        }

        setUploadingId(applicationId);

        setUploadMessages((previous) => ({
            ...previous,
            [applicationId]: 'Uploading resume...'
        }));

        try {

            // Step 1: Upload PDF to backend
            const resumePath = await uploadResume(file);

            // Step 2: Update existing application
            await updateApplicationResume(
                applicationId,
                resumePath
            );

            // Step 3: Update frontend state
            setApplications((previousApplications) =>
                previousApplications.map((application) =>
                    application.applicationId === applicationId
                        ? { ...application, resumePath }
                        : application
                )
            );

            setUploadMessages((previous) => ({
                ...previous,
                [applicationId]: 'Resume uploaded successfully!'
            }));

        } catch (err) {

            console.error('Resume upload failed:', err);

            setUploadMessages((previous) => ({
                ...previous,
                [applicationId]: 'Resume upload failed. Please try again.'
            }));

        } finally {

            setUploadingId(null);

        }
    };

    return (

        <div className="my-applications">

            {/* Page Header */}
            <div className="applications-header">

                <div>

                    <h1>My Applications</h1>

                    <p>
                        Track and manage your job applications.
                    </p>

                </div>

                <button
                    className="refresh-btn"
                    onClick={fetchApplications}
                    disabled={loading}
                >
                    {loading ? 'Refreshing...' : 'Refresh Applications'}
                </button>

            </div>

            {/* Back to Home */}
            <Link to="/" className="back-home-btn">
                ← Back to Home
            </Link>

            {/* Loading */}
            {loading ? (

                <h2 className="loading-message">
                    Loading your applications...
                </h2>

            ) : error ? (

                <div className="empty-applications">

                    <p className="error-message">{error}</p>

                    <button onClick={() => navigate('/login')}>
                        Login
                    </button>

                </div>

            ) : applications.length === 0 ? (

                <div className="empty-applications">

                    <h2>No Applications Yet</h2>

                    <p>
                        Explore available jobs and apply for your first job!
                    </p>

                    <Link to="/">
                        Explore Jobs
                    </Link>

                </div>

            ) : (

                <>

                    <h2 className="application-count">
                        Your Applications ({applications.length})
                    </h2>

                    <div className="application-list">

                        {applications.map((application) => (

                            <div
                                className="application-card"
                                key={application.applicationId}
                            >

                                {/* Job Information */}
                                <div className="application-card-header">

                                    <div>

                                        <h2>
                                            {application.job
                                                ? application.job.jobTitle
                                                : 'Job details unavailable'}
                                        </h2>

                                        <p className="company-name">
                                            {application.job?.companyName || ''}
                                        </p>

                                    </div>

                                    <span
                                        className={`status-badge ${getStatusClass(application.applicationStatus)}`}
                                    >
                                        {application.applicationStatus}
                                    </span>

                                </div>

                                {/* Application Details */}
                                <div className="application-info">

                                    <p>
                                        <strong>Location:</strong>{' '}
                                        {application.job?.location || 'Not available'}
                                    </p>

                                    <p>
                                        <strong>Applied Date:</strong>{' '}
                                        {new Date(
                                            application.applicationDate
                                        ).toLocaleDateString()}
                                    </p>

                                    <p>
                                        <strong>Application ID:</strong>{' '}
                                        {application.applicationId}
                                    </p>

                                    <p>
                                        <strong>Resume:</strong>{' '}
                                        {application.resumePath
                                            ? getResumeFileName(application.resumePath)
                                            : 'Not uploaded'}
                                    </p>

                                </div>

                                {/* Resume Actions */}
                                <div className="resume-actions">

                                    {application.resumePath ? (

                                        <>

                                            {/* View Resume */}
                                            <button
                                                className="application-details-btn"
                                                onClick={() =>
                                                    handleViewResume(
                                                        application.resumePath
                                                    )
                                                }
                                            >
                                                View Resume
                                            </button>

                                            {/* Download Resume */}
                                            <button
                                                className="application-details-btn"
                                                onClick={() =>
                                                    handleDownloadResume(
                                                        application.resumePath
                                                    )
                                                }
                                            >
                                                Download Resume
                                            </button>

                                        </>

                                    ) : (

                                        <p>
                                            No resume attached to this application.
                                        </p>

                                    )}

                                    {/* Upload or Replace Resume */}
                                    <label
                                        className="application-details-btn upload-resume-btn"
                                        htmlFor={`resume-${application.applicationId}`}
                                    >

                                        {uploadingId === application.applicationId
                                            ? 'Uploading...'
                                            : application.resumePath
                                                ? 'Replace Resume'
                                                : 'Upload Resume'}

                                    </label>

                                    <input
                                        id={`resume-${application.applicationId}`}
                                        type="file"
                                        accept=".pdf,application/pdf"
                                        style={{ display: 'none' }}
                                        disabled={uploadingId !== null}
                                        onChange={(e) => {

                                            const file = e.target.files?.[0];

                                            if (file) {

                                                handleUploadResume(
                                                    application.applicationId,
                                                    file
                                                );

                                            }

                                            e.target.value = '';

                                        }}
                                    />

                                </div>

                                {/* Upload Message */}
                                {uploadMessages[application.applicationId] && (

                                    <p className="upload-message">
                                        {uploadMessages[application.applicationId]}
                                    </p>

                                )}

                                {/* View Job Details */}
                                {application.job && (

                                    <Link
                                        to={`/jobs/${application.jobId}`}
                                        className="application-details-btn"
                                    >
                                        View Job Details
                                    </Link>

                                )}

                            </div>

                        ))}

                    </div>

                </>

            )}

        </div>

    );

}

export default MyApplications;
