import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../serwisy/api";

function Logowanie() {
    const navigate = useNavigate();
    const [nazwaUzytkownika, setNazwaUzytkownika] = useState("");
    const [haslo, setHaslo] = useState("");
    const [komunikat, setKomunikat] = useState("");

    const obsluzLogowanie = async (e) => {
        e.preventDefault();

        const dane = {
            nazwaUzytkownika,
            haslo
        };

        try {
            const odpowiedz = await api.post(
                "/uzytkownicy/logowanie",
                dane
            );

            setKomunikat(odpowiedz.data);
            navigate("/strona-glowna");

        } catch (blad) {
            console.error("Błąd podczas logowania:", blad);

            if (blad.response?.status === 401) {
                setKomunikat("Nieprawidłowa nazwa użytkownika lub hasło.");
            } else {
                setKomunikat("Wystąpił błąd podczas logowania.");
            }
        }
    };

    return (
        <div>
            <h1>Logowanie</h1>

            <form onSubmit={obsluzLogowanie}>
                <div>
                    <label htmlFor="nazwaUzytkownika">
                        Nazwa użytkownika
                    </label>
                    <input
                        type="text"
                        id="nazwaUzytkownika"
                        name="nazwaUzytkownika"
                        value={nazwaUzytkownika}
                        onChange={(e) => setNazwaUzytkownika(e.target.value)}
                    />
                </div>

                <div>
                    <label htmlFor="haslo">
                        Hasło
                    </label>
                    <input
                        type="password"
                        id="haslo"
                        name="haslo"
                        value={haslo}
                        onChange={(e) => setHaslo(e.target.value)}
                    />
                </div>

                <button type="submit">
                    Zaloguj się
                </button>
            </form>

            {komunikat && <p>{komunikat}</p>}
        </div>
    );
}

export default Logowanie;