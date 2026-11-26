import { useEffect } from "react";

import axios from "axios";

import {
    useNavigate,
    useParams,
} from "react-router-dom";

export default function SharedRedirect() {

    const { id } = useParams();

    const navigate =
        useNavigate();

    useEffect(() => {

        const load = async () => {

            try {

                const res =
                    await axios.get(
                        `https://realtorparth.ca/api/share/${id}`
                    );

                const url =
                    res.data.reportUrl;

                if (!url) return;

                // extract only path + query
                const parsed =
                    new URL(url);

                navigate(
                    parsed.pathname +
                    parsed.search
                );

            } catch (err) {

                console.error(err);

                navigate("/");
            }
        };

        load();

    }, [id, navigate]);

    return (
        <div className="min-h-screen flex items-center justify-center text-[15px]">
            Loading report...
        </div>
    );
}