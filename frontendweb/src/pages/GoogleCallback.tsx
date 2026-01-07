import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import Loading from "../component/Pages/Loading";

interface GoogleResponse {
    token: string;
    user: {
        role: string;
    };
}

const GoogleCallback: React.FC = () => {
    const navigate = useNavigate();
    const executedRef = useRef(false);

    useEffect(() => {
        if (executedRef.current) return;
        executedRef.current = true;

        const code = new URLSearchParams(window.location.search).get("code");
        if (!code) return;

        axios.post<GoogleResponse>(
            `${import.meta.env.VITE_API_URL}/auth/google/callback`,
            {
                code,
                redirect_uri: import.meta.env.VITE_GOOGLE_REDIRECT_URI,
            }
        )
        .then((res) => {
            localStorage.setItem("token", res.data.token);
            localStorage.setItem("role", res.data.user.role);

            window.location.href = "/";
        })
        .catch(() => navigate("/login"));
    }, [navigate]);

    return <Loading />;
};

export default GoogleCallback;
