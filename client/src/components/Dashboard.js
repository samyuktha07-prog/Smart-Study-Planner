
import React, { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";

const h = React.createElement;
const API = "http://localhost:5000";

function Dashboard() {
    const navigate = useNavigate();
    const [sessions, setSessions] = useState([]);
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(true);

    const token = localStorage.getItem("token");

    const headers = {
        "Content-Type": "application/json",
        Authorization: "Bearer " + token
    };

    const loadSessions = async () => {
        try {
            const response = await fetch(API + "/sessions", {
                headers
            });

            if (response.status === 401 || response.status === 403) {
                localStorage.removeItem("token");
                navigate("/login");
                return;
            }

            const data = await response.json();

            if (!response.ok) {
                setMessage(data.message || "Unable to load sessions");
                return;
            }

            setSessions(Array.isArray(data) ? data : data.sessions || []);
        } catch (error) {
            setMessage("Cannot connect to server");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (!token) {
            navigate("/login");
            return;
        }

        loadSessions();
    }, []);

    const updateStatus = async (session) => {
        try {
            const response = await fetch(
                API + "/sessions/" + session._id,
                {
                    method: "PUT",
                    headers,
                    body: JSON.stringify({
                        ...session,
                        status: session.status === "Completed"
                            ? "Pending"
                            : "Completed"
                    })
                }
            );

            if (!response.ok) {
                setMessage("Unable to update session");
                return;
            }

            loadSessions();
        } catch (error) {
            setMessage("Update failed");
        }
    };

    const deleteSession = async (id) => {
        if (!window.confirm("Delete this study session?")) return;

        try {
            const response = await fetch(API + "/sessions/" + id, {
                method: "DELETE",
                headers
            });

            if (!response.ok) {
                setMessage("Unable to delete session");
                return;
            }

            loadSessions();
        } catch (error) {
            setMessage("Delete failed");
        }
    };

    const logout = () => {
        localStorage.removeItem("token");
        navigate("/login");
    };

    const completed = sessions.filter(
        s => s.status === "Completed"
    ).length;

    const totalMinutes = sessions.reduce(
        (sum, s) => sum + Number(s.duration || 0),
        0
    );

    const cardStyle = {
        background: "#252344",
        padding: "20px",
        borderRadius: "12px",
        marginBottom: "15px",
        border: "1px solid #49416e"
    };

    const buttonStyle = {
        padding: "10px 15px",
        border: "none",
        borderRadius: "7px",
        cursor: "pointer",
        margin: "5px"
    };

    return h("div", {
        style: {
            minHeight: "100vh",
            background: "#151329",
            color: "#ffffff",
            padding: "30px",
            fontFamily: "Arial"
        }
    },
        h("header", {
            style: {
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap"
            }
        },
            h("h2", null, "Smart Study Planner"),

            h("div", null,
                h(Link, {
                    to: "/add-session",
                    style: {
                        ...buttonStyle,
                        background: "#8064e8",
                        color: "white",
                        textDecoration: "none"
                    }
                }, "+ Add Session"),

                h("button", {
                    onClick: logout,
                    style: {
                        ...buttonStyle,
                        background: "#d95365",
                        color: "white"
                    }
                }, "Logout")
            )
        ),

        h("h3", null, "Your Study Overview"),

        h("div", {
            style: {
                display: "flex",
                gap: "15px",
                flexWrap: "wrap"
            }
        },
            h("div", { style: { ...cardStyle, flex: "1" } },
                h("h3", null, "Total Sessions"),
                h("h1", null, sessions.length)
            ),

            h("div", { style: { ...cardStyle, flex: "1" } },
                h("h3", null, "Completed"),
                h("h1", null, completed)
            ),

            h("div", { style: { ...cardStyle, flex: "1" } },
                h("h3", null, "Study Minutes"),
                h("h1", null, totalMinutes)
            )
        ),

        h("h2", null, "My Study Sessions"),

        h("p", null, message),

        loading
            ? h("p", null, "Loading sessions...")
            : sessions.length === 0
                ? h("p", null, "No study sessions yet. Add your first session!")
                : sessions.map(session =>
                    h("div", {
                        key: session._id,
                        style: cardStyle
                    },
                        h("h3", null, session.subject),
                        h("p", null, "Topic: " + session.topic),
                        h("p", null, "Date: " + session.studyDate),
                        h("p", null, "Duration: " + session.duration + " minutes"),
                        h("p", null, "Reminder: " + (session.reminderTime || "Not set")),
                        h("p", null, "Status: " + session.status),

                        h("button", {
                            onClick: () => updateStatus(session),
                            style: {
                                ...buttonStyle,
                                background: "#238b75",
                                color: "white"
                            }
                        }, session.status === "Completed"
                            ? "Mark Pending"
                            : "Mark Completed"),

                        h(Link, {
                            to: "/edit-session/" + session._id,
                            style: {
                                ...buttonStyle,
                                background: "#8064e8",
                                color: "white",
                                textDecoration: "none",
                                display: "inline-block"
                            }
                        }, "Edit"),

                        h("button", {
                            onClick: () => deleteSession(session._id),
                            style: {
                                ...buttonStyle,
                                background: "#d95365",
                                color: "white"
                            }
                        }, "Delete")
                    )
                )
    );
}

export default Dashboard;
