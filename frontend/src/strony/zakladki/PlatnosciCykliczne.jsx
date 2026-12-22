import api from "../../serwisy/api";
import "./PlatnosciCykliczne.css";
import { useEffect, useState } from "react";

function PlatnosciCykliczne() {
    const [platnosci, setPlatnosci] = useState([]);
    const [kategorie, setKategorie] = useState([]);
    const [metodyPlatnosci, setMetodyPlatnosci] = useState([]);
    const [pokazFormularz, setPokazFormularz] = useState(false);
    const [nazwa, setNazwa] = useState("");
    const [kwota, setKwota] = useState("");
    const [idKategorii, setIdKategorii] = useState("");
    const [idMetodyPlatnosci, setIdMetodyPlatnosci] = useState("");
    const [czestotliwosc, setCzestotliwosc] = useState("MIESIECZNIE");
    const [dataRozpoczecia, setDataRozpoczecia] = useState("");
    const [dataZakonczenia, setDataZakonczenia] = useState("");
    const [blad, setBlad] = useState("");
    const [ladowanie, setLadowanie] = useState(true);
    const [edytowanaPlatnosc, setEdytowanaPlatnosc] = useState(null);
    const [platnoscDoUsuniecia, setPlatnoscDoUsuniecia] = useState(null);

    useEffect(() => {
        pobierzDane();
    }, []);

    const pobierzDane = async () => {
        try {
            setLadowanie(true);
            setBlad("");

            const [platnosciOdpowiedz, kategorieOdpowiedz, metodyOdpowiedz] =
                await Promise.all([
                    api.get("/platnosci-cykliczne"),
                    api.get("/kategorie"),
                    api.get("/metody-platnosci")
                ]);

            setPlatnosci(platnosciOdpowiedz.data);
            setKategorie(kategorieOdpowiedz.data);
            setMetodyPlatnosci(metodyOdpowiedz.data);
        } catch (error) {
            console.error("Błąd pobierania danych:", error);
            setBlad("Nie udało się pobrać danych.");
        } finally {
            setLadowanie(false);
        }
    };

    const wyczyscFormularz = () => {
        setNazwa("");
        setKwota("");
        setIdKategorii("");
        setIdMetodyPlatnosci("");
        setCzestotliwosc("MIESIECZNIE");
        setDataRozpoczecia("");
        setDataZakonczenia("");
    };

    const otworzEdycje = (platnosc) => {
        setEdytowanaPlatnosc(platnosc);

        setNazwa(platnosc.nazwa);
        setKwota(String(platnosc.kwota));
        setIdKategorii(platnosc.idKategorii || "");
        setIdMetodyPlatnosci(platnosc.idMetodyPlatnosci || "");
        setCzestotliwosc(platnosc.czestotliwosc);
        setDataRozpoczecia(platnosc.dataRozpoczecia);
        setDataZakonczenia(platnosc.dataZakonczenia || "");

        setPokazFormularz(true);
    };

    const dodajPlatnosc = async (e) => {
        e.preventDefault();

        if (!nazwa.trim() || !kwota || !dataRozpoczecia) {
            alert("Uzupełnij wszystkie wymagane pola.");
            return;
        }

        if (Number(kwota) <= 0) {
            alert("Kwota musi być większa od zera.");
            return;
        }

        if (dataZakonczenia && dataZakonczenia < dataRozpoczecia) {
            alert("Data zakończenia nie może być wcześniejsza niż data rozpoczęcia.");
            return;
        }

        const danePlatnosci = {
            nazwa: nazwa.trim(),
            kwota: Number(kwota),
            idKategorii: idKategorii ? Number(idKategorii) : null,
            idMetodyPlatnosci: idMetodyPlatnosci
                ? Number(idMetodyPlatnosci)
                : null,
            czestotliwosc,
            dataRozpoczecia,
            dataZakonczenia: dataZakonczenia || null,
            nastepnaPlatnosc: edytowanaPlatnosc
                ? edytowanaPlatnosc.nastepnaPlatnosc
                : dataRozpoczecia,
            czyAktywne: edytowanaPlatnosc
                ? edytowanaPlatnosc.czyAktywne
                : true
        };

        try {
            if (edytowanaPlatnosc) {
                const odpowiedz = await api.put(
                    `/platnosci-cykliczne/${edytowanaPlatnosc.id}`,
                    danePlatnosci
                );

                setPlatnosci((poprzednie) =>
                    poprzednie.map((platnosc) =>
                        platnosc.id === edytowanaPlatnosc.id
                            ? odpowiedz.data
                            : platnosc
                    )
                );
            } else {
                const odpowiedz = await api.post(
                    "/platnosci-cykliczne",
                    danePlatnosci
                );

                setPlatnosci((poprzednie) => [
                    ...poprzednie,
                    odpowiedz.data
                ]);
            }

            wyczyscFormularz();
            setEdytowanaPlatnosc(null);
            setPokazFormularz(false);
        } catch (error) {
            console.error("Błąd zapisywania płatności:", error);
            alert("Nie udało się zapisać płatności cyklicznej.");
        }
    };

    const usunPlatnosc = async (id) => {
        try {
            await api.delete(`/platnosci-cykliczne/${id}`);

            setPlatnosci((poprzednie) =>
                poprzednie.filter((platnosc) => platnosc.id !== id)
            );

            setPlatnoscDoUsuniecia(null);
        } catch (blad) {
            console.error("Błąd podczas usuwania płatności:", blad);
            alert("Nie udało się usunąć płatności cyklicznej.");
        }
    };

    const nazwaCzestotliwosci = (wartosc) => {
        const nazwy = {
            TYGODNIOWO: "Co tydzień",
            MIESIECZNIE: "Co miesiąc",
            KWARTALNIE: "Co kwartał",
            ROCZNIE: "Co rok"
        };

        return nazwy[wartosc] || wartosc;
    };

    const formatujDate = (data) => {
        if (!data) return "—";
        return data.split("-").reverse().join(".");
    };

    if (ladowanie) {
        return <div className="platnosci-cykliczne">Ładowanie...</div>;
    }

    if (blad) {
        return <div className="platnosci-cykliczne">{blad}</div>;
    }

    return (
        <>
            <section className="sekcja-panelu">
                <h2>Twoje płatności</h2>

                {platnosci.length === 0 ? (
                    <p>Nie masz jeszcze żadnych płatności cyklicznych.</p>
                ) : (
                    <div className="lista-platnosci">
                        {platnosci.map((platnosc) => (
                            <div
                                className="wiersz-platnosci"
                                key={platnosc.id}
                            >
                                <div className="informacje-platnosci">
                                    <h3>{platnosc.nazwa}</h3>

                                    <p className={platnosc.czyAktywne ? "platnosc-aktywna" : "platnosc-nieaktywna"}>
                                        {platnosc.czyAktywne ? "Aktywna" : "Nieaktywna"}
                                    </p>
                                </div>

                                <div className="szczegoly-platnosci">
                                    <strong>
                                        {Number(platnosc.kwota).toFixed(2)} zł
                                    </strong>

                                    <span>
                                        Następna płatność: {formatujDate(platnosc.nastepnaPlatnosc)}
                                    </span>
                                </div>

                                <div className="przyciski-platnosci">
                                    <button
                                        type="button"
                                        className="przycisk-edytuj-platnosc"
                                        onClick={() => otworzEdycje(platnosc)}
                                    >
                                        Edytuj
                                    </button>

                                    <button
                                        type="button"
                                        className="przycisk-usun-platnosc"
                                        onClick={() => setPlatnoscDoUsuniecia(platnosc)}
                                    >
                                        Usuń
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                <button
                    type="button"
                    className="przycisk-dodaj-platnosc"
                    onClick={() => {
                        wyczyscFormularz();
                        setEdytowanaPlatnosc(null);
                        setPokazFormularz(true);
                    }}
                >
                    + Dodaj płatność
                </button>

                {pokazFormularz && (
                    <div
                        className="tlo-okienka"
                        onClick={() => setPokazFormularz(false)}
                    >
                        <div
                            className="okienko-wydatku okienko-platnosci"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <h2>
                                {edytowanaPlatnosc ? "Edytuj płatność" : "Dodaj płatność"}
                            </h2>

                            <form onSubmit={dodajPlatnosc}>
                                <div>
                                    <label htmlFor="nazwaPlatnosci">Nazwa płatności</label>
                                    <input
                                        id="nazwaPlatnosci"
                                        type="text"
                                        value={nazwa}
                                        onChange={(e) => setNazwa(e.target.value)}
                                        required
                                    />
                                </div>

                                <div>
                                    <label htmlFor="kwotaPlatnosci">Kwota (zł)</label>
                                    <input
                                        id="kwotaPlatnosci"
                                        type="number"
                                        min="0.01"
                                        step="0.01"
                                        value={kwota}
                                        onChange={(e) => setKwota(e.target.value)}
                                        required
                                    />
                                </div>

                                <div>
                                    <label htmlFor="kategoriaPlatnosci">Kategoria</label>
                                    <select
                                        id="kategoriaPlatnosci"
                                        value={idKategorii}
                                        onChange={(e) => setIdKategorii(e.target.value)}
                                    >
                                        <option value="">Nie wybrano</option>
                                        {kategorie
                                            .filter((kategoria) => kategoria.typ === "WYDATEK")
                                            .map((kategoria) => (
                                                <option key={kategoria.id} value={kategoria.id}>
                                                    {kategoria.nazwa}
                                                </option>
                                            ))}
                                    </select>
                                </div>

                                <div>
                                    <label htmlFor="metodaPlatnosci">Metoda płatności</label>
                                    <select
                                        id="metodaPlatnosci"
                                        value={idMetodyPlatnosci}
                                        onChange={(e) => setIdMetodyPlatnosci(e.target.value)}
                                    >
                                        <option value="">Nie wybrano</option>
                                        {metodyPlatnosci.map((metoda) => (
                                            <option key={metoda.id} value={metoda.id}>
                                                {metoda.nazwa}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label htmlFor="czestotliwoscPlatnosci">Częstotliwość</label>
                                    <select
                                        id="czestotliwoscPlatnosci"
                                        value={czestotliwosc}
                                        onChange={(e) => setCzestotliwosc(e.target.value)}
                                    >
                                        <option value="TYGODNIOWO">Co tydzień</option>
                                        <option value="MIESIECZNIE">Co miesiąc</option>
                                        <option value="KWARTALNIE">Co kwartał</option>
                                        <option value="ROCZNIE">Co rok</option>
                                    </select>
                                </div>

                                <div>
                                    <label htmlFor="dataRozpoczecia">Data rozpoczęcia</label>
                                    <input
                                        id="dataRozpoczecia"
                                        type="date"
                                        value={dataRozpoczecia}
                                        onChange={(e) => setDataRozpoczecia(e.target.value)}
                                        required
                                    />
                                </div>

                                <div>
                                    <label htmlFor="dataZakonczenia">
                                        Data zakończenia (opcjonalnie)
                                    </label>
                                    <input
                                        id="dataZakonczenia"
                                        type="date"
                                        value={dataZakonczenia}
                                        onChange={(e) => setDataZakonczenia(e.target.value)}
                                    />
                                </div>

                                {blad && <p className="komunikat">{blad}</p>}

                                <div className="przyciski-okienka">
                                    <button type="submit">
                                        {edytowanaPlatnosc ? "Zapisz zmiany" : "Dodaj płatność"}
                                    </button>
                                    <button
                                        type="button"
                                        className="przycisk-anuluj"
                                        onClick={() => {
                                            setPokazFormularz(false);
                                            setEdytowanaPlatnosc(null);
                                            wyczyscFormularz();
                                        }}
                                    >
                                        Anuluj
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
                {platnoscDoUsuniecia !== null && (
                    <div
                        className="nakladka-potwierdzenia"
                        onClick={() => setPlatnoscDoUsuniecia(null)}
                    >
                        <div
                            className="okienko-potwierdzenia"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <h2>Usunąć płatność?</h2>

                            <p>
                                Czy na pewno chcesz usunąć płatność
                                „{platnoscDoUsuniecia.nazwa}”?
                                Tej operacji nie można cofnąć.
                            </p>

                            <div className="przyciski-potwierdzenia">
                                <button
                                    type="button"
                                    className="przycisk-anuluj-usuniecie"
                                    onClick={() => setPlatnoscDoUsuniecia(null)}
                                >
                                    Anuluj
                                </button>

                                <button
                                    type="button"
                                    className="przycisk-potwierdz-usuniecie"
                                    onClick={() => usunPlatnosc(platnoscDoUsuniecia.id)}
                                >
                                    Tak, usuń
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </section>
        </>
    );
}

export default PlatnosciCykliczne;
