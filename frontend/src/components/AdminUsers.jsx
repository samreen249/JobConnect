
import { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

function AdminUsers() {

    const [users, setUsers] = useState([]);
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');
    const [updatingUserId, setUpdatingUserId] = useState(null);
    const [deletingUserId, setDeletingUserId] = useState(null);

    const token = localStorage.getItem('token');

    // Load all users
    useEffect(() => {

        const fetchUsers = async () => {

            if (!token) {
                setError('Please login as Admin.');
                setLoading(false);
                return;
            }

            try {

                const response = await axios.get(
                    'http://https://jobconnect-fvcb.onrender.com/api/users',
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                setUsers(response.data);

            } catch (err) {

                setError(
                    err.response?.status === 403
                        ? 'Access denied. Only Admin can view users.'
                        : 'Unable to load users. Please try again.'
                );

            } finally {
                setLoading(false);
            }
        };

        fetchUsers();

    }, [token]);

    // Search users
    const filteredUsers = users.filter((user) => {

        const searchText = search.toLowerCase();

        return (
            user.fullName?.toLowerCase().includes(searchText) ||
            user.email?.toLowerCase().includes(searchText)
        );

    });

    // Change selected role
    const handleRoleChange = (userId, newRole) => {

        setUsers(previousUsers =>
            previousUsers.map(user =>
                user.userId === userId
                    ? { ...user, selectedRole: newRole }
                    : user
            )
        );

    };

    // Update user role
    const handleUpdateRole = async (user) => {

        const newRole = user.selectedRole || user.userRole;

        if (newRole === user.userRole) {
            setMessage('No role changes were made.');
            return;
        }

        const confirmUpdate = window.confirm(
            `Are you sure you want to change ${user.fullName}'s role to ${newRole}?`
        );

        if (!confirmUpdate) return;

        setUpdatingUserId(user.userId);
        setMessage('');
        setError('');

        try {

            const response = await axios.put(
                `http://https://jobconnect-fvcb.onrender.com/api/users/${user.userId}/role`,
                { userRole: newRole },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setUsers(previousUsers =>
                previousUsers.map(item =>
                    item.userId === user.userId
                        ? {
                            ...item,
                            userRole: response.data.userRole,
                            selectedRole: response.data.userRole
                        }
                        : item
                )
            );

            setMessage(response.data.message || 'User role updated successfully.');

        } catch (err) {

            setError(
                err.response?.data?.message ||
                'Unable to update user role.'
            );

        } finally {
            setUpdatingUserId(null);
        }

    };

    // Delete user
    const handleDeleteUser = async (user) => {

        const confirmDelete = window.confirm(
            `Are you sure you want to permanently delete ${user.fullName} (${user.email})?`
        );

        if (!confirmDelete) return;

        setDeletingUserId(user.userId);
        setMessage('');
        setError('');

        try {

            const response = await axios.delete(
                `http://https://jobconnect-fvcb.onrender.com/api/users/${user.userId}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setUsers(previousUsers =>
                previousUsers.filter(
                    item => item.userId !== user.userId
                )
            );

            setMessage(response.data.message || 'User deleted successfully.');

        } catch (err) {

            setError(
                err.response?.data?.message ||
                (err.response?.status === 409
                    ? 'Cannot delete this user because related records exist.'
                    : 'Unable to delete user. Please try again.')
            );

        } finally {
            setDeletingUserId(null);
        }

    };

    return (

        <div className="admin-users-container">

            <h2>Admin - User Management</h2>

            <p className="admin-users-total">
                Total Registered Users: {users.length}
            </p>

            <input
                className="admin-users-search"
                type="text"
                placeholder="Search by name or email"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
            />

            {loading && <p>Loading users...</p>}

            {error && (
                <p className="admin-users-error">
                    {error}
                </p>
            )}

            {message && (
                <p className="admin-users-message">
                    {message}
                </p>
            )}

            {!loading && !error && (

                <div className="users-table-container">

                    <table className="admin-users-table">

                        <thead>
                            <tr>
                                <th>User ID</th>
                                <th>Full Name</th>
                                <th>Email</th>
                                <th>Current Role</th>
                                <th>Change Role</th>
                                <th>Actions</th>
                            </tr>
                        </thead>

                        <tbody>

                            {filteredUsers.length > 0 ? (

                                filteredUsers.map((user) => (

                                    <tr key={user.userId}>

                                        <td data-label="User ID">
                                            {user.userId}
                                        </td>

                                        <td data-label="Full Name">
                                            {user.fullName}
                                        </td>

                                        <td data-label="Email">
                                            {user.email}
                                        </td>

                                        <td data-label="Current Role">
                                            {user.userRole}
                                        </td>

                                        <td data-label="Change Role">

                                            <select
                                                value={
                                                    user.selectedRole ||
                                                    user.userRole
                                                }
                                                onChange={(e) =>
                                                    handleRoleChange(
                                                        user.userId,
                                                        e.target.value
                                                    )
                                                }
                                                disabled={
                                                    updatingUserId === user.userId ||
                                                    deletingUserId === user.userId
                                                }
                                            >

                                                <option value="JOB_SEEKER">
                                                    JOB_SEEKER
                                                </option>

                                                <option value="ADMIN">
                                                    ADMIN
                                                </option>

                                            </select>

                                        </td>

                                        <td data-label="Actions">

                                            <div className="admin-user-actions">

                                                <button
                                                    type="button"
                                                    className="admin-update-btn"
                                                    onClick={() =>
                                                        handleUpdateRole(user)
                                                    }
                                                    disabled={
                                                        updatingUserId === user.userId ||
                                                        deletingUserId === user.userId
                                                    }
                                                >
                                                    {updatingUserId === user.userId
                                                        ? 'Updating...'
                                                        : 'Update Role'}
                                                </button>

                                                <button
                                                    type="button"
                                                    className="admin-delete-btn"
                                                    onClick={() =>
                                                        handleDeleteUser(user)
                                                    }
                                                    disabled={
                                                        deletingUserId === user.userId ||
                                                        updatingUserId === user.userId
                                                    }
                                                >
                                                    {deletingUserId === user.userId
                                                        ? 'Deleting...'
                                                        : 'Delete'}
                                                </button>

                                            </div>

                                        </td>

                                    </tr>

                                ))

                            ) : (

                                <tr>
                                    <td colSpan="6">
                                        No users found.
                                    </td>
                                </tr>

                            )}

                        </tbody>

                    </table>

                </div>

            )}

            <br />

            <Link to="/">
                Back to Home
            </Link>

        </div>

    );

}

export default AdminUsers;