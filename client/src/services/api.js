
const API_URL = "http://localhost:5000";

const getHeaders = () => ({
    "Content-Type": "application/json",
    Authorization: "Bearer " + localStorage.getItem("token")
});

// Register User
export const registerUser = async (userData) => {
    const response = await fetch(API_URL + "/register", {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify(userData)
    });

    return response.json();
};

// Login User
export const loginUser = async (userData) => {
    const response = await fetch(API_URL + "/login", {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify(userData)
    });

    return response.json();
};

// Get All Sessions
export const getSessions = async () => {
    const response = await fetch(API_URL + "/sessions", {
        headers: getHeaders()
    });

    return response.json();
};

// Add Session
export const addSession = async (sessionData) => {
    const response = await fetch(API_URL + "/sessions", {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify(sessionData)
    });

    return response.json();
};

// Update Session
export const updateSession = async (id, sessionData) => {
    const response = await fetch(API_URL + "/sessions/" + id, {
        method: "PUT",
        headers: getHeaders(),
        body: JSON.stringify(sessionData)
    });

    return response.json();
};

// Delete Session
export const deleteSession = async (id) => {
    const response = await fetch(API_URL + "/sessions/" + id, {
        method: "DELETE",
        headers: getHeaders()
    });

    return response.json();
};
