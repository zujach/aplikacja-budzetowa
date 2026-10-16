
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../serwisy/api";
import "./Logowanie.css";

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
        <main className="strona-logowania">
            <section className="karta-logowania">
                <h1>Witaj w aplikacji!</h1>
                <p className="opis-logowania">
                    Zaloguj się i miej swoje finanse pod kontrolą.
                </p>

                <form
                    className="formularz-logowania"
                    onSubmit={obsluzLogowanie}
                >
                    <div className="pole-logowania">
                        <label htmlFor="nazwaUzytkownika">
                            Nazwa użytkownika
                        </label>
                        <input
                            type="text"
                            id="nazwaUzytkownika"
                            name="nazwaUzytkownika"
                            autoComplete="username"
                            value={nazwaUzytkownika}
                            onChange={(e) =>
                                setNazwaUzytkownika(e.target.value)
                            }
                            required
                        />
                    </div>

                    <div className="pole-logowania">
                        <label htmlFor="haslo">Hasło</label>
                        <input
                            type="password"
                            id="haslo"
                            name="haslo"
                            autoComplete="current-password"
                            value={haslo}
                            onChange={(e) => setHaslo(e.target.value)}
                            required
                        />
                    </div>

                    {komunikat && (
                        <p className="komunikat-logowania" role="alert">
                            {komunikat}
                        </p>
                    )}

                    <button type="submit" className="przycisk-logowania">
                        Zaloguj się
                    </button>

                    <p className="separator-logowania">lub</p>

                    <button
                        type="button"
                        className="przycisk-rejestracji-logowanie"
                        onClick={() => navigate("/rejestracja")}
                    >
                        Utwórz konto
                    </button>
                </form>

                <p className="stopka-logowania">
                    Twoje finanse. Większa kontrola. Spokojniejsza głowa.
                </p>
            </section>
        </main>
    );
}

export default Logowanie;
