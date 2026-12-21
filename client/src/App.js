
import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Register from "./components/Register";
import Login from "./components/Login";
import Dashboard from "./components/Dashboard";
import AddSession from "./components/AddSession";

const h = React.createElement;

function ProtectedRoute({ children }) {
    const token = localStorage.getItem("token");

    return token
        ? children
        : h(Navigate, { to: "/login", replace: true });
}

function App() {
    return h(
        BrowserRouter,
        null,
        h(
            Routes,
            null,

            h(Route, {
                path: "/",
                element: h(Navigate, { to: "/login", replace: true })
            }),

            h(Route, {
                path: "/register",
                element: h(Register)
            }),

            h(Route, {
                path: "/login",
                element: h(Login)
            }),

            h(Route, {
                path: "/dashboard",
                element: h(ProtectedRoute, null, h(Dashboard))
            }),

            h(Route, {
                path: "/add-session",
                element: h(ProtectedRoute, null, h(AddSession))
            }),

            h(Route, {
                path: "/edit-session/:id",
                element: h(ProtectedRoute, null, h(AddSession))
            })
        )
    );
}

export default App;
