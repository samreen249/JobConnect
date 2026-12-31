
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';

function ForgotPassword() {

    const navigate = useNavigate();

    const [email, setEmail] = useState('');
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {

        e.preventDefault();

        setMessage('');

        const cleanedEmail = email.trim().toLowerCase();

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!cleanedEmail) {
            setMessage('Please enter your email address.');
            return;
        }

        if (!emailPattern.test(cleanedEmail)) {
            setMessage('Please enter a valid email address.');
            return;
        }

        try {

            setLoading(true);

            const response = await axios.post(
                'http://https://jobconnect-fvcb.onrender.com/api/auth/password/forgot',
                {
                    email: cleanedEmail
                }
            );

            setMessage(
                response.data.message ||
                'If your account exists, an OTP has been sent to your email.'
            );

            navigate('/verify-otp', {
                state: {
                    email: cleanedEmail
                }
            });

        } catch (error) {

            console.error('Forgot password error:', error);

            setMessage(
                error.response?.data?.message ||
                'Unable to send OTP. Please try again.'
            );

        } finally {

            setLoading(false);

        }
    };

    return (

        <div className="auth-container">

            <div className="auth-card">

                <h2>Forgot Password?</h2>

                <p>
                    Enter your registered email address.
                    We will send you a 6-digit OTP.
                </p>

                <form onSubmit={handleSubmit}>

                    <input
                        type="email"
                        placeholder="Enter Registered Email"
                        value={email}
                        onChange={(e) => {
                            setEmail(e.target.value);
                            setMessage('');
                        }}
                        required
                        disabled={loading}
                    />

                    <button
                        type="submit"
                        disabled={loading}
                        style={{
                            opacity: loading ? 0.7 : 1,
                            cursor: loading ? 'not-allowed' : 'pointer'
                        }}
                    >
                        {loading ? 'Sending OTP...' : 'Send OTP'}
                    </button>

                </form>

                {message && (
                    <p style={{
                        color: 'red',
                        textAlign: 'center',
                        marginTop: '12px'
                    }}>
                        {message}
                    </p>
                )}

                <p>
                    Remember your password?{' '}
                    <Link to="/login">
                        Back to Login
                    </Link>
                </p>

            </div>

        </div>

    );

}

export default ForgotPassword;
