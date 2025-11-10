import {Link, useNavigate, useParams} from "react-router-dom";
import {useEffect, useState} from "react";
import {getChatMessages, sendChatMessage} from "../services/apiServices";
import styles from "../components/styles/Chat.module.css";
import * as apiService from "../services/apiServices.js";

function Chat() {
    //set starting values and things that are needed
    const {session_id} = useParams();
    const [messages, setMessages] = useState([]);
    const [message, setMessage] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");
    const [swapRequests, setSwapRequests] = useState("");
    const currentUser = JSON.parse(localStorage.getItem("currentUser"));
    const token = localStorage.getItem("token");
    const navigate = useNavigate();


    const handleAcceptRequest = async (requestId) => {
        const data = await apiService.acceptRequest(localStorage.getItem("token"), requestId);
        await fetchSwapRequests();
    }

    const handleDeclineRequest = async (requestId) => {
        console.log(requestId);
        const confirmed = confirm('Are you sure you want to delete this user?');
        if (!confirmed) return;
        const data = await apiService.declineRequest(localStorage.getItem("token"), requestId);
        await fetchSwapRequests();

    }

    //gets all the requests
    const fetchSwapRequests = async () => {
        console.log("Fetch swap requests: ", currentUser.id);
        const data = await apiService.getSwapRequests(token, currentUser.id);
        console.log("Fetch Swap Requests: ", data);
        setSwapRequests(data);
    };

    //gets all the messages for the given session
    const fetchMessages = async () => {
        const token = localStorage.getItem("token");
        const rawData = await getChatMessages(token, session_id);

        //takes the information from the backend and changes it to usable data
        const transformed = rawData.map(msg => ({
            id: msg.id,
            sender_id: msg.sender_id,
            session_id: msg.ccl_session_id,
            message: msg.message,
            senderName: msg.sender_name
        }));

        setMessages(transformed);
    };

    //sends chat messages and also changes it to usable data
    const handleSend = async () => {
        const token = localStorage.getItem("token");

        try {
            const response = await sendChatMessage(token, session_id, currentUser.id, message);
            await fetchMessages();

            const transformed = {
                id: response.id,
                sender_id: response.sender_id,
                session_id: response.ccl_session_id,
                message: response.message,
                senderName: currentUser.username
            };

            setMessages(prev => [...prev, transformed]);
            setMessage("");
        } catch (err) {
            console.error("Send error", err);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem("token");
        navigate("/");
    }

    //useEffects to have things onChange of the parameter
    useEffect(() => {
        fetchMessages();
    }, [session_id]);

    useEffect(() => {
        fetchSwapRequests();
    }, [currentUser.id]);


    if (isLoading) return <div>Loading users...</div>
    if (error) return <div style={{color: "red"}}>{error}</div>

    return (
        <div className={styles.bodyStyle}>
            <div className={styles.container}>
                <div className={styles.mainPanel}>
                    <nav className="navbar">
                        <div className="nav-links">
                            <Link to="/find">Find</Link>
                            <Link to="/chats/">Chats</Link>
                            <button onClick={handleLogout} style={{
                                background: "none",
                                border: "none",
                                padding: 0,
                                font: "inherit",
                                cursor: "pointer"
                            }}>
                                Logout
                            </button>
                        </div>

                        <Link to={`/${currentUser?.id}`} className="profile-pic">
                            <img src="/profile.jpg" alt="Profile"/>
                        </Link>
                    </nav>
                    <div className={styles.chatContainer}>
                        <div className={styles.messages}>
                            {messages.map(msg => (
                                <div
                                    key={msg.id}
                                    className={`${styles.message} ${msg.sender_id === currentUser.id ? styles.sent : styles.received}`}
                                >
                                    {msg.message}
                                </div>
                            ))}
                        </div>

                        <div className={styles.inputContainer}>
                            <input
                                className={styles.inputBox}
                                value={message}
                                onChange={(e) => setMessage(e.target.value)}
                                placeholder="type something..."
                            />
                            <button className={styles.sendButton} onClick={handleSend}>Send</button>
                        </div>
                    </div>
                </div>

                <div className={styles.sidebar}>
                    <div>
                        <h3>Ongoing Sessions</h3>
                        {swapRequests.sessions?.map(item => (
                            <Link
                                to={`/chats/${item.id}`}
                                key={item.id}
                                className={styles.sessionLink}
                            >
                                <div className={styles.sidebarCard}>
                                    <div className={styles.sessionRow}>
                                        <strong>You</strong>
                                        <span>{item.offered_skill}</span>
                                        <img src="/exchange.png"
                                             alt="the skill you exchange for the skill the other person gives you"
                                             className={styles.skillIcon}/>
                                        <span>{item.requested_skill}</span>
                                        <strong>{item.requested_username}</strong>
                                    </div>
                                </div>
                            </Link>
                        ))}


                    </div>

                    <div>
                        <h3>Received Requests</h3>
                        {swapRequests.receivedRequests?.map(item => (
                            <div key={item.id} className={styles.sidebarCard}>

                                <div className={styles.sessionRow}>
                                    <span><strong>You</strong></span>
                                    <span>{item.requested_skill}</span>
                                    <img src="/exchange.png"
                                         alt="the skill you exchange for the skill the other person gives you"
                                         className={styles.skillIcon}/>
                                    <span>{item.offered_skill}</span>
                                    <span><strong>{item.requester_username}</strong></span>
                                </div>
                                <div><p>{item.message}</p></div>
                                <div className={styles.sessionButtons}>
                                    <button onClick={() => handleAcceptRequest(item.id)}>✔️</button>
                                    <button onClick={() => handleDeclineRequest(item.id)}>✖️</button>
                                </div>

                            </div>
                        ))}
                    </div>


                    <div>
                        <h3>Sent Requests</h3>
                        {swapRequests.sentRequests?.map(item => (
                            <div key={item.id} className={styles.sidebarCard}>

                                <div className={styles.sessionRow}>
                                    <span><strong>You</strong></span>
                                    <span>{item.offered_skill}</span>
                                    <img src="/exchange.png"
                                         alt="the skill you exchange for the skill the other person gives you"
                                         className={styles.skillIcon}/>
                                    <span>{item.requested_skill}</span>
                                    <span><strong>{item.requested_username}</strong></span>
                                </div>
                                <div><p>{item.message}</p></div>
                                <div className={styles.sessionButtons}>
                                    <button onClick={() => handleDeclineRequest(item.id)}>✖️</button>
                                </div>

                            </div>
                        ))}
                    </div>

                </div>
            </div>
        </div>
    );
}

export default Chat;
