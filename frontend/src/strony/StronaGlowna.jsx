import { useEffect, useState } from "react";
import { useLocation, useNavigate, Outlet } from "react-router-dom";
import api from "../serwisy/api";
import "./StronaGlowna.css";

function StronaGlowna() {
    const location = useLocation();
    const navigate = useNavigate();
    const nowaRejestracja = location.state?.nowaRejestracja === true;

    const [budzet, setBudzet] = useState(null);
    const [pokazOkienkoBudzetu, setPokazOkienkoBudzetu] = useState(false);
    const [kwota, setKwota] = useState("");
    const [komunikat, setKomunikat] = useState("");
    const [motyw, setMotyw] = useState("JASNY");

    const obsluzWylogowanie = async () => {
        try {
            await api.post("/uzytkownicy/wylogowanie");
        } catch (blad) {
            console.error("Błąd podczas wylogowania:", blad);
        } finally {
            navigate("/logowanie");
        }
    };

    useEffect(() => {
        const pobierzBudzet = async () => {
            try {
                const odpowiedz = await api.get("/budzet/aktualny");

                setBudzet(odpowiedz.data);

            } catch (blad) {
                if (blad.response?.status === 404) {
                    setKwota("");
                    setKomunikat("");
                    setPokazOkienkoBudzetu(true);
                } else {
                    console.error("Błąd podczas pobierania budżetu:", blad);
                }
            }
        };

        pobierzBudzet();
    }, [nowaRejestracja, navigate, location.pathname]);

    useEffect(() => {
        const pobierzMotyw = async () => {
            try {
                const odpowiedz = await api.get("/uzytkownicy/motyw");
                setMotyw(odpowiedz.data.motyw);
            } catch (blad) {
                console.error("Błąd podczas pobierania motywu:", blad);
            }
        };

        pobierzMotyw();
    }, []);

    const obsluzZapisBudzetu = async (e) => {
        e.preventDefault();

        const dane = {
            kwota: Number(kwota),
            miesiac: budzet?.miesiac ??
                new Date().getMonth() + 1,
            rok: budzet?.rok ??
                new Date().getFullYear()
        };

        try {
            const odpowiedz = await api.post("/budzet", dane);

            setBudzet(odpowiedz.data);
            setPokazOkienkoBudzetu(false);
            setKomunikat("Budżet został zapisany.");

        } catch (blad) {

            console.error(
                "Błąd podczas zapisywania budżetu:",
                blad
            );

            setKomunikat(
                "Wystąpił błąd podczas zapisywania budżetu."
            );
        }
    };

    return (
        <div className={`strona-glowna motyw-${motyw.toLowerCase()}`}>
            <aside className="panel-boczny">
                <h1 className="logo-aplikacji">MÓJ BUDŻET</h1>

                <div className="nazwa-uzytkownika">
                    Twój panel finansowy
                </div>

                <nav className="menu-boczne">
                    {[
                        { nazwa: "Budżet", sciezka: "/budzet" },
                        { nazwa: "Kalendarz", sciezka: "/kalendarz" },
                        { nazwa: "Statystyki", sciezka: "/statystyki" },
                        { nazwa: "Kategorie", sciezka: "/kategorie" },
                        { nazwa: "Płatności cykliczne", sciezka: "/platnosci-cykliczne" },
                        { nazwa: "Ustawienia", sciezka: "/ustawienia" }
                    ].map((widok) => (
                        <button
                            key={widok.sciezka}
                            type="button"
                            className={`menu-przycisk ${
                                location.pathname === widok.sciezka ? "aktywny" : ""
                            }`}
                            onClick={() => navigate(widok.sciezka)}
                        >
                            {widok.nazwa}
                        </button>
                    ))}
                </nav>

                <button
                    type="button"
                    className="przycisk-wyloguj"
                    onClick={obsluzWylogowanie}
                >
                    Wyloguj
                </button>
            </aside>

            <main className="glowna-zawartosc">
                <Outlet context={{ motyw, setMotyw }} />

                {komunikat && (
                    <p>{komunikat}</p>
                )}

                {pokazOkienkoBudzetu && (
                    <div className="modal-budzet-tlo">
                        <div className="modal-budzet">
                        <h2>
                            {budzet
                                ? "Zmień budżet"
                                : "Witaj w aplikacji!"}
                        </h2>

                        {!budzet && (
                            <p>
                                Ustal swój budżet na ten miesiąc i zacznijmy korzystać
                                z aplikacji!
                            </p>
                        )}

                        <form onSubmit={obsluzZapisBudzetu}>

                            <div>
                                <label htmlFor="kwota">
                                    Kwota budżetu
                                </label>

                                <input
                                    type="number"
                                    id="kwota"
                                    name="kwota"
                                    min="0"
                                    step="0.01"
                                    value={kwota}
                                    onChange={(e) =>
                                        setKwota(e.target.value)
                                    }
                                />
                            </div>

                            <button type="submit">
                                Zapisz budżet
                            </button>

                            {budzet && (
                                <button
                                    type="button"
                                    onClick={() =>
                                        setPokazOkienkoBudzetu(false)
                                    }
                                >
                                    Anuluj
                                </button>
                            )}

                        </form>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}

export default StronaGlowna;