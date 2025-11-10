import {useState} from "react";
import {useNavigate} from "react-router-dom";
import * as apiService from "../services/apiServices.js";
import styles from "./styles/Access.module.css";

function LoginPage() {
    // useStates to set default values and be able to change them
    const [username, setUsername] = useState("alice");
    const [password, setPassword] = useState("alice123");
    const [error, setError] = useState("");

    // useNavigate to easily navigate to different pages
    const navigate = useNavigate();

    // uses the apiService to login and handles errors/navigation
    const handleLogin = async (event) => {
        event.preventDefault();
        setError("");

        try {
            const data = await apiService.handleLogin(username, password);
            console.log(data);
            localStorage.setItem("token", data.token);
            localStorage.setItem("currentUser", JSON.stringify(data.user));
            console.log(`LoginPage: ${localStorage.getItem("currentUser")}`);
            navigate(`/${data.user.id}`);

        } catch (error) {
            setError(error.message);
            console.error("Login error message: ", error.message);
        }
    }

    return (
        <div className={styles.bodyStyle}>

            <div className={styles.centerCard}>
                <h1>Login</h1>

                {error && <p style={{color: "red"}}>{error}</p>}
                <form onSubmit={handleLogin}>

                    <div className={styles.group}>
                        <label htmlFor="username">Username</label>
                        <input type="username" id="username" value={username}
                               onChange={(e) => setUsername(e.target.value)}
                               required/>
                    </div>


                    <div className={styles.group}>
                        <label htmlFor="password">Password</label>
                        <input type="password" id="password" value={password}
                               onChange={(e) => setPassword(e.target.value)} required/>
                    </div>
                    <div className={styles.group}>
                        <button type="submit">Confirm</button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default LoginPage;