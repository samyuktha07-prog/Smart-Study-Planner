
import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

const h = React.createElement;

function Register() {
    const navigate = useNavigate();

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [message, setMessage] = useState("");

    const submit = async (e) => {
        e.preventDefault();

        try {
            const response = await fetch("http://localhost:5000/register", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name, email, password })
            });

            const data = await response.json();

            if (!response.ok) {
                setMessage(data.message || "Registration failed");
                return;
            }

            setMessage("Registration successful!");
            navigate("/login");
        } catch (error) {
            setMessage("Cannot connect to server");
        }
    };

    const inputStyle = {
        width: "100%",
        padding: "12px",
        margin: "10px 0",
        background: "#252344",
        color: "#ffffff",
        border: "1px solid #6255a5",
        borderRadius: "8px",
        boxSizing: "border-box"
    };

    return h("div", {
        style: {
            minHeight: "100vh",
            background: "#151329",
            color: "white",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            fontFamily: "Arial"
        }
    },
        h("form", {
            onSubmit: submit,
            style: {
                width: "350px",
                padding: "30px",
                background: "#211e3c",
                borderRadius: "15px"
            }
        },
            h("h2", null, "Create Account"),
            h("p", null, "Join Smart Study Planner"),

            h("input", {
                placeholder: "Full Name",
                value: name,
                onChange: e => setName(e.target.value),
                required: true,
                style: inputStyle
            }),

            h("input", {
                type: "email",
                placeholder: "Email",
                value: email,
                onChange: e => setEmail(e.target.value),
                required: true,
                style: inputStyle
            }),

            h("input", {
                type: "password",
                placeholder: "Password",
                value: password,
                onChange: e => setPassword(e.target.value),
                required: true,
                style: inputStyle
            }),

            h("button", {
                type: "submit",
                style: {
                    width: "100%",
                    padding: "12px",
                    marginTop: "15px",
                    background: "#8064e8",
                    color: "white",
                    border: "none",
                    borderRadius: "8px",
                    cursor: "pointer"
                }
            }, "Register"),

            h("p", null, message),

            h("p", null,
                "Already registered? ",
                h(Link, {
                    to: "/login",
                    style: { color: "#a994ff" }
                }, "Login")
            )
        )
    );
}

export default Register;
