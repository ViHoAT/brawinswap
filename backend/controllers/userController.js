const userModel = require("../models/userModel");
const authenticationService = require("../services/authentication");

//tells the userModel to call the getUsers function and then render the users page
function getUsers(req, res, next) {
    userModel.getUsers()
        .then(users => res.send(users))
        .catch(err => res.sendStatus(500))
}

function getUser(req, res, next) {
    const id = req.params.id;

    userModel.getUser(id)
        .then(user => res.json(user))
        .catch(err => res.sendStatus(500));
}

function handleLogin(req, res, next) {
    userModel.getUsers()
        .then((users) => {
            authenticationService.authenticateUser(req.body, users, res)
        })
        .catch((err) => {
            res.sendStatus(500)
        })

}

function createUser(req, res, next) {
    console.log("Received user data:", req.body);

    let userData = req.body;
    userModel.createUser(userData)
        .then(userId => res.send(userId))
        .catch(err => {
            console.error("Error inserting user:", err);
            res.sendStatus(500);
        });
}

function editUser(req, res, next) {
    let id = req.params.id
    let userData = req.body;
    userModel.editUser(id, userData)
        .then(users => res.send(users))
        .catch(err => {
            console.error("Error inserting user:", err);
            res.sendStatus(500);
        });
}

function deleteUser(req, res, next) {
    console.log("Received user data:", req.body);

    let id = req.params.id;
    userModel.deleteUser(id)
        .then(users => res.send(users))
        .catch(err => {
            console.error("Error inserting user:", err);
            res.sendStatus(500);
        });
}

function findSkillMatch(req, res, next) {

    const currentUserId = parseInt(req.body.id);

    userModel.findSkillMatch(currentUserId)
        .then(users => res.send(users))
        .catch(err => {
            console.error("Error inserting user:", err);
            res.sendStatus(500);
        });
}

function scheduleMeeting(req, res, next) {

    const data = req.body;
    console.log("Controller:", data);
    userModel.scheduleMeeting(data)
        .then(users => res.send(users))
        .catch(err => {
            console.error("Error scheduling meeting:", err);
            res.sendStatus(500);
        });
}

async function getSwapRequests(req, res, next) {
    const currentUserId = parseInt(req.body.id);
    try {
        const data = {};
        data.receivedRequests = await userModel.getReceivedRequests(currentUserId);
        data.sentRequests = await userModel.getSentRequests(currentUserId);
        data.sessions = await userModel.getSessions(currentUserId);

        res.json(data);
    } catch (err) {
        console.error("Error sending swap requests:", err);
        res.sendStatus(500);
    }
}

async function acceptRequest(req, res, next) {
    console.log("Decline request body:", req.body); // Should be { id: 5 }
    const requestId = parseInt(req.body.id); // ✅ ensure integer

    try {
        const data = await userModel.acceptRequest(requestId);
        res.send(data);
    } catch (err) {
        console.error("Error declining request:", err);
        res.sendStatus(500);
    }
}


async function declineRequest(req, res, next) {
    console.log("Decline request body:", req.body); // Should be { id: 5 }
    const requestId = parseInt(req.body.id); // ✅ ensure integer

    try {
        const data = await userModel.declineRequest(requestId);
        res.send(data);
    } catch (err) {
        console.error("Error declining request:", err);
        res.sendStatus(500);
    }
}

function createChatMessage(req, res, next) {
    const session_id = parseInt(req.params.id); // ✅ from URL
    const {sender_id, message} = req.body;

    if (!session_id || !sender_id || !message) {
        return res.status(400).json({error: "Missing required fields"});
    }

    userModel.createChatMessage(session_id, sender_id, message)
        .then(data => res.status(201).json(data))
        .catch(err => {
            console.error("Error creating chat message:", err);
            res.sendStatus(500);
        });
}

async function getMessageBySessionId(req, res, next) {
    const sessionId = parseInt(req.params.id);

    if (!sessionId) return res.sendStatus(400);

    try {
        const messages = await userModel.getMessagesBySessionId(sessionId);
        res.json(messages);
    } catch (err) {
        console.error("Error fetching messages:", err);
        res.sendStatus(500);
    }
}


module.exports = {
    getUsers,
    getUser,
    createUser,
    editUser,
    deleteUser,
    handleLogin,
    findSkillMatch,
    scheduleMeeting,
    getSwapRequests,
    acceptRequest,
    declineRequest,
    createChatMessage,
    getMessageBySessionId,
}
