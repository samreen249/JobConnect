
import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';

function Register() {

    const navigate = useNavigate();

    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const [otp, setOtp] = useState('');
    const [otpStep, setOtpStep] = useState(false);

    const [message, setMessage] = useState('');
    const [messageType, setMessageType] = useState('');

    const [loading, setLoading] = useState(false);
    const [countdown, setCountdown] = useState(0);

    const hasCountdown = countdown > 0;

    // OTP countdown timer
    useEffect(() => {

        if (!otpStep || !hasCountdown) {
            return;
        }

        const timer = setInterval(() => {
            setCountdown(previous => Math.max(previous - 1, 0));
        }, 1000);

        return () => clearInterval(timer);

    }, [otpStep, hasCountdown]);

    // Password requirements
    const requirements = [
        {
            label: 'At least 8 characters',
            valid: password.length >= 8
        },
        {
            label: 'One uppercase letter (A-Z)',
            valid: /[A-Z]/.test(password)
        },
        {
            label: 'One lowercase letter (a-z)',
            valid: /[a-z]/.test(password)
        },
        {
            label: 'One number (0-9)',
            valid: /[0-9]/.test(password)
        },
        {
            label: 'One special character (!@#$%)',
            valid: /[^A-Za-z0-9]/.test(password)
        }
    ];

    // Password strength
    const getPasswordStrength = () => {

        if (!password) {
            return { score: 0, label: '', color: '#ddd' };
        }

        const score = requirements.filter(item => item.valid).length;

        if (score <= 2) {
            return { score, label: 'Weak', color: '#dc2626' };
        }

        if (score <= 4) {
            return { score, label: 'Medium', color: '#f59e0b' };
        }

        return { score, label: 'Strong', color: '#16a34a' };
    };

    const strength = getPasswordStrength();

    // Step 1: Register and send OTP
    const handleRegister = async (e) => {

        e.preventDefault();

        setMessage('');
        setMessageType('');

        if (password.length < 8) {
            setMessage('Password must contain at least 8 characters.');
            setMessageType('error');
            return;
        }

        if (!requirements.every(item => item.valid)) {
            setMessage('Please satisfy all password requirements.');
            setMessageType('error');
            return;
        }

        if (password !== confirmPassword) {
            setMessage('Passwords do not match.');
            setMessageType('error');
            return;
        }

        setLoading(true);

        try {

            const response = await axios.post(
                'https://jobconnect-fvcb.onrender.com/api/auth/register',
                {
                    fullName,
                    email,
                    password
                }
            );

            setMessage(
                response.data.message ||
                'Verification OTP sent to your email!'
            );

            setMessageType('success');
            setOtpStep(true);
            setCountdown(30);
            setOtp('');

        } catch (error) {

            setMessage(
                error.response?.data?.message ||
                'Registration failed. Please try again.'
            );

            setMessageType('error');

        } finally {
            setLoading(false);
        }
    };

    // Step 2: Verify OTP
    const handleVerifyOtp = async (e) => {

        e.preventDefault();

        setMessage('');
        setMessageType('');

        if (!/^\d{6}$/.test(otp)) {
            setMessage('Please enter a valid 6-digit OTP.');
            setMessageType('error');
            return;
        }

        setLoading(true);

        try {

            const response = await axios.post(
                'https://jobconnect-fvcb.onrender.com/api/auth/verify-registration-otp',
                {
                    email,
                    otp
                }
            );

            setMessage(
                response.data.message ||
                'Email verified successfully!'
            );

            setMessageType('success');

            setTimeout(() => {
                navigate('/login');
            }, 1500);

        } catch (error) {

            setMessage(
                error.response?.data?.message ||
                'OTP verification failed. Please try again.'
            );

            setMessageType('error');

        } finally {
            setLoading(false);
        }
    };

    // Step 3: Resend OTP
    const handleResendOtp = async () => {

        setMessage('');
        setMessageType('');
        setLoading(true);

        try {

            const response = await axios.post(
                'https://jobconnect-fvcb.onrender.com/api/auth/resend-registration-otp',
                {
                    email
                }
            );

            setMessage(
                response.data.message ||
                'A new OTP has been sent to your email!'
            );

            setMessageType('success');

            setOtp('');
            setCountdown(30);

        } catch (error) {

            setMessage(
                error.response?.data?.message ||
                'Unable to resend OTP. Please try again.'
            );

            setMessageType('error');

        } finally {
            setLoading(false);
        }
    };

    return (

        <div className="auth-container">

            <div className="auth-card">

                {!otpStep ? (

                    <>

                        <h2>Create Your Account</h2>

                        <p>Join JobConnect today!</p>

                        <form onSubmit={handleRegister}>

                            {/* Full Name */}

                            <input
                                type="text"
                                placeholder="Enter Full Name"
                                value={fullName}
                                onChange={(e) => setFullName(e.target.value)}
                                required
                            />

                            {/* Email */}

                            <input
                                type="email"
                                placeholder="Enter Email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />

                            {/* Password */}

                            <div style={{
                                display: 'flex',
                                width: '100%',
                                marginBottom: '10px'
                            }}>

                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    placeholder="Create Password"
                                    value={password}
                                    onChange={(e) => {
                                        setPassword(e.target.value);
                                        setMessage('');
                                    }}
                                    minLength="8"
                                    required
                                    style={{
                                        flex: 1,
                                        minWidth: 0,
                                        marginBottom: 0,
                                        borderRadius: '6px 0 0 6px'
                                    }}
                                />

                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    style={{
                                        width: '70px',
                                        border: '1px solid #ccc',
                                        borderRadius: '0 6px 6px 0',
                                        background: '#eee',
                                        color: '#333',
                                        cursor: 'pointer'
                                    }}
                                >
                                    {showPassword ? 'Hide' : 'Show'}
                                </button>

                            </div>

                            {/* Password Strength */}

                            {password && (

                                <div style={{ marginBottom: '15px' }}>

                                    <div style={{
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        marginBottom: '6px',
                                        fontSize: '13px'
                                    }}>

                                        <span>Password Strength</span>

                                        <strong style={{ color: strength.color }}>
                                            {strength.label}
                                        </strong>

                                    </div>

                                    <div style={{
                                        width: '100%',
                                        height: '7px',
                                        background: '#e5e7eb',
                                        borderRadius: '10px',
                                        overflow: 'hidden'
                                    }}>

                                        <div style={{
                                            width: `${(strength.score / 5) * 100}%`,
                                            height: '100%',
                                            background: strength.color,
                                            borderRadius: '10px',
                                            transition: 'width 0.3s'
                                        }} />

                                    </div>

                                    {/* Password Requirements */}

                                    <div style={{
                                        marginTop: '15px',
                                        padding: '12px',
                                        background: '#f9fafb',
                                        borderRadius: '8px'
                                    }}>

                                        <strong style={{ fontSize: '13px' }}>
                                            Password Requirements
                                        </strong>

                                        {requirements.map((item, index) => (

                                            <p
                                                key={index}
                                                style={{
                                                    fontSize: '13px',
                                                    margin: '8px 0',
                                                    color: item.valid
                                                        ? '#16a34a'
                                                        : '#dc2626'
                                                }}
                                            >
                                                {item.valid ? '✓' : '✗'} {item.label}
                                            </p>

                                        ))}

                                    </div>

                                </div>
                            )}

                            {/* Confirm Password */}

                            <div style={{
                                display: 'flex',
                                width: '100%',
                                marginBottom: '10px'
                            }}>

                                <input
                                    type={showConfirmPassword ? 'text' : 'password'}
                                    placeholder="Confirm Password"
                                    value={confirmPassword}
                                    onChange={(e) => {
                                        setConfirmPassword(e.target.value);
                                        setMessage('');
                                    }}
                                    required
                                    style={{
                                        flex: 1,
                                        minWidth: 0,
                                        marginBottom: 0,
                                        borderRadius: '6px 0 0 6px'
                                    }}
                                />

                                <button
                                    type="button"
                                    onClick={() =>
                                        setShowConfirmPassword(!showConfirmPassword)
                                    }
                                    style={{
                                        width: '70px',
                                        border: '1px solid #ccc',
                                        borderRadius: '0 6px 6px 0',
                                        background: '#eee',
                                        color: '#333',
                                        cursor: 'pointer'
                                    }}
                                >
                                    {showConfirmPassword ? 'Hide' : 'Show'}
                                </button>

                            </div>

                            {/* Password Matching Indicator */}

                            {confirmPassword && (

                                <p style={{
                                    fontSize: '13px',
                                    fontWeight: 'bold',
                                    color: password === confirmPassword
                                        ? '#16a34a'
                                        : '#dc2626',
                                    marginTop: '5px',
                                    marginBottom: '15px'
                                }}>

                                    {password === confirmPassword
                                        ? '✓ Passwords match'
                                        : '✗ Passwords do not match'}

                                </p>

                            )}

                            {/* Message */}

                            {message && (

                                <p style={{
                                    color: messageType === 'success'
                                        ? '#16a34a'
                                        : '#dc2626'
                                }}>
                                    {message}
                                </p>

                            )}

                            <button type="submit" disabled={loading}>
                                {loading ? 'Sending OTP...' : 'Register'}
                            </button>

                        </form>

                    </>

                ) : (

                    <>

                        <h2>Verify Your Email</h2>

                        <p>
                            We have sent a 6-digit OTP to:
                        </p>

                        <strong>{email}</strong>

                        <form onSubmit={handleVerifyOtp}>

                            <input
                                type="text"
                                placeholder="Enter 6-digit OTP"
                                value={otp}
                                onChange={(e) => {
                                    setOtp(e.target.value.replace(/\D/g, '').slice(0, 6));
                                    setMessage('');
                                    setMessageType('');
                                }}
                                maxLength="6"
                                inputMode="numeric"
                                required
                            />

                            <button type="submit" disabled={loading}>
                                {loading ? 'Verifying...' : 'Verify OTP'}
                            </button>

                        </form>

                        {/* Resend OTP */}

                        <div style={{
                            marginTop: '20px',
                            textAlign: 'center'
                        }}>

                            {countdown > 0 ? (

                                <p style={{
                                    fontSize: '14px',
                                    color: '#64748b'
                                }}>
                                    Resend OTP available in <strong>{countdown}s</strong>
                                </p>

                            ) : (

                                <button
                                    type="button"
                                    onClick={handleResendOtp}
                                    disabled={loading}
                                    style={{
                                        background: '#2563eb',
                                        color: 'white',
                                        cursor: loading ? 'not-allowed' : 'pointer'
                                    }}
                                >
                                    {loading ? 'Sending...' : 'Resend OTP'}
                                </button>

                            )}

                        </div>

                        {/* Back to Registration */}

                        <button
                            type="button"
                            disabled={loading}
                            onClick={() => {
                                setOtpStep(false);
                                setOtp('');
                                setMessage('');
                                setMessageType('');
                                setCountdown(0);
                            }}
                            style={{
                                marginTop: '10px',
                                background: '#eee',
                                color: '#333'
                            }}
                        >
                            Back to Registration
                        </button>

                    </>

                )}

                {message && otpStep && (

                    <p style={{
                        color: messageType === 'success'
                            ? '#16a34a'
                            : '#dc2626'
                    }}>
                        {message}
                    </p>

                )}

                <p>
                    Already have an account?{' '}
                    <Link to="/login">Login Here</Link>
                </p>

            </div>

        </div>
    );
}

export default Register;
