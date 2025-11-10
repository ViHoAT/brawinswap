const express = require("express");
const router = express.Router();
const userController = require("../controllers/userController");
const userModel = require("../models/userModel");
const authenticationService = require("../services/authentication");


router.get("/", userController.getUsers);
router.post("/create", userController.createUser)
router.post("/login", userController.handleLogin)

router.use(authenticationService.authenticateJWT);

router.post("/find", userController.findSkillMatch)
router.post("/schedule", userController.scheduleMeeting)
router.route("/chats")
    .get((req, res, next) => {

    })
    .post((req, res, next) => {
        userController.getSwapRequests(req, res, next)
    })

router.route("/chats/:id")
    .get((req, res, next) => {
        userController.getMessageBySessionId(req, res, next);
    })
    .post((req, res, next) => {
        userController.createChatMessage(req, res, next)

    })
router.get("/:id", userController.getUser);
router.put("/:id/edit", userController.editUser)
router.delete("/:id/delete", userController.deleteUser)

router.get("/requests/:id", userController.getSwapRequests)
router.post("/requests/accept", userController.acceptRequest)
router.post("/requests/decline", userController.declineRequest)

module.exports = router;