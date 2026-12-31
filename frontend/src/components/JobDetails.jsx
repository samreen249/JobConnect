
import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { applyForJob } from '../services/jobService';

function JobDetails() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [job, setJob] = useState(null);
    const [loading, setLoading] = useState(true);
    const [applying, setApplying] = useState(false);
    const [message, setMessage] = useState('');
    const [resume, setResume] = useState(null);

    // Get logged-in user from localStorage
    const user = JSON.parse(localStorage.getItem('user') || 'null');

    useEffect(() => {
        const fetchJob = async () => {
            try {
                const response = await axios.get(
                    `http://https://jobconnect-fvcb.onrender.com/api/jobs/${id}`
                );

                setJob(response.data);
            } catch (error) {
                console.error('Error fetching job:', error);
                setJob(null);
            } finally {
                setLoading(false);
            }
        };

        fetchJob();
    }, [id]);

    // Handle resume selection
    const handleResumeChange = (event) => {
        const selectedFile = event.target.files[0];

        if (!selectedFile) {
            setResume(null);
            return;
        }

        if (!selectedFile.name.toLowerCase().endsWith('.pdf')) {
            setMessage('Please select a PDF file only!');
            setResume(null);
            event.target.value = '';
            return;
        }

        if (selectedFile.size > 5 * 1024 * 1024) {
            setMessage('Resume size must be less than 5 MB!');
            setResume(null);
            event.target.value = '';
            return;
        }

        setResume(selectedFile);
        setMessage('');
    };

    // Apply for a job
    const handleApply = async () => {

        // Check login
        if (!user || !user.userId) {
            setMessage('Please login before applying for a job!');

            setTimeout(() => {
                navigate('/login');
            }, 1500);

            return;
        }

        // Check resume
        if (!resume) {
            setMessage('Please select your resume PDF before applying!');
            return;
        }

        setApplying(true);
        setMessage('');

        try {

            // Step 1: Upload resume
            const formData = new FormData();
            formData.append('file', resume);

            const uploadResponse = await axios.post(
                'http://https://jobconnect-fvcb.onrender.com/api/resumes/upload',
                formData
            );

            const resumePath = uploadResponse.data;

            // Step 2: Submit application using logged-in user ID
            const applicationData = {
                userId: user.userId,
                jobId: Number(id),
                resumePath: resumePath
            };

            const result = await applyForJob(applicationData);

            setMessage(
                `Application submitted successfully! Your Application ID is ${result.applicationId}.`
            );

            setResume(null);

        } catch (error) {

            console.error('Application error:', error);

            const errorMessage =
                typeof error.response?.data === 'string'
                    ? error.response.data
                    : 'Unable to submit application. Please try again.';

            setMessage(errorMessage);

        } finally {
            setApplying(false);
        }
    };

    if (loading) {
        return <h2>Loading job details...</h2>;
    }

    if (!job) {
        return (
            <div>
                <h2>Job not found</h2>

                <button onClick={() => navigate('/')}>
                    Back to Jobs
                </button>
            </div>
        );
    }

    return (
        <div className="job-details">

            <button onClick={() => navigate('/')}>
                Back to Jobs
            </button>

            <h1>{job.jobTitle}</h1>

            <h3>{job.companyName}</h3>

            <p>
                <strong>Location:</strong> {job.location}
            </p>

            <p>
                <strong>Job Type:</strong> {job.jobType}
            </p>

            <p>
                <strong>Salary:</strong> {job.salary}
            </p>

            <p>
                <strong>Required Skills:</strong> {job.requiredSkills}
            </p>

            <h3>Job Description</h3>

            <p>{job.description}</p>

            <hr />

            <h3>Upload Your Resume</h3>

            <input
                type="file"
                accept=".pdf,application/pdf"
                onChange={handleResumeChange}
                disabled={applying}
            />

            {resume && (
                <p>Selected Resume: {resume.name}</p>
            )}

            <br />

            <button
                onClick={handleApply}
                disabled={applying}
            >
                {applying ? 'Submitting...' : 'Apply Now'}
            </button>

            {message && <p>{message}</p>}

        </div>
    );
}

export default JobDetails;
