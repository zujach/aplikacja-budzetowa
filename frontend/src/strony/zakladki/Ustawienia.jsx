import { useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import api from "../../serwisy/api";
import "./Ustawienia.css";

function Ustawienia() {
    const { motyw, setMotyw } = useOutletContext();

    const [komunikat, setKomunikat] = useState("");

    const [kwotaBudzetu, setKwotaBudzetu] = useState("");
    const [komunikatBudzetu, setKomunikatBudzetu] = useState("");
    const [ladowanieBudzetu, setLadowanieBudzetu] = useState(false);

    const [daneKonta, setDaneKonta] = useState({
        nazwaUzytkownika: "",
        email: "",
        imie: "",
        nazwisko: "",
        obecneHaslo: "",
        noweHaslo: "",
        powtorzHaslo: ""
    });

    const [komunikatKonta, setKomunikatKonta] = useState("");
    const [ladowanieKonta, setLadowanieKonta] = useState(false);

    useEffect(() => {
        const pobierzDane = async () => {
            try {
                const odpowiedz = await api.get("/uzytkownicy/dane-konta");

                setDaneKonta(prev => ({
                    ...prev,
                    nazwaUzytkownika: odpowiedz.data.nazwaUzytkownika || "",
                    email: odpowiedz.data.email || "",
                    imie: odpowiedz.data.imie || "",
                    nazwisko: odpowiedz.data.nazwisko || ""
                }));
            } catch (blad) {
                console.error("Błąd podczas pobierania danych konta:", blad);
                setKomunikatKonta("Nie udało się pobrać danych konta.");
            }
        };

        const pobierzBudzet = async () => {
            try {
                const odpowiedz = await api.get("/budzet/aktualny");
                setKwotaBudzetu(String(odpowiedz.data.kwota));
            } catch (blad) {
                if (blad.response?.status !== 404) {
                    console.error("Błąd podczas pobierania budżetu:", blad);
                }
            }
        };

        pobierzDane();
        pobierzBudzet();
    }, []);

    const zmienMotyw = async (nowyMotyw) => {
        try {
            const odpowiedz = await api.put("/uzytkownicy/motyw", {
                motyw: nowyMotyw
            });

            setMotyw(odpowiedz.data.motyw);
            setKomunikat("Motyw został zapisany.");
        } catch (blad) {
            console.error("Błąd podczas zmiany motywu:", blad);
            setKomunikat("Nie udało się zapisać motywu.");
        }
    };

    const zmienBudzet = async (e) => {
        e.preventDefault();
        setKomunikatBudzetu("");

        const kwota = Number(kwotaBudzetu);

        if (!kwotaBudzetu || !Number.isFinite(kwota) || kwota <= 0) {
            setKomunikatBudzetu("Kwota budżetu musi być większa od 0.");
            return;
        }

        setLadowanieBudzetu(true);

        try {
            const dzisiaj = new Date();

            await api.post("/budzet", {
                kwota,
                miesiac: dzisiaj.getMonth() + 1,
                rok: dzisiaj.getFullYear()
            });

            setKomunikatBudzetu("Budżet został zaktualizowany.");
        } catch (blad) {
            console.error("Błąd podczas zmiany budżetu:", blad);
            setKomunikatBudzetu("Nie udało się zapisać budżetu.");
        } finally {
            setLadowanieBudzetu(false);
        }
    };

    const aktualizujPole = (e) => {
        const { name, value } = e.target;

        setDaneKonta(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const zmienDaneKonta = async (e) => {
        e.preventDefault();
        setKomunikatKonta("");

        if (daneKonta.noweHaslo !== daneKonta.powtorzHaslo) {
            setKomunikatKonta("Nowe hasła nie są identyczne.");
            return;
        }

        if (daneKonta.noweHaslo && !daneKonta.obecneHaslo) {
            setKomunikatKonta("Podaj obecne hasło, aby ustawić nowe.");
            return;
        }

        setLadowanieKonta(true);

        try {
            const odpowiedz = await api.put("/uzytkownicy/dane-konta", {
                nazwaUzytkownika: daneKonta.nazwaUzytkownika,
                email: daneKonta.email,
                imie: daneKonta.imie,
                nazwisko: daneKonta.nazwisko,
                obecneHaslo: daneKonta.obecneHaslo,
                noweHaslo: daneKonta.noweHaslo
            });

            setDaneKonta(prev => ({
                ...prev,
                nazwaUzytkownika: odpowiedz.data.nazwaUzytkownika || "",
                email: odpowiedz.data.email || "",
                imie: odpowiedz.data.imie || "",
                nazwisko: odpowiedz.data.nazwisko || "",
                obecneHaslo: "",
                noweHaslo: "",
                powtorzHaslo: ""
            }));

            setKomunikatKonta("Dane konta zostały zapisane.");
        } catch (blad) {
            console.error("Błąd podczas zmiany danych konta:", blad);

            setKomunikatKonta(
                blad.response?.data ||
                "Nie udało się zapisać danych konta."
            );
        } finally {
            setLadowanieKonta(false);
        }
    };

    return (
        <div className="ustawienia">

            <section className="sekcja-panelu">
                <h2>Dane konta</h2>
                <p>Zarządzaj swoimi danymi i hasłem.</p>

                <form onSubmit={zmienDaneKonta}>
                    <div className="formularz-ustawien">
                        <div>
                            <label>Nazwa użytkownika</label>
                            <input
                                type="text"
                                name="nazwaUzytkownika"
                                value={daneKonta.nazwaUzytkownika}
                                onChange={aktualizujPole}
                                required
                            />
                        </div>

                        <div>
                            <label>Adres e-mail</label>
                            <input
                                type="email"
                                name="email"
                                value={daneKonta.email}
                                onChange={aktualizujPole}
                                required
                            />
                        </div>

                        <div>
                            <label>Imię</label>
                            <input
                                type="text"
                                name="imie"
                                value={daneKonta.imie}
                                onChange={aktualizujPole}
                            />
                        </div>

                        <div>
                            <label>Nazwisko</label>
                            <input
                                type="text"
                                name="nazwisko"
                                value={daneKonta.nazwisko}
                                onChange={aktualizujPole}
                            />
                        </div>
                    </div>

                    <h3>Zmiana hasła</h3>
                    <p>Jeśli nie chcesz zmieniać hasła, pozostaw te pola puste.</p>

                    <div className="formularz-ustawien">
                        <div>
                            <label>Obecne hasło</label>
                            <input
                                type="password"
                                name="obecneHaslo"
                                value={daneKonta.obecneHaslo}
                                onChange={aktualizujPole}
                                autoComplete="current-password"
                            />
                        </div>

                        <div>
                            <label>Nowe hasło</label>
                            <input
                                type="password"
                                name="noweHaslo"
                                value={daneKonta.noweHaslo}
                                onChange={aktualizujPole}
                                autoComplete="new-password"
                            />
                        </div>

                        <div>
                            <label>Powtórz nowe hasło</label>
                            <input
                                type="password"
                                name="powtorzHaslo"
                                value={daneKonta.powtorzHaslo}
                                onChange={aktualizujPole}
                                autoComplete="new-password"
                            />
                        </div>
                    </div>

                    <button type="submit" disabled={ladowanieKonta}>
                        {ladowanieKonta ? "Zapisywanie..." : "Zapisz dane konta"}
                    </button>
                </form>

                {komunikatKonta && (
                    <p className="komunikat-ustawien">{komunikatKonta}</p>
                )}
            </section>

            <section className="sekcja-panelu">
                <h2>Budżet miesięczny</h2>

                <p>Ustaw kwotę swojego budżetu na bieżący miesiąc.</p>

                <form onSubmit={zmienBudzet}>
                    <div>
                        <label htmlFor="kwotaBudzetu">
                            Miesięczny budżet (zł)
                        </label>

                        <input
                            id="kwotaBudzetu"
                            type="number"
                            min="0.01"
                            step="0.01"
                            value={kwotaBudzetu}
                            onChange={(e) => setKwotaBudzetu(e.target.value)}
                            required
                        />
                    </div>

                    <button type="submit" disabled={ladowanieBudzetu}>
                        {ladowanieBudzetu ? "Zapisywanie..." : "Zapisz zmiany"}
                    </button>
                </form>

                {komunikatBudzetu && (
                    <p className="komunikat-ustawien">{komunikatBudzetu}</p>
                )}
            </section>
        </div>
    );
}

export default Ustawienia;
