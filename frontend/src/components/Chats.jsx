import {useState, useEffect} from "react";
import {Link, useNavigate, useParams} from "react-router-dom";
import * as apiService from "../services/apiServices.js";
import styles from "../components/styles/Chats.module.css"

function Chats() {
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");
    const [swapRequests, setSwapRequests] = useState("");
    const currentUser = JSON.parse(localStorage.getItem("currentUser"));
    const token = localStorage.getItem("token");
    const navigate = useNavigate();

    // triggered when an id is given
    useEffect(() => {
        fetchSwapRequests();
    }, [currentUser.id]);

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

    const fetchSwapRequests = async () => {
        console.log("Fetch swap requests: ", currentUser.id);
        const data = await apiService.getSwapRequests(token, currentUser.id);
        console.log("Fetch Swap Requests: ", data);
        setSwapRequests(data);
    };

    const handleLogout = () => {
        localStorage.removeItem("token");
        navigate("/");
    }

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
                        <h3>Ongoing Sessions</h3>
                        <div className={styles.chats}>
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
                                            <img src="/exchange.png" alt="exchange icon" className={styles.skillIcon}/>
                                            <span>{item.requested_skill}</span>
                                            <strong>{item.requested_username}</strong>
                                        </div>
                                    </div>
                                </Link>
                            ))}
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

export default Chats;