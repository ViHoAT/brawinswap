import {useState, useEffect} from "react";
import {Link, useNavigate, useParams} from "react-router-dom";
import styles from "./styles/ProfileEdit.module.css";
import * as apiService from "../services/apiServices.js";

function ProfileEditPage() {
    // useParams to get the id from the url
    const {id} = useParams();

    // useStates to set default values and be able to change them
    const [user, setUser] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");
    const navigate = useNavigate();

    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [teaches, setTeaches] = useState("");
    const [learns, setLearns] = useState("");
    const [swapRequests, setSwapRequests] = useState("");
    const currentUser = JSON.parse(localStorage.getItem("currentUser"));
    const isOwner = currentUser.id === user.id;

    const token = localStorage.getItem("token");

    useEffect(() => {
        fetchUser();
        fetchSwapRequests();

    }, [id]);
    // uses apiService to fetch a user by given id
    const fetchUser = async () => {
        setIsLoading(true);
        setError("");

        try {
            const token = localStorage.getItem("token");
            const data = await apiService.getUser(token, id);
            setUser(data);
            console.log(data);

            setUsername(data.username || "");
            setPassword("");
            setEmail(data.email || "");
            setTeaches((data.teaches || []).map(skill => skill.name).join(", "));
            setLearns((data.learns || []).map(skill => skill.name).join(", "));


        } catch (error) {
            setError(error.message);
            console.error("Fetch error message: ", error.message);

        } finally {
            setIsLoading(false);
        }
    }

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

    // uses apiService to change the user credentials with the given information
    const handleUpdate = async (event) => {
        event.preventDefault();
        setIsLoading(true);
        setError("");

        try {
            const token = localStorage.getItem("token");
            const teachesArray = teaches.split(",").map(name => name.trim()).filter(Boolean);
            const learnsArray = learns.split(",").map(name => name.trim()).filter(Boolean);

            const data = await apiService.editUser(token, id, username, password, email, teachesArray, learnsArray);

            navigate(`/${id}`);

        } catch (error) {
            setError(error.message);
            console.error("Fetch error message: ", error.message);
        } finally {
            setIsLoading(false);
        }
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
                    {isOwner && (<form className={styles.profile} onSubmit={handleUpdate}>
                        <img className={styles.profileImage} src="/profile.jpg" alt="Profile Image"/>
                        <div className={styles.profileLayout}>
                            <div className={styles.group}>
                                <label htmlFor="username"><strong>Name:</strong></label>
                                <input type="text" id="username" value={username}
                                       onChange={(e) => setUsername(e.target.value)}
                                       required/>
                            </div>

                            <div className={styles.group}>
                                <label htmlFor="password"><strong>Password:</strong></label>
                                <input type="password" id="password" value={password}
                                       onChange={(e) => setPassword(e.target.value)} required/>

                            </div>

                            <div className={styles.group}>
                                <label htmlFor="email"><strong>Email</strong></label>
                                <input type="email" id="email" value={email}
                                       onChange={(e) => setEmail(e.target.value)} required/>

                            </div>

                            <div className={styles.group}>
                                <label htmlFor="teaches"><strong>Teaches</strong></label>
                                <textarea id="teaches" value={teaches}
                                          onChange={(e) => setTeaches(e.target.value)} required></textarea>

                            </div>

                            <div className={styles.group}>
                                <label htmlFor="learns"><strong>Learns</strong></label>
                                <textarea id="learns" value={learns}
                                          onChange={(e) => setLearns(e.target.value)} required></textarea>

                            </div>
                            <div className={styles.group}>
                                <button type="submit">Change</button>
                            </div>

                        </div>

                    </form>)}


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

export default ProfileEditPage;