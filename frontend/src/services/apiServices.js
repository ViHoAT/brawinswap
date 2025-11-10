// const API_URL = `https://cc241038-10764.node.fhstp.cc`
const API_URL = `http://localhost:3000`

//region Login/SignUp
export const handleLogin = async (username, password) => {

    const response = await fetch(`${API_URL}/api/users/login`, {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({
            username,
            password
        }),
    });

    console.log(`apiservice: ${username} ${password}`);

    if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Login failed");
    }

    return await response.json();
}

export const createUser = async (user) => {
    const response = await fetch(`${API_URL}/api/users/create`, {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify(user),
    });

    if (!response.ok) {
        throw new Error("Failed to create user");
    }

    return await response.json();
};
//endregion

export const getUser = async (token, id) => {
    const response = await fetch(`${API_URL}/api/users/${id}`, {
        method: "GET",
        headers: {"Content-Type": "application/json", "Authorization": `Bearer ${token}`},
    });

    if (!response.ok) {
        throw new Error("Failed to fetch user");
    }

    return await response.json();
};

export const getUsers = async (token) => {
    const response = await fetch(`${API_URL}/api/users`, {
        method: "GET",
        headers: {"Content-Type": "application/json", "Authorization": `Bearer ${token}`},
    });

    if (!response.ok) {
        throw new Error("Failed to fetch users");
    }

    return await response.json();
};

export const editUser = async (token, id, username, password, email, teaches, learns) => {
    const response = await fetch(`http://localhost:3000/api/users/${id}/edit`, {
        method: "PUT",
        headers: {
            "Authorization": `Bearer ${token}`,
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            username,
            email,
            password,
            teaches,
            learns
        })
    });

    if (!response.ok) {
        throw new Error("Failed to update user");
    }
    return await response.json();
}

export const deleteUser = async (token, id) => {
    const response = await fetch(`${API_URL}/api/users/${id}/delete`, {
        method: "DELETE",
        headers: {
            "Authorization": `Bearer ${token}`
        },
    });

    if (!response.ok) {
        throw new Error("Failed to delete user");
    }
    return await response.json();
}

export const findSkillMatch = async (token, currentUserId) => {
    const response = await fetch(`${API_URL}/api/users/find`, {
        method: "POST",
        headers: {"Content-Type": "application/json", "Authorization": `Bearer ${token}`},
        body: JSON.stringify({id: currentUserId})
    });

    if (!response.ok) {
        throw new Error("Failed to find skill match");
    }
    return await response.json();
}

export const handleScheduleMeeting = async (token, requesterId, requestedId, offeredSkillId, requestedSkillId, sessionStart, message) => {
    const response = await fetch(`${API_URL}/api/users/schedule`, {
        method: "POST",

        headers: {"Content-Type": "application/json", "Authorization": `Bearer ${token}`},
        body: JSON.stringify({
            requesterId,
            requestedId,
            offeredSkillId,
            requestedSkillId,
            sessionStart,
            message
        }),
    });

    if (!response.ok) {
        throw new Error("Failed to schedule meeting");
    }
    return await response.json();
}

export const getSwapRequests = async (token, currentUserId) => {
    const response = await fetch(`${API_URL}/api/users/chats`, {
        method: "POST",
        headers: {
            "Authorization": `Bearer ${token}`,
            "Content-Type": "application/json"
        },
        body: JSON.stringify({id: currentUserId})
    });
    console.log("swaprequest id: ", currentUserId);
    if (!response.ok) {
        throw new Error("Failed to find swap requests");
    }
    return await response.json();
}
export const acceptRequest = async (token, swap_request_id) => {
    const response = await fetch(`${API_URL}/api/users/requests/accept`, {
        method: "POST",
        headers: {
            "Authorization": `Bearer ${token}`,
            "Content-Type": "application/json"
        },
        body: JSON.stringify({id: swap_request_id})
    });

    if (!response.ok) {
        throw new Error("Failed to accept request");
    }
    return await response.json();
};

export const declineRequest = async (token, swap_request_id) => {
    const response = await fetch(`${API_URL}/api/users/requests/decline`, {
        method: "POST",
        headers: {
            "Authorization": `Bearer ${token}`,
            "Content-Type": "application/json"
        },
        body: JSON.stringify({id: swap_request_id})
    });

    if (!response.ok) {
        throw new Error("Failed to decline request");
    }
    return await response.json();
};

export const sendChatMessage = async (token, session_id, sender_id, message) => {
    const response = await fetch(`${API_URL}/api/users/chats/${session_id}`, {
        method: "POST",
        headers: {
            "Authorization": `Bearer ${token}`,
            "Content-Type": "application/json"
        },
        body: JSON.stringify({sender_id, message})

    });

    if (!response.ok) {
        throw new Error("Failed to send chat message");
    }

    return await response.json();
};

export const getChatMessages = async (token, session_id) => {
    const response = await fetch(`${API_URL}/api/users/chats/${session_id}`, {
        method: "GET",
        headers: {
            "Authorization": `Bearer ${token}`
        }
    });

    if (!response.ok) {
        throw new Error("Failed to fetch chat messages");
    }

    return await response.json();
};
