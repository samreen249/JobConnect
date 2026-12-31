
import { useEffect, useState } from "react";

import {
    getMyNotifications,
    getUnreadNotificationCount,
    markNotificationAsRead
} from "../services/jobService";

import "./NotificationPage.css";

function NotificationPage() {

    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // LOAD NOTIFICATIONS
    const loadNotifications = async () => {

        try {

            setLoading(true);
            setError("");

            const [notificationData, countData] = await Promise.all([
                getMyNotifications(),
                getUnreadNotificationCount()
            ]);

            setNotifications(notificationData);
            setUnreadCount(countData.unreadCount);

        } catch (err) {

            console.error("Notification loading error:", err);

            setError("Unable to load notifications. Please try again.");

        } finally {

            setLoading(false);

        }
    };

    useEffect(() => {

        let cancelled = false;

        const initNotifications = async () => {
            try {
                const [notificationData, countData] = await Promise.all([
                    getMyNotifications(),
                    getUnreadNotificationCount()
                ]);

                if (!cancelled) {
                    setNotifications(notificationData);
                    setUnreadCount(countData.unreadCount);
                }
            } catch (err) {
                console.error("Notification loading error:", err);
                if (!cancelled) {
                    setError("Unable to load notifications. Please try again.");
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        };

        initNotifications();

        return () => {
            cancelled = true;
        };

    }, []);

    // MARK NOTIFICATION AS READ
    const handleMarkAsRead = async (notificationId) => {

        try {

            await markNotificationAsRead(notificationId);

            setNotifications((previous) =>
                previous.map((notification) =>
                    notification.notificationId === notificationId
                        ? { ...notification, read: true }
                        : notification
                )
            );

            setUnreadCount((previous) => Math.max(0, previous - 1));

            // REFRESH NAVBAR NOTIFICATION COUNT
            window.dispatchEvent(
                new Event("notificationsUpdated")
            );

        } catch (err) {

            console.error("Error marking notification as read:", err);

            alert("Unable to mark notification as read.");

        }
    };

    // FORMAT DATE
    const formatDate = (date) => {

        if (!date) {
            return "Date unavailable";
        }

        return new Date(date).toLocaleString();

    };

    return (

        <div className="notification-page">

            <div className="notification-header">

                <div>
                    <h1>Notifications</h1>

                    <p>
                        Stay updated about your job applications.
                    </p>
                </div>

                <div className="notification-count">
                    {unreadCount} Unread
                </div>

            </div>

            {loading ? (

                <p className="notification-message">
                    Loading notifications...
                </p>

            ) : error ? (

                <div className="notification-error">

                    <p>{error}</p>

                    <button onClick={loadNotifications}>
                        Try Again
                    </button>

                </div>

            ) : notifications.length === 0 ? (

                <div className="notification-empty">

                    <h2>No Notifications Yet</h2>

                    <p>
                        You will see updates about your job applications here.
                    </p>

                </div>

            ) : (

                <div className="notification-list">

                    {notifications.map((notification) => (

                        <div
                            className={`notification-card ${
                                notification.read ? "read" : "unread"
                            }`}
                            key={notification.notificationId}
                        >

                            <div className="notification-card-content">

                                <div className="notification-message-text">

                                    <span className="notification-dot"></span>

                                    <p>{notification.message}</p>

                                </div>

                                <span className="notification-date">
                                    {formatDate(notification.createdAt)}
                                </span>

                            </div>

                            {!notification.read && (

                                <button
                                    className="mark-read-button"
                                    onClick={() =>
                                        handleMarkAsRead(
                                            notification.notificationId
                                        )
                                    }
                                >
                                    Mark as Read
                                </button>

                            )}

                            {notification.read && (

                                <span className="read-label">
                                    Read
                                </span>

                            )}

                        </div>

                    ))}

                </div>

            )}

        </div>

    );

}

export default NotificationPage;
