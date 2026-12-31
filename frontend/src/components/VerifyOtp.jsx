
import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';

function VerifyOtp() {

    const navigate = useNavigate();
    const location = useLocation();

    const email = location.state?.email || '';

    const [otp, setOtp] = useState('');
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(false);
    const [resending, setResending] = useState(false);
    const [countdown, setCountdown] = useState(60);

    // 60-second countdown
    useEffect(() => {

        if (countdown <= 0) {
            return;
        }

        const timer = setTimeout(() => {
            setCountdown(previous => previous - 1);
        }, 1000);

        return () => clearTimeout(timer);

    }, [countdown]);

    // Verify OTP
    const handleSubmit = async (e) => {

        e.preventDefault();

        setMessage('');

        if (!email) {
            setMessage('Please request an OTP using your email.');
            return;
        }

        if (otp.length !== 6) {
            setMessage('Please enter a valid 6-digit OTP.');
            return;
        }

        try {

            setLoading(true);

            const response = await axios.post(
                'http://https://jobconnect-fvcb.onrender.com/api/auth/password/verify-otp',
                {
                    email,
                    otp
                }
            );

            setMessage(response.data.message || 'OTP verified successfully!');

            navigate('/reset-password', {
                state: {
                    email,
                    otp
                }
            });

        } catch (error) {

            console.error('OTP verification error:', error);

            setMessage(
                error.response?.data?.message ||
                'OTP verification failed. Please try again.'
            );

        } finally {

            setLoading(false);

        }
    };

    // Resend OTP
    const handleResendOtp = async () => {

        if (!email || countdown > 0 || resending) {
            return;
        }

        try {

            setResending(true);
            setMessage('');
            setOtp('');

            await axios.post(
                'http://https://jobconnect-fvcb.onrender.com/api/auth/password/forgot',
                {
                    email
                }
            );

            setMessage('A new OTP has been sent to your email.');

            setCountdown(60);

        } catch (error) {

            console.error('Resend OTP error:', error);

            setMessage(
                error.response?.data?.message ||
                'Unable to resend OTP. Please try again.'
            );

        } finally {

            setResending(false);

        }
    };

    return (

        <div className="auth-container">

            <div className="auth-card">

                <h2>Verify OTP</h2>

                <p>
                    Enter the 6-digit OTP sent to your registered email.
                </p>

                <p style={{ fontSize: '14px', color: '#666' }}>
                    Your OTP is valid for 5 minutes.
                </p>

                {email && (
                    <p>
                        Email: <strong>{email}</strong>
                    </p>
                )}

                {!email && (
                    <p style={{ color: 'red' }}>
                        No email found. Please request a new OTP.
                    </p>
                )}

                <form onSubmit={handleSubmit}>

                    <input
                        type="text"
                        placeholder="Enter 6-digit OTP"
                        value={otp}
                        onChange={(e) => {
                            setOtp(
                                e.target.value.replace(/\D/g, '').slice(0, 6)
                            );
                            setMessage('');
                        }}
                        maxLength={6}
                        inputMode="numeric"
                        pattern="[0-9]{6}"
                        required
                        disabled={loading}
                    />

                    <button
                        type="submit"
                        disabled={loading || resending || !email || otp.length !== 6}
                    >
                        {loading ? 'Verifying...' : 'Verify OTP'}
                    </button>

                </form>

                {message && (
                    <p style={{
                        color: message.toLowerCase().includes('sent') ||
                               message.toLowerCase().includes('success')
                            ? 'green'
                            : 'red',
                        textAlign: 'center',
                        marginTop: '12px'
                    }}>
                        {message}
                    </p>
                )}

                <div style={{
                    textAlign: 'center',
                    marginTop: '20px'
                }}>

                    <p>Didn't receive the OTP?</p>

                    <button
                        type="button"
                        onClick={handleResendOtp}
                        disabled={!email || countdown > 0 || resending || loading}
                        style={{
                            padding: '10px 18px',
                            background: countdown > 0 || resending
                                ? '#9ca3af'
                                : '#2563eb',
                            color: 'white',
                            border: 'none',
                            borderRadius: '6px',
                            cursor: countdown > 0 || resending
                                ? 'not-allowed'
                                : 'pointer'
                        }}
                    >
                        {resending
                            ? 'Sending OTP...'
                            : countdown > 0
                                ? `Resend OTP in ${countdown}s`
                                : 'Resend OTP'
                        }
                    </button>

                </div>

                <p>
                    <Link to="/forgot-password">
                        Change Email Address
                    </Link>
                </p>

                <p>
                    <Link to="/login">
                        Back to Login
                    </Link>
                </p>

            </div>

        </div>

    );

}

export default VerifyOtp;
