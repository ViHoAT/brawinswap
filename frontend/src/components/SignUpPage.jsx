import {useState, useEffect} from "react";
import {Link, useNavigate, useParams} from "react-router-dom";
import * as apiService from "../services/apiServices.js";
import "./styles/Access.module.css";
import styles from "./styles/Access.module.css";

function SignUpPage() {
    // useStates to set default values and be able to change them
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");

    const [user, setUser] = useState({
        username: "",
        password: "",
        email: "",
        teaches: "",
        learns: "",
    });

    // useNavigate to easily navigate to different pages
    const navigate = useNavigate();

    // uses the apiService to create a new user with given credentials
    const handleCreate = async (event) => {
        event.preventDefault();
        setIsLoading(true);
        setError("");

        try {
            const data = await apiService.createUser(user);
            localStorage.setItem("token", data.token);
            console.log("Sending user data:", user);
            console.log(data);

            navigate(`/login`);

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
            <div className={styles.centerCard}>
                <h1>Sign Up</h1>
                <form onSubmit={handleCreate}>
                    <div className={styles.group}>
                        <label htmlFor="username"><strong>Username</strong></label>
                        <input type="text" id="username" onChange={(e) => setUser({...user, username: e.target.value})}
                               required/>
                    </div>

                    <div className={styles.group}>
                        <label htmlFor="password"><strong>Password</strong></label>
                        <input type="password" id="password"
                               onChange={(e) => setUser({...user, password: e.target.value})} required/>
                    </div>

                    <div className={styles.group}>
                        <label htmlFor="email"><strong>Email</strong></label>
                        <input type="email" id="email"
                               onChange={(e) => setUser({...user, email: e.target.value})} required/>

                    </div>

                    <div className={styles.group}>
                        <label htmlFor="teaches"><strong>Teaches</strong></label>
                        <textarea id="teaches" placeholder="cooking, fishing, JavaScript, ..."
                                  onChange={(e) => setUser({...user, teaches: e.target.value})} required></textarea>

                    </div>

                    <div className={styles.group}>
                        <label htmlFor="learns"><strong>Learns</strong></label>
                        <textarea id="learns" placeholder="cooking, fishing, JavaScript, ..."
                                  onChange={(e) => setUser({...user, learns: e.target.value})} required></textarea>

                    </div>

                    <div className={styles.group}>
                        <button type="submit">Confirm</button>
                    </div>

                </form>
            </div>
            
        </div>
    );
}

export default SignUpPage;