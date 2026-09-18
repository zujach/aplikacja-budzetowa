import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import api from "../serwisy/api";

function ChronionaTrasa({ children }) {
    const [sprawdzanie, setSprawdzanie] = useState(true);
    const [zalogowany, setZalogowany] = useState(false);

    useEffect(() => {
        const sprawdzSesje = async () => {
            try {
                await api.get("/uzytkownicy/zalogowany");
                setZalogowany(true);
            } catch (blad) {
                console.error("Brak aktywnej sesji:", blad);
                setZalogowany(false);
            } finally {
                setSprawdzanie(false);
            }
        };

        sprawdzSesje();
    }, []);

    if (sprawdzanie) {
        return <p>Sprawdzanie logowania...</p>;
    }

    if (!zalogowany) {
        return <Navigate to="/logowanie" replace />;
    }

    return children;
}

export default ChronionaTrasa;