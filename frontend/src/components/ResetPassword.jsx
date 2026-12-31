
import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';

function ResetPassword() {

    const location = useLocation();
    const navigate = useNavigate();

    const email = location.state?.email;
    const otp = location.state?.otp;

    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    // Password requirements
    const requirements = [
        {
            label: 'At least 8 characters',
            valid: newPassword.length >= 8
        },
        {
            label: 'One uppercase letter (A-Z)',
            valid: /[A-Z]/.test(newPassword)
        },
        {
            label: 'One lowercase letter (a-z)',
            valid: /[a-z]/.test(newPassword)
        },
        {
            label: 'One number (0-9)',
            valid: /[0-9]/.test(newPassword)
        },
        {
            label: 'One special character (!@#$%)',
            valid: /[!@#$%^&*(),.?":{}|<>_\-+=]/.test(newPassword)
        }
    ];

    const strength = requirements.filter(
        item => item.valid
    ).length;

    const strengthLabel =
        strength <= 2 ? 'Weak' :
        strength <= 4 ? 'Medium' :
        'Strong';

    const passwordsMatch =
        newPassword.length > 0 &&
        newPassword === confirmPassword;

    const handleResetPassword = async (e) => {

        e.preventDefault();

        setMessage('');
        setError('');

        if (!email || !otp) {
            setError('Password reset session is missing. Please start again.');
            return;
        }

        if (strength !== 5) {
            setError('Please satisfy all password requirements.');
            return;
        }

        if (newPassword !== confirmPassword) {
            setError('Passwords do not match.');
            return;
        }

        try {

            setLoading(true);

            const response = await axios.post(
                'http://https://jobconnect-fvcb.onrender.com/api/auth/password/reset',
                {
                    email: email,
                    otp: otp,
                    newPassword: newPassword,
                    confirmPassword: confirmPassword
                }
            );

            setMessage(
                response.data.message || 'Password reset successful!'
            );

            setTimeout(() => {
                navigate('/login');
            }, 1500);

        } catch (err) {

            setError(
                err.response?.data?.message ||
                'Unable to reset password. Please try again.'
            );

        } finally {

            setLoading(false);

        }
    };

    return (

        <div style={{
            minHeight: '100vh',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            background: '#f3f4f6',
            padding: '20px'
        }}>

            <div style={{
                width: '100%',
                maxWidth: '420px',
                background: 'white',
                padding: '30px',
                borderRadius: '12px',
                boxShadow: '0 4px 15px rgba(0,0,0,0.1)'
            }}>

                <h2 style={{
                    textAlign: 'center',
                    marginBottom: '10px'
                }}>
                    Reset Password
                </h2>

                <p style={{
                    textAlign: 'center',
                    color: '#666',
                    marginBottom: '25px'
                }}>
                    Create your new password.
                </p>

                <form onSubmit={handleResetPassword}>

                    {/* New Password */}

                    <label>New Password</label>

                    <div style={{
                        display: 'flex',
                        marginTop: '8px',
                        marginBottom: '10px'
                    }}>

                        <input
                            type={showNewPassword ? 'text' : 'password'}
                            value={newPassword}
                            onChange={(e) => {
                                setNewPassword(e.target.value);
                                setError('');
                                setMessage('');
                            }}
                            placeholder="Enter new password"
                            required
                            disabled={loading}
                            style={{
                                flex: 1,
                                minWidth: 0,
                                padding: '12px',
                                border: '1px solid #ccc',
                                borderRadius: '6px 0 0 6px',
                                outline: 'none'
                            }}
                        />

                        <button
                            type="button"
                            onClick={() =>
                                setShowNewPassword(!showNewPassword)
                            }
                            style={{
                                padding: '10px',
                                border: '1px solid #ccc',
                                background: '#eee',
                                cursor: 'pointer',
                                borderRadius: '0 6px 6px 0'
                            }}
                        >
                            {showNewPassword ? 'Hide' : 'Show'}
                        </button>

                    </div>

                    {/* Password Strength */}

                    <div style={{
                        marginBottom: '15px'
                    }}>

                        <p style={{
                            fontSize: '13px',
                            fontWeight: 'bold',
                            color: strength <= 2
                                ? '#dc2626'
                                : strength <= 4
                                    ? '#d97706'
                                    : '#16a34a'
                        }}>
                            Password Strength: {newPassword ? strengthLabel : 'Not entered'}
                        </p>

                        <div style={{
                            display: 'flex',
                            gap: '4px',
                            marginBottom: '12px'
                        }}>
                            {[1, 2, 3, 4, 5].map(number => (
                                <div
                                    key={number}
                                    style={{
                                        height: '6px',
                                        flex: 1,
                                        borderRadius: '5px',
                                        background: strength >= number
                                            ? strength <= 2
                                                ? '#dc2626'
                                                : strength <= 4
                                                    ? '#f59e0b'
                                                    : '#16a34a'
                                            : '#e5e7eb'
                                    }}
                                />
                            ))}
                        </div>

                        <p style={{
                            fontWeight: 'bold',
                            fontSize: '13px'
                        }}>
                            Password Requirements
                        </p>

                        {requirements.map((item, index) => (
                            <p
                                key={index}
                                style={{
                                    fontSize: '13px',
                                    margin: '5px 0',
                                    color: item.valid ? '#16a34a' : '#dc2626'
                                }}
                            >
                                {item.valid ? '✓' : '✗'} {item.label}
                            </p>
                        ))}

                    </div>

                    {/* Confirm Password */}

                    <label>Confirm Password</label>

                    <div style={{
                        display: 'flex',
                        marginTop: '8px',
                        marginBottom: '8px'
                    }}>

                        <input
                            type={showConfirmPassword ? 'text' : 'password'}
                            value={confirmPassword}
                            onChange={(e) => {
                                setConfirmPassword(e.target.value);
                                setError('');
                                setMessage('');
                            }}
                            placeholder="Confirm new password"
                            required
                            disabled={loading}
                            style={{
                                flex: 1,
                                minWidth: 0,
                                padding: '12px',
                                border: '1px solid #ccc',
                                borderRadius: '6px 0 0 6px',
                                outline: 'none'
                            }}
                        />

                        <button
                            type="button"
                            onClick={() =>
                                setShowConfirmPassword(!showConfirmPassword)
                            }
                            style={{
                                padding: '10px',
                                border: '1px solid #ccc',
                                background: '#eee',
                                cursor: 'pointer',
                                borderRadius: '0 6px 6px 0'
                            }}
                        >
                            {showConfirmPassword ? 'Hide' : 'Show'}
                        </button>

                    </div>

                    {/* Live Password Matching */}

                    {confirmPassword && (
                        <p style={{
                            fontSize: '13px',
                            fontWeight: 'bold',
                            color: passwordsMatch ? '#16a34a' : '#dc2626',
                            marginBottom: '15px'
                        }}>
                            {passwordsMatch
                                ? '✓ Passwords match'
                                : '✗ Passwords do not match'}
                        </p>
                    )}

                    {error && (
                        <p style={{
                            color: 'red',
                            marginBottom: '15px'
                        }}>
                            {error}
                        </p>
                    )}

                    {message && (
                        <p style={{
                            color: 'green',
                            marginBottom: '15px'
                        }}>
                            {message}
                        </p>
                    )}

                    <button
                        type="submit"
                        disabled={
                            loading ||
                            strength !== 5 ||
                            !passwordsMatch
                        }
                        style={{
                            width: '100%',
                            padding: '13px',
                            background:
                                loading || strength !== 5 || !passwordsMatch
                                    ? '#93c5fd'
                                    : '#2563eb',
                            color: 'white',
                            border: 'none',
                            borderRadius: '6px',
                            cursor:
                                loading || strength !== 5 || !passwordsMatch
                                    ? 'not-allowed'
                                    : 'pointer',
                            fontSize: '16px'
                        }}
                    >
                        {loading ? 'Resetting...' : 'Reset Password'}
                    </button>

                </form>

            </div>

        </div>
    );
}

export default ResetPassword;
