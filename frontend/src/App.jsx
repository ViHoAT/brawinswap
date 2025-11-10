import {BrowserRouter as Router, Routes, Route} from "react-router-dom";
import StartPage from "./components/StartPage.jsx";
import LoginPage from "./components/LoginPage.jsx";
import SignUpPage from "./components/SignUpPage.jsx";
import Profile from "./components/Profile.jsx";
import ProfileEditPage from "./components/ProfileEditPage.jsx";
import FindPage from "./components/FindPage.jsx";
import Chats from "./components/Chats.jsx";
import Chat from "./components/Chat.jsx";
import "./App.css";

// import Chat from "./components/Chat.jsx";

function App() {


    return (
        <Router>
            <Routes>
                <Route path="/" element={<StartPage/>}/>
                <Route path="/login" element={<LoginPage/>}/>
                <Route path="/signup" element={<SignUpPage/>}/>
                <Route path="/find" element={<FindPage/>}/>
                <Route path="/:id" element={<Profile/>}/>
                <Route path="/:id/edit" element={<ProfileEditPage/>}/>
                <Route path="/chats" element={<Chats/>}/>
                <Route path="/chats/:session_id" element={<Chat/>}/>
            </Routes>
        </Router>

    )
}

export default App
