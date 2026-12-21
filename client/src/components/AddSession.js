
import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";

const h = React.createElement;
const API = "http://localhost:5000";

function AddSession() {
    const navigate = useNavigate();
    const { id } = useParams();

    const [subject, setSubject] = useState("");
    const [topic, setTopic] = useState("");
    const [studyDate, setStudyDate] = useState("");
    const [duration, setDuration] = useState("");
    const [reminderTime, setReminderTime] = useState("");
    const [status, setStatus] = useState("Pending");
    const [message, setMessage] = useState("");

    const token = localStorage.getItem("token");

    const headers = {
        "Content-Type": "application/json",
        Authorization: "Bearer " + token
    };

    useEffect(() => {
        if (!token) {
            navigate("/login");
            return;
        }

        if (id) {
            fetch(API + "/sessions/" + id, { headers })
                .then(response => response.json())
                .then(data => {
                    const session = data.session || data;

                    setSubject(session.subject || "");
                    setTopic(session.topic || "");
                    setStudyDate(
                        session.studyDate
                            ? String(session.studyDate).slice(0, 10)
                            : ""
                    );
                    setDuration(session.duration || "");
                    setReminderTime(session.reminderTime || "");
                    setStatus(session.status || "Pending");
                })
                .catch(() => setMessage("Unable to load session"));
        }
    }, [id]);

    const submit = async (e) => {
        e.preventDefault();

        const sessionData = {
            subject,
            topic,
            studyDate,
            duration: Number(duration),
            reminderTime,
            status
        };

        try {
            const response = await fetch(
                id ? API + "/sessions/" + id : API + "/sessions",
                {
                    method: id ? "PUT" : "POST",
                    headers,
                    body: JSON.stringify(sessionData)
                }
            );

            const data = await response.json();

            if (!response.ok) {
                setMessage(data.message || "Unable to save session");
                return;
            }

            navigate("/dashboard");
        } catch (error) {
            setMessage("Cannot connect to server");
        }
    };

    const inputStyle = {
        width: "100%",
        padding: "12px",
        margin: "10px 0",
        background: "#252344",
        color: "white",
        border: "1px solid #6255a5",
        borderRadius: "8px",
        boxSizing: "border-box"
    };

    const labelStyle = {
        display: "block",
        marginTop: "12px",
        color: "#d5ccff"
    };

    return h("div", {
        style: {
            minHeight: "100vh",
            background: "#151329",
            color: "white",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            fontFamily: "Arial",
            padding: "20px"
        }
    },
        h("form", {
            onSubmit: submit,
            style: {
                width: "420px",
                maxWidth: "100%",
                padding: "30px",
                background: "#211e3c",
                borderRadius: "15px"
            }
        },
            h("h2", null, id ? "Edit Study Session" : "Add Study Session"),

            h("label", { style: labelStyle }, "Subject"),
            h("input", {
                style: inputStyle,
                placeholder: "Enter subject",
                value: subject,
                onChange: e => setSubject(e.target.value),
                required: true
            }),

            h("label", { style: labelStyle }, "Topic"),
            h("input", {
                style: inputStyle,
                placeholder: "Enter topic",
                value: topic,
                onChange: e => setTopic(e.target.value),
                required: true
            }),

            h("label", { style: labelStyle }, "Study Date"),
            h("input", {
                type: "date",
                style: inputStyle,
                value: studyDate,
                onChange: e => setStudyDate(e.target.value),
                required: true
            }),

            h("label", { style: labelStyle }, "Duration (minutes)"),
            h("input", {
                type: "number",
                min: "1",
                style: inputStyle,
                placeholder: "Enter duration",
                value: duration,
                onChange: e => setDuration(e.target.value),
                required: true
            }),

            h("label", { style: labelStyle }, "Reminder Time"),
            h("input", {
                type: "time",
                style: inputStyle,
                value: reminderTime,
                onChange: e => setReminderTime(e.target.value)
            }),

            h("label", { style: labelStyle }, "Status"),
            h("select", {
                style: inputStyle,
                value: status,
                onChange: e => setStatus(e.target.value)
            },
                h("option", { value: "Pending" }, "Pending"),
                h("option", { value: "Completed" }, "Completed")
            ),

            h("p", null, message),

            h("button", {
                type: "submit",
                style: {
                    width: "100%",
                    padding: "13px",
                    marginTop: "15px",
                    background: "#8064e8",
                    color: "white",
                    border: "none",
                    borderRadius: "8px",
                    cursor: "pointer"
                }
            }, id ? "Update Session" : "Save Session"),

            h("button", {
                type: "button",
                onClick: () => navigate("/dashboard"),
                style: {
                    width: "100%",
                    padding: "12px",
                    marginTop: "10px",
                    background: "#49416e",
                    color: "white",
                    border: "none",
                    borderRadius: "8px",
                    cursor: "pointer"
                }
            }, "Back to Dashboard")
        )
    );
}

export default AddSession;
