const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
const userModel = require("../models/userModel");
const ACCESS_TOKEN_SECRET = process.env.ACCESS_TOKEN_SECRET;

//checks the given password with the hashed password and looks if they are the same
async function checkPassword(password, hash) {
    let pw = await bcrypt.compare(password, hash);
    return pw;
}

//looks for the user with the given username and then checks if user exists & the passwords are the same if so a token is
// given and redirected to the user page
async function authenticateUser({username, password}, users, res) {
    console.log(`authentication: ${username} ${password}`);

    const user = users.find(u => {
        return u.username === username
    })

    if (user && await checkPassword(password, user.password)) {
        const accessToken = jwt.sign({id: user.id, username: user.username}, ACCESS_TOKEN_SECRET, {expiresIn: "1h"});
        const fullUser = await userModel.getUser(user.id);
        res.send({token: accessToken, user: fullUser});
    } else {
        res.status(401).send({message: "Username or password are incorrect."});
    }


}


function authenticateJWT(req, res, next) {
    const authHeader = req.headers.authorization;

    if (authHeader && authHeader.startsWith("Bearer ")) {
        const token = authHeader.split(" ")[1];

        jwt.verify(token, ACCESS_TOKEN_SECRET, (err, user) => {
            if (err) {
                console.log("JWT verification error:", err);
                return res.sendStatus(403);
            }
            req.user = user;
            next();
        });
    } else {
        console.log("No auth header or malformed");
        res.sendStatus(401);
    }
}

module.exports = {
    authenticateUser,
    authenticateJWT,
}
