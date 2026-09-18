import { useState } from "react";
import api from "../serwisy/api";

function Rejestracja() {
    const [nazwaUzytkownika, setNazwaUzytkownika] = useState("");
    const [email, setEmail] = useState("");
    const [haslo, setHaslo] = useState("");
    const [imie, setImie] = useState("");
    const [nazwisko, setNazwisko] = useState("");

    const obsluzRejestracje = async (e) => {
        e.preventDefault();

        const dane = {
            nazwaUzytkownika,
            email,
            haslo,
            imie,
            nazwisko
        };

        try {
            const odpowiedz = await api.post(
                "/uzytkownicy/rejestracja",
                dane
            );

            console.log("Użytkownik został utworzony:", odpowiedz.data);
        } catch (blad) {
            console.error("Błąd podczas rejestracji:", blad);
        }
    };

    return (
        <div>
            <h1>Rejestracja</h1>

            <form onSubmit={obsluzRejestracje}>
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
                    <label htmlFor="email">
                        Email
                    </label>
                    <input
                        type="email"
                        id="email"
                        name="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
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

                <div>
                    <label htmlFor="imie">
                        Imię
                    </label>
                    <input
                        type="text"
                        id="imie"
                        name="imie"
                        value={imie}
                        onChange={(e) => setImie(e.target.value)}
                    />
                </div>

                <div>
                    <label htmlFor="nazwisko">
                        Nazwisko
                    </label>
                    <input
                        type="text"
                        id="nazwisko"
                        name="nazwisko"
                        value={nazwisko}
                        onChange={(e) => setNazwisko(e.target.value)}
                    />
                </div>

                <button type="submit">
                    Zarejestruj się
                </button>
            </form>
        </div>
    );
}

export default Rejestracja;