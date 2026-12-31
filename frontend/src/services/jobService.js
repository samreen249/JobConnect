
import axios from "axios";

const API_URL = "http://https://jobconnect-fvcb.onrender.com/api/jobs";
const APPLICATION_API_URL = "http://https://jobconnect-fvcb.onrender.com/api/applications";
const RESUME_API_URL = "http://https://jobconnect-fvcb.onrender.com/api/resumes";
const SAVED_JOBS_API_URL = "http://https://jobconnect-fvcb.onrender.com/api/saved-jobs";
const JOB_ALERTS_API_URL = "http://https://jobconnect-fvcb.onrender.com/api/job-alerts";
const NOTIFICATIONS_API_URL = "http://https://jobconnect-fvcb.onrender.com/api/notifications";

// JWT AUTHENTICATION INTERCEPTOR
axios.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem("token");

        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// GET - Retrieve all jobs
export const getAllJobs = async () => {
    try {
        const response = await axios.get(API_URL);
        return response.data;
    } catch (error) {
        console.error("Error fetching jobs:", error);
        return [];
    }
};

// POST - Add a new job
export const addJob = async (jobData) => {
    try {
        const response = await axios.post(API_URL, jobData);
        return response.data;
    } catch (error) {
        console.error("Error adding job:", error);
        throw error;
    }
};

// PUT - Update an existing job
export const updateJob = async (jobId, jobData) => {
    try {
        const response = await axios.put(`${API_URL}/${jobId}`, jobData);
        return response.data;
    } catch (error) {
        console.error("Error updating job:", error);
        throw error;
    }
};

// DELETE - Delete an existing job
export const deleteJob = async (jobId) => {
    try {
        const response = await axios.delete(`${API_URL}/${jobId}`);
        return response.status;
    } catch (error) {
        console.error("Error deleting job:", error);
        throw error;
    }
};

// POST - Submit a job application
export const applyForJob = async (applicationData) => {
    try {
        const response = await axios.post(
            APPLICATION_API_URL,
            applicationData
        );
        return response.data;
    } catch (error) {
        console.error("Error submitting application:", error);
        throw error;
    }
};

// GET - Retrieve applications for a particular user
export const getMyApplications = async (userId) => {
    try {
        const response = await axios.get(
            `${APPLICATION_API_URL}/user/${userId}`
        );
        return response.data;
    } catch (error) {
        console.error("Error fetching my applications:", error);
        throw error;
    }
};

// POST - Upload a resume PDF
export const uploadResume = async (file) => {
    try {
        const formData = new FormData();
        formData.append("file", file);

        const response = await axios.post(
            `${RESUME_API_URL}/upload`,
            formData
        );

        return response.data;
    } catch (error) {
        console.error("Error uploading resume:", error);
        throw error;
    }
};

// PUT - Update resume for an existing application
export const updateApplicationResume = async (
    applicationId,
    resumePath
) => {
    try {
        const response = await axios.put(
            `${APPLICATION_API_URL}/${applicationId}/resume`,
            { resumePath }
        );

        return response.data;
    } catch (error) {
        console.error("Error updating application resume:", error);
        throw error;
    }
};

// POST - Save a job
export const saveJob = async (userId, jobId) => {
    try {
        const response = await axios.post(
            `${SAVED_JOBS_API_URL}/${userId}/${jobId}`
        );
        return response.data;
    } catch (error) {
        console.error("Error saving job:", error);
        throw error;
    }
};

// GET - Get all saved jobs of a user
export const getSavedJobs = async (userId) => {
    try {
        const response = await axios.get(
            `${SAVED_JOBS_API_URL}/${userId}`
        );
        return response.data;
    } catch (error) {
        console.error("Error fetching saved jobs:", error);
        throw error;
    }
};

// DELETE - Remove a saved job
export const removeSavedJob = async (userId, jobId) => {
    try {
        const response = await axios.delete(
            `${SAVED_JOBS_API_URL}/${userId}/${jobId}`
        );
        return response.data;
    } catch (error) {
        console.error("Error removing saved job:", error);
        throw error;
    }
};

// POST - Create a job alert
export const createJobAlert = async (userId, alertData) => {
    try {
        const response = await axios.post(
            `${JOB_ALERTS_API_URL}/${userId}`,
            alertData
        );
        return response.data;
    } catch (error) {
        console.error("Error creating job alert:", error);
        throw error;
    }
};

// GET - Retrieve all job alerts of a user
export const getJobAlerts = async (userId) => {
    try {
        const response = await axios.get(
            `${JOB_ALERTS_API_URL}/${userId}`
        );
        return response.data;
    } catch (error) {
        console.error("Error fetching job alerts:", error);
        throw error;
    }
};

// DELETE - Delete a job alert
export const deleteJobAlert = async (alertId) => {
    try {
        const response = await axios.delete(
            `${JOB_ALERTS_API_URL}/${alertId}`
        );
        return response.data;
    } catch (error) {
        console.error("Error deleting job alert:", error);
        throw error;
    }
};

// GET - Retrieve logged-in user's notifications
export const getMyNotifications = async () => {
    try {
        const response = await axios.get(
            `${NOTIFICATIONS_API_URL}/my`
        );
        return response.data;
    } catch (error) {
        console.error("Error fetching notifications:", error);
        throw error;
    }
};

// GET - Retrieve unread notification count
export const getUnreadNotificationCount = async () => {
    try {
        const response = await axios.get(
            `${NOTIFICATIONS_API_URL}/unread-count`
        );
        return response.data;
    } catch (error) {
        console.error("Error fetching unread notification count:", error);
        throw error;
    }
};

// PUT - Mark notification as read
export const markNotificationAsRead = async (notificationId) => {
    try {
        const response = await axios.put(
            `${NOTIFICATIONS_API_URL}/${notificationId}/read`
        );
        return response.data;
    } catch (error) {
        console.error("Error marking notification as read:", error);
        throw error;
    }
};
// GET - Retrieve job recommendations for logged-in user
export const getJobRecommendations = async () => {
    try {
        const response = await axios.get(
            "http://https://jobconnect-fvcb.onrender.com/api/recommendations"
        );

        return response.data;
    } catch (error) {
        console.error("Error fetching job recommendations:", error);
        throw error;
    }
};