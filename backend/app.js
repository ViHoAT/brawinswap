const express = require('express');
const cors = require("cors");
const app = express();
const port = 3000;

app.use(cors({
    origin: ["https://cc241038-10765.node.fhstp.cc", "http://localhost:5173", "http://localhost:5174"]
}));
app.use(express.json());
const db = require('./services/database');
const path = require("path");

const cookieParser = require("cookie-parser");
app.use(cookieParser());

const bodyParser = require('body-parser');
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({extended: true}));

const usersRouter = require("./routes/users");
app.use("/api/users", usersRouter);

app.listen(port, () => {
    console.log(`Example app listening at http://localhost:${port} vinh was here`);
});