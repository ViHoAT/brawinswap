import {useState, useEffect} from "react";
import Calendar from "react-calendar";
import {Link, useNavigate, useParams} from "react-router-dom";
import * as apiService from "../services/apiServices.js";
import styles from "./styles/Profile.module.css";
import "./styles/CalendarStyles.css"

function Profile() {
    // useStates to set default values and be able to change them
    const {id} = useParams();
    const [user, setUser] = useState({});
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");

    const [sessionStart, setSessionStart] = useState(() => {
        const now = new Date();
        return now.toISOString().split("T")[0];
    });
    const [selectedTeach, setSelectedTeach] = useState("");
    const [selectedLearn, setSelectedLearn] = useState("");
    const [message, setMessage] = useState("");
    const [swapRequests, setSwapRequests] = useState("");
    const currentUser = JSON.parse(localStorage.getItem("currentUser"));
    const isOwner = currentUser.id === user.id;

    const token = localStorage.getItem("token");


    // useNavigate to easily navigate to different pages
    const navigate = useNavigate();

    // uses apiService to fetch a user by given id
    const fetchUser = async () => {
        setIsLoading(true);
        setError("");

        try {
            const data = await apiService.getUser(token, id);
            console.log(data);
            setUser(data);


        } catch (error) {
            setError(error.message);
            console.error("Fetch error message: ", error.message);

        } finally {
            setIsLoading(false);
        }
    }

    // triggered when an id is given
    useEffect(() => {
        fetchUser();
        fetchSwapRequests();

    }, [id]);

    useEffect(() => {
        if (currentUser?.teaches?.length > 0) {
            setSelectedTeach(currentUser.teaches[0].id); // default to first
        }
    }, [currentUser]);

    useEffect(() => {
        if (user?.teaches?.length > 0) {
            setSelectedLearn(user.teaches[0].id); // default to first
        }
    }, [user]);

    // uses the apiService to delete the user with the given id
    const handleDelete = async () => {
        setIsLoading(true);
        setError("");

        try {
            const confirmed = confirm('Are you sure you want to delete this user?');
            if (!confirmed) return;
            console.log("Current User:", localStorage.getItem("userId"));
            const data = await apiService.deleteUser(token, id);
            navigate(`/`);

        } catch (error) {
            setError(error.message);
            console.error("Fetch error message: ", error.message);
        } finally {
            setIsLoading(false);
        }
    }

    const navigateEdit = async () => {

        navigate(`/${id}/edit`);

    }

    const handleAcceptRequest = async (requestId) => {
        const data = await apiService.acceptRequest(localStorage.getItem("token"), requestId);
        await fetchSwapRequests();
    }

    const handleDeclineRequest = async (requestId) => {
        console.log(requestId);
        const data = await apiService.declineRequest(localStorage.getItem("token"), requestId);
        await fetchSwapRequests();

    }

    const handleScheduleMeeting = async () => {
        console.log(`Profile: teach:${selectedTeach}, learn:${selectedLearn}`);
        const data = await apiService.handleScheduleMeeting(token, currentUser.id, user.id, selectedTeach, selectedLearn, sessionStart, message);
    };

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
                            <img src="/profile.jpg" alt="link to personal profile"/>
                        </Link>
                    </nav>

                    <div className={styles.profile}>
                        <img className={styles.profileImage} src="/profile.jpg" alt="Profile picture"/>
                        <div className={styles.profileLayout}>
                            <div className={styles.profileName}>
                                <h1>{user.username}</h1>
                            </div>
                            {isOwner && (
                                <div className={styles.crudButtonsContainer}>
                                    <button className={styles.crudButtons} onClick={handleDelete} type="submit">Delete
                                    </button>
                                    <button className={styles.crudButtons} onClick={navigateEdit} type="submit">Edit
                                    </button>
                                </div>
                            )}

                            <div className={styles.skills}>
                                <div className={styles.card}>
                                    <h2>Teaches</h2> {(user.teaches || []).map(skill =>
                                    <span key={skill.id} className={styles.tag}>{skill.name}</span>)}
                                </div>

                                <div className={styles.card}>
                                    <h2>Learns</h2> {(user.learns || []).map(skill =>
                                    <span key={skill.id} className={styles.tag}>{skill.name}</span>)}
                                </div>
                            </div>
                        </div>


                    </div>
                    
                    {!(isOwner) &&
                        <div className={styles.calendarMenu}>
                            <Calendar
                                onChange={(value) => {
                                    const formattedDate = value.toISOString().split("T")[0]; //'YYYY-MM-DD'
                                    setSessionStart(formattedDate);
                                }}
                                value={new Date(sessionStart)}
                            />

                            <div className={styles.calenderSelection}>
                                <div className={styles.group}>
                                    <label htmlFor="username">
                                        Username:

                                    </label>
                                    <input type="text" id="username"
                                           value={JSON.parse(localStorage.getItem("currentUser"))?.username || ""}
                                           readOnly/>
                                </div>

                                <div className={styles.group}>
                                    <label htmlFor="currentUserOffer">
                                        I Offer:
                                    </label>
                                    <select id="currentUserOffer"
                                            onChange={(e) => setSelectedTeach(parseInt(e.target.value))}>
                                        {currentUser.teaches.map(skill => (
                                            <option key={skill.id} value={skill.id}>{skill.name}</option>
                                        ))}
                                    </select>
                                </div>

                                <div className={styles.group}>
                                    <label htmlFor="userOffer">
                                        {user.username} Offer:
                                    </label>
                                    <select id="userOffer" onChange={(e) => setSelectedLearn(parseInt(e.target.value))}>
                                        {user.teaches?.map(skill => (
                                            <option key={skill.id} value={skill.id}>{skill.name}</option>
                                        ))}
                                    </select>
                                </div>

                                <div className={styles.group}>
                                    <label htmlFor="selectedDate">
                                        Selected Date:
                                    </label>
                                    <input id="selectedDate" value={sessionStart} readOnly/>
                                </div>
                                <div className={styles.group}>
                                    <label htmlFor="message">
                                        Message:
                                    </label>
                                    <textarea
                                        id="message"
                                        value={message}
                                        onChange={(e) => setMessage(e.target.value)}
                                    />
                                </div>


                                <button className={styles.crudButtons} onClick={handleScheduleMeeting}>Schedule
                                    Meeting
                                </button>
                            </div>
                        </div>
                    }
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

export default Profile;