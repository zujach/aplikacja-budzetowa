import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../serwisy/api";
import "./Rejestracja.css";

function Rejestracja() {
    const navigate = useNavigate();

    const [nazwaUzytkownika, setNazwaUzytkownika] = useState("");
    const [email, setEmail] = useState("");
    const [haslo, setHaslo] = useState("");
    const [imie, setImie] = useState("");
    const [nazwisko, setNazwisko] = useState("");
    const [bladNazwyUzytkownika, setBladNazwyUzytkownika] = useState("");
    const [sprawdzanieNazwy, setSprawdzanieNazwy] = useState(false);
    const [bladEmaila, setBladEmaila] = useState("");
    const [sprawdzanieEmaila, setSprawdzanieEmaila] = useState(false);
    const [bladHasla, setBladHasla] = useState("");
    const [bladImienia, setBladImienia] = useState("");
    const [bladNazwiska, setBladNazwiska] = useState("");


    const obsluzRejestracje = async (e) => {
        e.preventDefault();

        const nazwa = nazwaUzytkownika.trim();
        const adres = email.trim();

        let formularzPoprawny = true;

        if (!nazwa) {
            setBladNazwyUzytkownika("To pole nie może być puste.");
            formularzPoprawny = false;
        } else {
            setBladNazwyUzytkownika("");
        }

        if (!adres) {
            setBladEmaila("To pole nie może być puste.");
            formularzPoprawny = false;
        } else {
            setBladEmaila("");
        }

        if (!imie.trim()) {
            setBladImienia("To pole nie może być puste.");
            formularzPoprawny = false;
        } else {
            setBladImienia("");
        }

        if (!nazwisko.trim()) {
            setBladNazwiska("To pole nie może być puste.");
            formularzPoprawny = false;
        } else {
            setBladNazwiska("");
        }

        if (!haslo.trim()) {
            setBladHasla("To pole nie może być puste.");
            formularzPoprawny = false;
        } else {
            const poprawneHaslo =
                haslo.length >= 8 &&
                /\d/.test(haslo) &&
                /\p{Lu}/u.test(haslo);

            if (!poprawneHaslo) {
                setBladHasla(
                    "Hasło musi mieć co najmniej 8 znaków, jedną cyfrę i jedną wielką literę."
                );
                formularzPoprawny = false;
            } else {
                setBladHasla("");
            }
        }

        if (!formularzPoprawny) {
            return;
        }

        const poprawnyFormat = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(adres);

        if (!poprawnyFormat) {
            setBladEmaila("Wpisz poprawny adres e-mail.");
            return;
        }

        try {
            setSprawdzanieNazwy(true);
            setSprawdzanieEmaila(true);
            setBladNazwyUzytkownika("");
            setBladEmaila("");

            const sprawdzenieNazwy = await api.get(
                "/uzytkownicy/sprawdz-nazwe",
                {
                    params: {
                        nazwaUzytkownika: nazwa
                    }
                }
            );

            if (sprawdzenieNazwy.data === true) {
                setBladNazwyUzytkownika(
                    "Ta nazwa użytkownika jest już zajęta."
                );
                return;
            }

            const sprawdzenieEmaila = await api.get(
                "/uzytkownicy/sprawdz-email",
                {
                    params: {
                        email: adres
                    }
                }
            );

            if (sprawdzenieEmaila.data === true) {
                setBladEmaila(
                    "Ten adres e-mail jest już zajęty."
                );
                return;
            }

            const dane = {
                nazwaUzytkownika: nazwa,
                email: adres,
                haslo,
                imie: imie.trim(),
                nazwisko: nazwisko.trim()
            };

            await api.post(
                "/uzytkownicy/rejestracja",
                dane
            );

            await api.post(
                "/uzytkownicy/logowanie",
                {
                    nazwaUzytkownika: nazwa,
                    haslo
                }
            );

            navigate("/strona-glowna", {
                state: { nowaRejestracja: true }
            });

        } catch (blad) {
            console.error(
                "Błąd podczas rejestracji:",
                blad
            );
        } finally {
            setSprawdzanieNazwy(false);
            setSprawdzanieEmaila(false);
        }
    };


    const sprawdzNazweUzytkownika = async () => {
        const nazwa = nazwaUzytkownika.trim();

        if (!nazwa) {
            setBladNazwyUzytkownika(
                "To pole nie może być puste."
            );
            return;
        }

        setSprawdzanieNazwy(true);
        setBladNazwyUzytkownika("");

        try {
            const odpowiedz = await api.get(
                "/uzytkownicy/sprawdz-nazwe",
                {
                    params: {
                        nazwaUzytkownika: nazwa
                    }
                }
            );

            if (odpowiedz.data === true) {
                setBladNazwyUzytkownika(
                    "Ta nazwa użytkownika jest już zajęta."
                );
            }
        } catch (blad) {
            console.error("Nie udało się sprawdzić nazwy użytkownika:", blad);
            setBladNazwyUzytkownika(
                "Nie udało się sprawdzić dostępności nazwy."
            );
        } finally {
            setSprawdzanieNazwy(false);
        }
    };


    const sprawdzEmail = async () => {
        const adres = email.trim();

        setBladEmaila("");

        if (!adres) {
            setBladEmaila("To pole nie może być puste.");
            return;
        }

        const poprawnyFormat = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(adres);

        if (!poprawnyFormat) {
            setBladEmaila("Wpisz poprawny adres e-mail.");
            return;
        }

        try {
            setSprawdzanieEmaila(true);

            const odpowiedz = await api.get(
                "/uzytkownicy/sprawdz-email",
                {
                    params: {
                        email: adres
                    }
                }
            );

            if (odpowiedz.data === true) {
                setBladEmaila(
                    "Ten adres e-mail jest już zajęty."
                );
            }
        } catch (blad) {
            console.error(
                "Nie udało się sprawdzić adresu e-mail:",
                blad
            );
            setBladEmaila(
                "Nie udało się sprawdzić adresu e-mail."
            );
        } finally {
            setSprawdzanieEmaila(false);
        }
    };

    return (
        <div className="strona-rejestracji">
            <div className="karta-rejestracji">
                <h1>Utwórz konto</h1>
                <p className="opis-rejestracji">
                    Dołącz do nas i zacznij kontrolować swój budżet.
                </p>


                <form
                    className="formularz-rejestracji"
                    onSubmit={obsluzRejestracje}
                >

                    <div>
                        <label htmlFor="nazwaUzytkownika">
                            Nazwa użytkownika
                        </label>
                        <input
                            type="text"
                            id="nazwaUzytkownika"
                            name="nazwaUzytkownika"
                            value={nazwaUzytkownika}
                            onChange={(e) => {
                                setNazwaUzytkownika(e.target.value);
                                setBladNazwyUzytkownika("");
                            }}
                            onBlur={sprawdzNazweUzytkownika}
                        />

                        {sprawdzanieNazwy && (
                            <p className="blad-pola">
                                Sprawdzanie dostępności nazwy...
                            </p>
                        )}

                        {bladNazwyUzytkownika && (
                            <p className="blad-pola">
                                {bladNazwyUzytkownika}
                            </p>
                        )}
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

                    {bladImienia && (
                        <p className="blad-pola">{bladImienia}</p>
                    )}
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

                    {bladNazwiska && (
                        <p className="blad-pola">{bladNazwiska}</p>
                    )}
                </div>

                <div>
                    <label htmlFor="email">E-mail</label>
                    <input
                        type="email"
                        id="email"
                        name="email"
                        value={email}
                        onChange={(e) => {
                            setEmail(e.target.value);
                            setBladEmaila("");
                        }}
                        onBlur={sprawdzEmail}
                    />

                    {sprawdzanieEmaila && (
                        <p className="blad-pola">
                            Sprawdzanie adresu e-mail...
                        </p>
                    )}

                    {bladEmaila && (
                        <p className="blad-pola">
                            {bladEmaila}
                        </p>
                    )}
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
                        onChange={(e) => {
                            setHaslo(e.target.value);
                            setBladHasla("");
                        }}
                    />

                    {bladHasla && (
                        <p className="blad-pola">
                            {bladHasla}
                        </p>
                    )}
                </div>

                <button
                    className="przycisk-rejestracji"
                    type="submit"
                    disabled={sprawdzanieNazwy}
                >
                    {sprawdzanieNazwy
                        ? "Sprawdzanie..."
                        : "Zarejestruj się"}
                </button>
            </form>
        </div>
    </div>
);
}

export default Rejestracja;