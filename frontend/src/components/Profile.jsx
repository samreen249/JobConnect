
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

function Profile() {

    const API_URL = 'https://jobconnect-fvcb.onrender.com';

    const [user, setUser] = useState(() => {
        return JSON.parse(localStorage.getItem('user') || 'null');
    });

    const [isEditing, setIsEditing] = useState(false);

    const [fullName, setFullName] = useState(user?.fullName || '');
    const [skills, setSkills] = useState(user?.skills || '');
    const [preferredLocation, setPreferredLocation] = useState(
        user?.preferredLocation || ''
    );

    const [message, setMessage] = useState('');
    const [passwordMessage, setPasswordMessage] = useState('');

    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    const [showCurrentPassword, setShowCurrentPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const [loading, setLoading] = useState(false);
    const [profileLoading, setProfileLoading] = useState(true);

    const token = localStorage.getItem('token');

    // Load profile details
    useEffect(() => {

        const fetchProfile = async () => {

            if (!token) {
                setProfileLoading(false);
                return;
            }

            try {

                const response = await axios.get(
                    `${API_URL}/api/profile`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                setUser(response.data);

                setFullName(response.data.fullName || '');
                setSkills(response.data.skills || '');
                setPreferredLocation(
                    response.data.preferredLocation || ''
                );

                localStorage.setItem(
                    'user',
                    JSON.stringify(response.data)
                );

            } catch (error) {

                setMessage(
                    error.response?.data?.message ||
                    'Unable to load profile. Please login again.'
                );

            } finally {

                setProfileLoading(false);

            }
        };

        fetchProfile();

    }, [token]);

    // Update profile
    const handleUpdate = async (e) => {

        e.preventDefault();
        setMessage('');

        if (!fullName.trim()) {
            setMessage('Please enter your full name.');
            return;
        }

        if (!token) {
            setMessage('Please login again.');
            return;
        }

        try {

            setProfileLoading(true);

            const response = await axios.put(
                `${API_URL}/api/profile`,
                {
                    fullName: fullName.trim(),
                    skills: skills.trim(),
                    preferredLocation: preferredLocation.trim()
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const updatedUser = {
                ...user,
                ...response.data
            };

            setUser(updatedUser);

            localStorage.setItem(
                'user',
                JSON.stringify(updatedUser)
            );

            setFullName(updatedUser.fullName || '');
            setSkills(updatedUser.skills || '');
            setPreferredLocation(
                updatedUser.preferredLocation || ''
            );

            setIsEditing(false);
            setMessage('Profile updated successfully!');

            window.dispatchEvent(new Event('authChanged'));

        } catch (error) {

            setMessage(
                error.response?.data?.message ||
                'Unable to update profile. Please try again.'
            );

        } finally {

            setProfileLoading(false);

        }
    };

    // Cancel profile editing
    const handleCancelEdit = () => {

        setFullName(user.fullName || '');
        setSkills(user.skills || '');
        setPreferredLocation(user.preferredLocation || '');

        setIsEditing(false);
        setMessage('');

    };

    // Change password
    const handleChangePassword = async (e) => {

        e.preventDefault();
        setPasswordMessage('');

        if (newPassword.length < 8) {
            setPasswordMessage(
                'New password must contain at least 8 characters!'
            );
            return;
        }

        if (newPassword !== confirmPassword) {
            setPasswordMessage(
                'New password and confirm password do not match!'
            );
            return;
        }

        const userId = user.userId;

        if (!userId) {
            setPasswordMessage(
                'User ID not found. Please login again.'
            );
            return;
        }

        try {

            setLoading(true);

            const response = await axios.post(
                `${API_URL}/api/auth/change-password?userId=${userId}`,
                {
                    currentPassword,
                    newPassword,
                    confirmPassword
                }
            );

            setPasswordMessage(response.data.message);

            setCurrentPassword('');
            setNewPassword('');
            setConfirmPassword('');

            setShowCurrentPassword(false);
            setShowNewPassword(false);
            setShowConfirmPassword(false);

        } catch (error) {

            setPasswordMessage(
                error.response?.data?.message ||
                'Unable to change password. Please try again.'
            );

        } finally {

            setLoading(false);

        }
    };

    // Loading screen
    if (profileLoading && !user) {
        return (
            <div className="profile-container">
                <h2>Loading Profile...</h2>
            </div>
        );
    }

    // Login check
    if (!user || !token) {
        return (
            <div className="profile-container">
                <h2>Please Login First</h2>
                <Link to="/login">Go to Login</Link>
            </div>
        );
    }

    return (

        <div className="profile-container">

            <div className="profile-card">

                <h2>My Profile</h2>

                <div className="profile-avatar">
                    {user.fullName?.charAt(0).toUpperCase()}
                </div>

                {/* Edit Profile */}

                {isEditing ? (

                    <form onSubmit={handleUpdate}>

                        <label>Full Name</label>

                        <input
                            type="text"
                            value={fullName}
                            onChange={(e) =>
                                setFullName(e.target.value)
                            }
                            placeholder="Enter your full name"
                            required
                        />

                        <label>Skills</label>

                        <textarea
                            value={skills}
                            onChange={(e) =>
                                setSkills(e.target.value)
                            }
                            placeholder="Example: Java, SQL, Spring Boot, React"
                            rows="4"
                        />

                        <small>
                            Enter your skills separated by commas.
                        </small>

                        <label>Preferred Location</label>

                        <input
                            type="text"
                            value={preferredLocation}
                            onChange={(e) =>
                                setPreferredLocation(e.target.value)
                            }
                            placeholder="Example: Bengaluru, Hyderabad, Chennai"
                        />

                        <p>Email: {user.email}</p>

                        <button
                            type="submit"
                            disabled={profileLoading}
                        >
                            {profileLoading ? 'Saving...' : 'Save Changes'}
                        </button>

                        <button
                            type="button"
                            onClick={handleCancelEdit}
                        >
                            Cancel
                        </button>

                    </form>

                ) : (

                    <div className="profile-details">

                        <p>
                            <strong>Full Name:</strong>
                            {' '}{user.fullName}
                        </p>

                        <p>
                            <strong>Email:</strong>
                            {' '}{user.email}
                        </p>

                        <p>
                            <strong>Account Role:</strong>
                            {' '}{user.userRole}
                        </p>

                        <p>
                            <strong>Skills:</strong>
                            {' '}{user.skills || 'Not added yet'}
                        </p>

                        <p>
                            <strong>Preferred Location:</strong>
                            {' '}{user.preferredLocation || 'Not added yet'}
                        </p>

                        <button
                            type="button"
                            onClick={() => {
                                setIsEditing(true);
                                setMessage('');
                            }}
                        >
                            Edit Profile
                        </button>

                    </div>

                )}

                {message && <p>{message}</p>}

                <hr />

                {/* Change Password */}

                <h2>Change Password</h2>

                <form onSubmit={handleChangePassword}>

                    <div className="password-field">

                        <label>Current Password</label>

                        <div className="password-input-box">

                            <input
                                type={showCurrentPassword ? 'text' : 'password'}
                                value={currentPassword}
                                onChange={(e) =>
                                    setCurrentPassword(e.target.value)
                                }
                                placeholder="Enter current password"
                                required
                            />

                            <button
                                type="button"
                                className="show-password-btn"
                                onClick={() =>
                                    setShowCurrentPassword(!showCurrentPassword)
                                }
                            >
                                {showCurrentPassword ? 'Hide' : 'Show'}
                            </button>

                        </div>

                    </div>

                    <div className="password-field">

                        <label>New Password</label>

                        <div className="password-input-box">

                            <input
                                type={showNewPassword ? 'text' : 'password'}
                                value={newPassword}
                                onChange={(e) =>
                                    setNewPassword(e.target.value)
                                }
                                placeholder="Enter new password"
                                minLength="8"
                                required
                            />

                            <button
                                type="button"
                                className="show-password-btn"
                                onClick={() =>
                                    setShowNewPassword(!showNewPassword)
                                }
                            >
                                {showNewPassword ? 'Hide' : 'Show'}
                            </button>

                        </div>

                    </div>

                    <div className="password-field">

                        <label>Confirm New Password</label>

                        <div className="password-input-box">

                            <input
                                type={showConfirmPassword ? 'text' : 'password'}
                                value={confirmPassword}
                                onChange={(e) =>
                                    setConfirmPassword(e.target.value)
                                }
                                placeholder="Confirm new password"
                                minLength="8"
                                required
                            />

                            <button
                                type="button"
                                className="show-password-btn"
                                onClick={() =>
                                    setShowConfirmPassword(!showConfirmPassword)
                                }
                            >
                                {showConfirmPassword ? 'Hide' : 'Show'}
                            </button>

                        </div>

                    </div>

                    <button type="submit" disabled={loading}>
                        {loading ? 'Changing...' : 'Change Password'}
                    </button>

                </form>

                {passwordMessage && (
                    <p>{passwordMessage}</p>
                )}

                <Link to="/" className="back-home-btn">
                    Back to Home
                </Link>

            </div>

        </div>

    );

}

export default Profile;
