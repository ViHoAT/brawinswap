const db = require("../services/database").config;
const bcrypt = require("bcrypt");

//region User CRUD Functions
let getUsers = () => new Promise(async (resolve, reject) => {
    const sql = "SELECT * FROM ccl_users";

    db.query(sql, function (err, result, fields) {
        if (err) {
            reject(err);
        }
        resolve(result);
    });
})

let getUser = (id) => new Promise((resolve, reject) => {
    const sql = `
        SELECT u.id   AS userId,
               u.username,
               u.email,
               us.type,
               s.id   AS skillId,
               s.name AS skillName
        FROM ccl_users u
                 LEFT JOIN ccl_user_skills us ON u.id = us.user_id
                 LEFT JOIN ccl_skills s ON us.skill_id = s.id
        WHERE u.id = ${db.escape(id)};
    `;

    db.query(sql, function (err, results) {
        if (err) {
            return reject(err);
        }

        if (!results.length) {
            return resolve(null);
        }

        const fullUser = {
            id: results[0].userId,
            username: results[0].username,
            email: results[0].email,
            teaches: [],
            learns: []
        };

        results.forEach(row => {
            if (row.type === "teach" && row.skillId && row.skillName) {
                fullUser.teaches.push({id: row.skillId, name: row.skillName});
            } else if (row.type === "learn" && row.skillId && row.skillName) {
                fullUser.learns.push({id: row.skillId, name: row.skillName});
            }
        });

        resolve(fullUser);
    });
});

let createUser = (userData) => new Promise(async (resolve, reject) => {
    userData.password = await bcrypt.hash(userData.password, 10);
    const sql = `INSERT INTO ccl_users (username, password, email)
                 VALUES (${db.escape(userData.username)},
                         ${db.escape(userData.password)},
                         ${db.escape(userData.email)})`;


    db.query(sql, async function (err, result, fields) {
        if (err) {
            reject(err);
        }
        await addToSkills(result.insertId, userData.teaches);
        await addToSkills(result.insertId, userData.learns);
        await addToUserSkills(result.insertId, userData.teaches, userData.learns);
        resolve({id: result.insertId});
    });
})

let deleteUser = (id) => new Promise((resolve, reject) => {
    const sql = `DELETE
                 FROM ccl_users
                 where id = ${db.escape(id)}`

    db.query(sql, function (err, result, fields) {
        if (err) {
            reject(err);
        }
        resolve(result);
    });
})

let editUser = (id, userData) => new Promise(async (resolve, reject) => {
    userData.password = await bcrypt.hash(userData.password, 10);
    const sql = "UPDATE ccl_users SET " +
        "username = " + db.escape(userData.username) +
        ", password = " + db.escape(userData.password) +
        ", email = " + db.escape(userData.email) +
        " WHERE id = " + db.escape(parseInt(id));

    db.query(sql, async function (err, result, fields) {
        if (err) {
            reject(err);
        }

        await deleteUserSkills(id);
        await addToSkills(result.insertId, userData.teaches);
        await addToSkills(result.insertId, userData.learns);
        await addToUserSkills(id, userData.teaches, userData.learns);

        resolve({id: result.insertId});
    });
})

//endregion

let findSkillMatch = (userId) => new Promise(async (resolve, reject) => {
    const sql = `SELECT u.id,
                        u.username,
                        GROUP_CONCAT(CASE WHEN us.type = 'teach' THEN s.name END ORDER BY s.name SEPARATOR ',') AS teaches,
                        GROUP_CONCAT(CASE WHEN us.type = 'learn' THEN s.name END ORDER BY s.name SEPARATOR ',') AS learns
                 FROM ccl_users u
                          JOIN ccl_user_skills us ON u.id = us.user_id
                          JOIN ccl_skills s ON us.skill_id = s.id
                 WHERE u.id IN (SELECT DISTINCT u2.id
                                FROM ccl_users u1
                                         JOIN ccl_user_skills u1_learns
                                              ON u1.id = u1_learns.user_id AND u1_learns.type = 'learn'
                                         JOIN ccl_user_skills u2_teaches
                                              ON u1_learns.skill_id = u2_teaches.skill_id AND u2_teaches.type = 'teach'
                                         JOIN ccl_users u2 ON u2.id = u2_teaches.user_id

                                         JOIN ccl_user_skills u1_teaches
                                              ON u1.id = u1_teaches.user_id AND u1_teaches.type = 'teach'
                                         JOIN ccl_user_skills u2_learns
                                              ON u1_teaches.skill_id = u2_learns.skill_id AND u2_learns.type = 'learn'

                                WHERE u1.id = ${db.escape(userId)}
                                  AND u1.id != u2.id
                     )
                 GROUP BY u.id, u.username
                 ORDER BY u.id;
    `;


    db.query(sql, function (err, result) {
        if (err) {
            return reject(err);
        }
        resolve(result);
    });
});

let scheduleMeeting = (meetingData) => new Promise((resolve, reject) => {
    const {
        requesterId,
        requestedId,
        offeredSkillId,
        requestedSkillId,
        sessionStart,
        message
    } = meetingData;

    const sql = `INSERT INTO ccl_swap_requests
                 (requester_id, requested_id, skill_offered_id, skill_requested_id, sessionStart, message)
                 VALUES (?, ?, ?, ?, ?, ?)`;

    db.query(
        sql,
        [requesterId, requestedId, offeredSkillId, requestedSkillId, sessionStart, message],
        (err, result) => {
            if (err) {
                return reject(err);
            }
            resolve(result);
        }
    );
});

let getSentRequests = (userId) => new Promise((resolve, reject) => {
    const sql = `
        SELECT sr.*,
               u1.username AS requester_username,
               u2.username AS requested_username,
               so.name     AS offered_skill,
               srq.name    AS requested_skill
        FROM ccl_swap_requests sr
                 JOIN ccl_users u1 ON sr.requester_id = u1.id
                 JOIN ccl_users u2 ON sr.requested_id = u2.id
                 JOIN ccl_skills so ON so.id = sr.skill_offered_id
                 JOIN ccl_skills srq ON srq.id = sr.skill_requested_id
        WHERE sr.requester_id = ${db.escape(userId)}
          AND STATUS = "pending"
        ORDER BY sr.id DESC;
    `;

    db.query(sql, function (err, result) {
        if (err) return reject(err);
        resolve(result);
    });
});

let getReceivedRequests = (userId) => new Promise((resolve, reject) => {
    const sql = `
        SELECT sr.*,
               u1.username AS requester_username,
               u2.username AS requested_username,
               so.name     AS offered_skill,
               srq.name    AS requested_skill
        FROM ccl_swap_requests sr
                 JOIN ccl_users u1 ON sr.requester_id = u1.id
                 JOIN ccl_users u2 ON sr.requested_id = u2.id
                 JOIN ccl_skills so ON so.id = sr.skill_offered_id
                 JOIN ccl_skills srq ON srq.id = sr.skill_requested_id
        WHERE sr.requested_id = ${db.escape(userId)}
          AND STATUS = "pending"
        ORDER BY sr.id DESC;
    `;

    db.query(sql, (err, result) => {
        if (err) return reject(err);
        resolve(result);
    });
});


let acceptRequest = (requestId) => new Promise((resolve, reject) => {
    const sql = `UPDATE ccl_swap_requests
                 SET status = 'accepted'
                 WHERE id = ${db.escape(parseInt(requestId))}`;
    db.query(sql, async (err, result) => {
        if (err) return reject(err);

        await createSession(parseInt(requestId))
        resolve(result);
    });
});

let declineRequest = (requestId) => new Promise((resolve, reject) => {
    console.log("user model in backend: ", requestId);
    const sql = `UPDATE ccl_swap_requests
                 SET status = 'declined'
                 WHERE id = ${db.escape(parseInt(requestId))}`;
    db.query(sql, (err, result) => {
        if (err) return reject(err);
        resolve(result);
    });
});

let getSessions = (userId) => new Promise((resolve, reject) => {
    const sql = `
        SELECT s.*,
               sr.requester_id,
               sr.requested_id,
               so.name     AS offered_skill,
               srq.name    AS requested_skill,
               u1.username AS requester_username,
               u2.username AS requested_username
        FROM ccl_sessions s
                 JOIN ccl_swap_requests sr ON s.swap_request_id = sr.id
                 JOIN ccl_skills so ON sr.skill_offered_id = so.id
                 JOIN ccl_skills srq ON sr.skill_requested_id = srq.id
                 JOIN ccl_users u1 ON sr.requester_id = u1.id
                 JOIN ccl_users u2 ON sr.requested_id = u2.id
        WHERE sr.requester_id = ${db.escape(userId)}
           OR sr.requested_id = ${db.escape(userId)}
        ORDER BY s.start_date DESC;
    `;

    db.query(sql, (err, result) => {
        if (err) return reject(err);
        resolve(result);
    });
});

let createChatMessage = (ccl_session_id, sender_id, message) => new Promise((resolve, reject) => {
    const sql = `
        INSERT INTO ccl_chat (ccl_session_id, sender_id, message)
        VALUES (${db.escape(ccl_session_id)}, ${db.escape(sender_id)}, ${db.escape(message)})
    `;

    db.query(sql, (err, result) => {
        if (err) {
            return reject(err);
        }
        resolve({id: result.insertId, ccl_session_id, sender_id, message});
    });
});

let getMessagesBySessionId = (ccl_session_id) => new Promise((resolve, reject) => {
    const sql = `
        SELECT c.id,
               c.ccl_session_id,
               c.sender_id,
               c.message,
               u.username AS sender_name
        FROM ccl_chat c
                 JOIN ccl_users u ON c.sender_id = u.id
        WHERE c.ccl_session_id = ${db.escape(ccl_session_id)}
        ORDER BY c.id ASC
    `;

    db.query(sql, (err, result) => {
        if (err) return reject(err);
        resolve(result);
    });
});

//region Private Functions

let addToUserSkills = (userId, teachSkills, learnSkills) => new Promise(async (resolve, reject) => {
    const teaches = Array.isArray(teachSkills)
        ? teachSkills.map(skill => skill.trim().toLowerCase())
        : (teachSkills ? teachSkills.split(',').map(skill => skill.trim().toLowerCase()) : []);

    const learns = Array.isArray(learnSkills)
        ? learnSkills.map(skill => skill.trim().toLowerCase())
        : (learnSkills ? learnSkills.split(',').map(skill => skill.trim().toLowerCase()) : []);


    try {
        const allSkillNames = [...new Set([...teaches, ...learns])];

        if (allSkillNames.length === 0) return resolve();

        const getSkillIdsQuery = `
            SELECT id, LOWER(name) AS name_lower
            FROM ccl_skills
            WHERE LOWER(name) IN (?)
        `;

        const [skillRows] = await db.promise().query(getSkillIdsQuery, [allSkillNames]);

        const skillNameToId = {};
        skillRows.forEach(row => {
            skillNameToId[row.name_lower] = row.id;
        });

        const missingSkills = allSkillNames.filter(name => !skillNameToId[name]);
        if (missingSkills.length > 0) {
            throw new Error(`The following skills don't exist: ${missingSkills.join(', ')}`);
        }

        const allSkills = [
            ...teaches.map(skillName => [userId, skillNameToId[skillName], "teach"]),
            ...learns.map(skillName => [userId, skillNameToId[skillName], "learn"]),
        ];

        const sql = `INSERT INTO ccl_user_skills (user_id, skill_id, type)
                     VALUES ?`;

        db.query(sql, [allSkills], (err, result) => {
            if (err) {
                return reject(err);
            }
            resolve(result);
        });
    } catch (err) {
        reject(err);
    }
});


let addToSkills = (userId, skillList) => new Promise(async (resolve, reject) => {
    const skills = Array.isArray(skillList)
        ? skillList.map(skill => [skill.trim().toLowerCase()])
        : (skillList ? skillList.split(',').map(skill => [skill.trim().toLowerCase()]) : []);


    const sql = `INSERT
    IGNORE INTO ccl_skills (name) VALUES ?`;


    db.query(sql, [skills], (err, result) => {
        if (err) {
            reject(err);
        }
        resolve(result);
    })
})

let deleteUserSkills = (userId) => new Promise(async (resolve, reject) => {
    const sql = `DELETE
                 FROM ccl_user_skills
                 WHERE user_id = ${db.escape(userId)}`

    db.query(sql, (err, result) => {
        if (err) {
            reject(err);
        }
        resolve(result);
    })
})

let createSession = (swapRequestId) => new Promise(async (resolve, reject) => {
    const id = parseInt(swapRequestId);

    if (isNaN(id)) {
        return reject(new Error("Invalid swap request ID"));
    }

    const getDateSql = `
        SELECT sessionStart AS start_date
        FROM ccl_swap_requests
        WHERE id = ${db.escape(id)}
    `;

    db.query(getDateSql, (err, result) => {
        if (err) return reject(err);
        if (!result.length) return reject(new Error("Swap request not found"));

        const startDate = result[0].start_date;
        const endDate = startDate; // or calculate endDate based on a duration if needed

        const insertSql = `
            INSERT INTO ccl_sessions (swap_request_id, start_date, end_date)
            VALUES (?, ?, ?)
        `;

        db.query(insertSql, [id, startDate, endDate], (err, insertResult) => {
            if (err) return reject(err);
            resolve(insertResult);
        });
    });
});


//endregion

module.exports = {
    getUsers,
    getUser,
    editUser,
    deleteUser,
    createUser,
    findSkillMatch,
    scheduleMeeting,
    getSessions,
    getSentRequests,
    getReceivedRequests,
    acceptRequest,
    declineRequest,
    createChatMessage,
    getMessagesBySessionId,
}