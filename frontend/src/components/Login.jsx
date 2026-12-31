
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';

function Login() {

    const navigate = useNavigate();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const handleLogin = async (e) => {
        e.preventDefault();

        setMessage('');

        const trimmedEmail = email.trim();

        if (!trimmedEmail || !password) {
            setMessage('Please enter your email and password.');
            return;
        }

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(trimmedEmail)) {
            setMessage('Please enter a valid email address.');
            return;
        }

        if (password.length < 8) {
            setMessage('Password must contain at least 8 characters.');
            return;
        }

        try {
            setLoading(true);

            const response = await axios.post(
                'http://https://jobconnect-fvcb.onrender.com/api/auth/login',
                {
                    email: trimmedEmail,
                    password: password
                }
            );

            localStorage.setItem('token', response.data.token);

            localStorage.setItem(
                'user',
                JSON.stringify({
                    userId: response.data.userId,
                    fullName: response.data.fullName,
                    email: response.data.email,
                    userRole: response.data.userRole
                })
            );

            window.dispatchEvent(new Event('authChanged'));

            setMessage('Login successful!');

            setTimeout(() => {
                navigate('/');
            }, 1000);

        } catch (error) {
            console.error('Login error:', error);

            setMessage(
                error.response?.data?.message ||
                'Invalid email or password. Please try again.'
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
                maxWidth: '400px',
                background: 'white',
                padding: '30px',
                borderRadius: '12px',
                boxShadow: '0 4px 15px rgba(0,0,0,0.1)'
            }}>

                <h2 style={{ textAlign: 'center' }}>
                    Login to JobConnect
                </h2>

                <form onSubmit={handleLogin}>

                    <label>Email</label>

                    <input
                        type="email"
                        value={email}
                        onChange={(e) => {
                            setEmail(e.target.value);
                            setMessage('');
                        }}
                        placeholder="Enter your email"
                        required
                        style={{
                            width: '100%',
                            padding: '12px',
                            margin: '8px 0 18px',
                            boxSizing: 'border-box'
                        }}
                    />

                    <label>Password</label>

                    <div style={{
                        display: 'flex',
                        marginTop: '8px',
                        marginBottom: '15px'
                    }}>

                        <input
                            type={showPassword ? 'text' : 'password'}
                            value={password}
                            onChange={(e) => {
                                setPassword(e.target.value);
                                setMessage('');
                            }}
                            placeholder="Enter your password"
                            required
                            style={{
                                flex: 1,
                                minWidth: 0,
                                padding: '12px',
                                border: '1px solid #ccc',
                                borderRadius: '6px 0 0 6px'
                            }}
                        />

                        <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            style={{
                                padding: '10px',
                                border: '1px solid #ccc',
                                background: '#eee',
                                cursor: 'pointer',
                                borderRadius: '0 6px 6px 0'
                            }}
                        >
                            {showPassword ? 'Hide' : 'Show'}
                        </button>

                    </div>

                    <div style={{
                        textAlign: 'right',
                        marginBottom: '15px'
                    }}>
                        <Link
                            to="/forgot-password"
                            style={{
                                color: '#2563eb',
                                textDecoration: 'none'
                            }}
                        >
                            Forgot Password?
                        </Link>
                    </div>

                    {message && (
                        <p style={{
                            textAlign: 'center',
                            color: message.includes('successful')
                                ? 'green'
                                : 'red'
                        }}>
                            {message}
                        </p>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        style={{
                            width: '100%',
                            padding: '12px',
                            background: loading ? '#93c5fd' : '#2563eb',
                            color: 'white',
                            border: 'none',
                            borderRadius: '6px',
                            cursor: loading ? 'not-allowed' : 'pointer'
                        }}
                    >
                        {loading ? 'Logging in...' : 'Login'}
                    </button>

                </form>

                <p style={{ textAlign: 'center' }}>
                    Don't have an account?{' '}
                    <Link to="/register">Register Here</Link>
                </p>

                <p style={{ textAlign: 'center' }}>
                    <Link to="/">Back to Home</Link>
                </p>

            </div>
        </div>
    );
}

export default Login;
