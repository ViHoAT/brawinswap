import {Link, useNavigate} from "react-router-dom";
import {useState, useEffect} from "react";
import * as apiService from "../services/apiServices.js";
import "../components/styles/style.css"
import styles from "./styles/StartPage.module.css"

function StartPage() {

    const navigate = useNavigate();

    const navigateLogin = async () => {

        navigate(`/login`);

    }

    const navigateSignup = async () => {

        navigate(`/signup`);
    }

    return (
        <div className={styles.bodyStyle}>
            <div className={styles.centerCard}>
                <h1>BrainSwap</h1>
                <div className={styles.group}>
                    <button onClick={navigateLogin}>Login</button>
                    <button onClick={navigateSignup}>Sign Up</button>
                </div>

            </div>
        </div>

    );
}

export default StartPage;