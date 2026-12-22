import "./Budzet.css";
import { useEffect, useState } from "react";
import api from "../../serwisy/api";
function Budzet() {

    const [transakcje, setTransakcje] = useState([]);
    const [kategorie, setKategorie] = useState([]);
    const [metodyPlatnosci, setMetodyPlatnosci] = useState([]);
    const [kwotaTransakcji, setKwotaTransakcji] = useState("");
    const [typTransakcji, setTypTransakcji] = useState("WYDATEK");
    const [dataTransakcji, setDataTransakcji] = useState("");
    const [opisTransakcji, setOpisTransakcji] = useState("");
    const [idKategorie, setIdKategorie] = useState([]);
    const [idMetodyPlatnosci, setIdMetodyPlatnosci] = useState("");
    const [edytowanaTransakcja, setEdytowanaTransakcja] = useState(null);
    const [pokazDodawanieWydatku, setPokazDodawanieWydatku] = useState(false);
    const [transakcjaDoUsuniecia, setTransakcjaDoUsuniecia] = useState(null);
    const [komunikat, setKomunikat] = useState("");
    const [sumaWydatkow, setSumaWydatkow] = useState(0);
    const [sumaDzisiejszychWydatkow, setSumaDzisiejszychWydatkow] = useState(0);
    const [budzet, setBudzet] = useState(null);
    const [sumaPrzychodow, setSumaPrzychodow] = useState(0);
    const [wyszukiwanaKategoria, setWyszukiwanaKategoria] = useState("");

    const dzisiaj = new Date();

    const dzisiajData = [
        dzisiaj.getFullYear(),
        String(dzisiaj.getMonth() + 1).padStart(2, "0"),
        String(dzisiaj.getDate()).padStart(2, "0")
    ].join("-");

    const [wybranaData, setWybranaData] = useState(dzisiajData);

    useEffect(() => {
        const pobierzTransakcje = async () => {
            try {
                const odpowiedz = await api.get("/transakcje");
                setTransakcje(odpowiedz.data);
            } catch (blad) {
                console.error("Błąd podczas pobierania transakcji:", blad);
            }
        };

        pobierzTransakcje();
    }, []);

    useEffect(() => {
        const pobierzKategorie = async () => {
            try {
                const odpowiedz = await api.get("/kategorie");
                setKategorie(odpowiedz.data);
            } catch (blad) {
                console.error("Błąd podczas pobierania kategorii:", blad);
            }
        };

        pobierzKategorie();
    }, []);

    useEffect(() => {
        const pobierzMetodyPlatnosci = async () => {
            try {
                const odpowiedz = await api.get("/metody-platnosci");
                setMetodyPlatnosci(odpowiedz.data);
            } catch (blad) {
                console.error("Błąd podczas pobierania metod płatności:", blad);
            }
        };

        pobierzMetodyPlatnosci();
    }, []);

    useEffect(() => {
        const pobierzBudzet = async () => {
            try {
                const odpowiedz = await api.get("/budzet/aktualny");
                setBudzet(odpowiedz.data);
            } catch (blad) {
                if (blad.response?.status !== 404) {
                    console.error("Błąd podczas pobierania budżetu:", blad);
                }
            }
        };

        pobierzBudzet();
    }, []);

    const kwotaBudzetu = Number(budzet?.kwota ?? 0);
    const pozostalo = kwotaBudzetu + sumaPrzychodow - sumaWydatkow;

    const procentPozostaly = kwotaBudzetu > 0
        ? Math.max(0, Math.min(100, (pozostalo / kwotaBudzetu) * 100))
        : 0;

    useEffect(() => {
        const dzisiaj = new Date();
        const aktualnyMiesiac = dzisiaj.getMonth();
        const aktualnyRok = dzisiaj.getFullYear();

        const suma = transakcje
            .filter((transakcja) => {
                if (transakcja.typ !== "WYDATEK") {
                    return false;
                }

                const data = new Date(transakcja.dataTransakcji + "T00:00:00");

                return (
                    data.getMonth() === aktualnyMiesiac &&
                    data.getFullYear() === aktualnyRok
                );
            })
            .reduce(
                (wynik, transakcja) => wynik + Number(transakcja.kwota),
                0
            );

        setSumaWydatkow(suma);
    }, [transakcje]);

    useEffect(() => {
        const dzisiaj = new Date();
        const aktualnyMiesiac = dzisiaj.getMonth();
        const aktualnyRok = dzisiaj.getFullYear();

        const suma = transakcje
            .filter((transakcja) => {
                if (transakcja.typ !== "PRZYCHOD") {
                    return false;
                }

                const data = new Date(
                    transakcja.dataTransakcji + "T00:00:00"
                );

                return (
                    data.getMonth() === aktualnyMiesiac &&
                    data.getFullYear() === aktualnyRok
                );
            })
            .reduce(
                (wynik, transakcja) => wynik + Number(transakcja.kwota),
                0
            );

        setSumaPrzychodow(suma);
    }, [transakcje]);

    useEffect(() => {
        const suma = transakcje
            .filter((transakcja) => {
                if (transakcja.typ !== "WYDATEK") return false;

                const data = new Date(transakcja.dataTransakcji);

                const dataTransakcji = [
                    data.getFullYear(),
                    String(data.getMonth() + 1).padStart(2, "0"),
                    String(data.getDate()).padStart(2, "0")
                ].join("-");

                return dataTransakcji === wybranaData;
            })
            .reduce((wynik, transakcja) => wynik + Number(transakcja.kwota), 0);

        setSumaDzisiejszychWydatkow(suma);
    }, [transakcje, wybranaData]);

    const obsluzDodanieTransakcji = async (e) => {
        e.preventDefault();
        setKomunikat("");

        if (!kwotaTransakcji || Number(kwotaTransakcji) <= 0) {
            setKomunikat("Kwota musi być większa od 0.");
            return;
        }

        if (!dataTransakcji) {
            setKomunikat("Data transakcji jest wymagana.");
            return;
        }

        if (idKategorie.length === 0) {
            setKomunikat("Wybierz przynajmniej jedną kategorię.");
            return;
        }

        if (!typTransakcji) {
            setKomunikat("Typ transakcji jest wymagany.");
            return;
        }

        const dane = {
            idKategorie: idKategorie.map(Number),
            idMetodyPlatnosci: idMetodyPlatnosci
                ? Number(idMetodyPlatnosci)
                : null,
            kwota: Number(kwotaTransakcji),
            typ: typTransakcji,
            dataTransakcji,
            opis: opisTransakcji
        };

        try {
            let odpowiedz;

            if (edytowanaTransakcja) {
                odpowiedz = await api.put(
                    `/transakcje/${edytowanaTransakcja.id}`,
                    dane
                );

                setTransakcje((poprzednieTransakcje) =>
                    poprzednieTransakcje.map((transakcja) =>
                        transakcja.id === edytowanaTransakcja.id
                            ? odpowiedz.data
                            : transakcja
                    )
                );
            } else {
                odpowiedz = await api.post("/transakcje", dane);

                setTransakcje((poprzednieTransakcje) => [
                    ...poprzednieTransakcje,
                    odpowiedz.data
                ]);
            }

            setEdytowanaTransakcja(null);
            setKwotaTransakcji("");
            setTypTransakcji("WYDATEK");
            setDataTransakcji("");
            setOpisTransakcji("");
            setIdKategorie([]);
            setIdMetodyPlatnosci("");
            setPokazDodawanieWydatku(false);

        } catch (blad) {
            console.error("Błąd podczas zapisywania transakcji:", blad);
        }
    };

    const obsluzUsuniecieTransakcji = async (idTransakcji) => {
        try {
            await api.delete(`/transakcje/${idTransakcji}`);

            setTransakcje((poprzednieTransakcje) =>
                poprzednieTransakcje.filter(
                    (transakcja) => transakcja.id !== idTransakcji
                )
            );

            setTransakcjaDoUsuniecia(null);
        } catch (blad) {
            console.error("Błąd podczas usuwania transakcji:", blad);
        }
    };

    const rozpocznijEdycjeTransakcji = (transakcja) => {
        setEdytowanaTransakcja(transakcja);

        setKwotaTransakcji(transakcja.kwota);
        setTypTransakcji(transakcja.typ);
        setDataTransakcji(transakcja.dataTransakcji);
        setOpisTransakcji(transakcja.opis || "");
        setIdKategorie(transakcja.idKategorie || []);
        setIdMetodyPlatnosci(transakcja.idMetodyPlatnosci || "");

        setKomunikat("");
        setPokazDodawanieWydatku(true);
    };

    const zmienDzien = (liczbaDni) => {
        const data = new Date(wybranaData + "T12:00:00");
        data.setDate(data.getDate() + liczbaDni);

        const nowaData = [
            data.getFullYear(),
            String(data.getMonth() + 1).padStart(2, "0"),
            String(data.getDate()).padStart(2, "0")
        ].join("-");

        if (nowaData <= dzisiajData) {
            setWybranaData(nowaData);
        }
    };

    return (
        <>
            {budzet && (
                <section className="karta-budzetu">
                    <h2>Twój budżet na ten miesiąc</h2>

                    <p className="opis-budzetu">
                        Pozostało Ci do wykorzystania
                    </p>

                    <div className="kwota-budzetu">
                        <span className="kwota-pozostala">
                            {pozostalo.toLocaleString("pl-PL", {
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 2
                            })} zł
                        </span>

                        <span className="kwota-calkowita">
                            / {kwotaBudzetu.toLocaleString("pl-PL", {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2
                        })} zł
                        </span>
                    </div>

                    <div className="pasek-budzetu">
                        <div
                            className="pasek-budzetu-wypelnienie"
                            style={{ width: `${procentPozostaly}%` }}
                        />
                    </div>

                    <div className="podsumowanie-budzetu">
                        <span>
                            Wydano: <strong className="kwota-wydana">
                                {sumaWydatkow.toFixed(2)} zł
                            </strong>
                        </span>
                        <span>
                            Przychody: <strong>
                                {sumaPrzychodow.toFixed(2)} zł
                            </strong>
                        </span>
                    </div>
                </section>
            )}

            <section className="sekcja-panelu">
                <h2>
                    {wybranaData === dzisiajData
                        ? "Suma dzisiejszych wydatków"
                        : `Suma wydatków z dnia ${new Date(wybranaData + "T12:00:00").toLocaleDateString("pl-PL", {
                            day: "numeric",
                            month: "long"
                        })}`}
                </h2>

                <div className="kwota-pozostala">
                    {sumaDzisiejszychWydatkow.toLocaleString("pl-PL", {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2
                    })} zł
                </div>
            </section>

            <section className="sekcja-panelu">
                <div className="naglowek-wydatkow">
                    <div className="nawigacja-wydatkow">
                        <button
                            type="button"
                            className="przycisk-strzalka"
                            onClick={() => zmienDzien(-1)}
                            title="Poprzedni dzień"
                        >
                            &#10094;
                        </button>

                        <h2>
                            {wybranaData === dzisiajData
                                ? "Dzisiejsze wydatki"
                                : `Wydatki z dnia ${new Date(wybranaData + "T12:00:00").toLocaleDateString("pl-PL", {
                                    day: "numeric",
                                    month: "long"
                                })}`}
                        </h2>
                    </div>

                    <div className="akcje-naglowka-wydatkow">
                        {wybranaData !== dzisiajData && (
                            <button
                                type="button"
                                className="przycisk-dzisiaj"
                                onClick={() => setWybranaData(dzisiajData)}
                            >
                                Dzisiaj
                            </button>
                        )}

                        <button
                            type="button"
                            className="przycisk-strzalka"
                            onClick={() => zmienDzien(1)}
                            disabled={wybranaData === dzisiajData}
                            title="Następny dzień"
                        >
                            &#10095;
                        </button>

                        <button
                            type="button"
                            className="przycisk-dodaj"
                            onClick={() => {
                                setTypTransakcji("WYDATEK");
                                setDataTransakcji(wybranaData);
                                setKwotaTransakcji("");
                                setOpisTransakcji("");
                                setIdKategorie([]);
                                setIdMetodyPlatnosci("");
                                setEdytowanaTransakcja(null);
                                setKomunikat("");
                                setPokazDodawanieWydatku(true);
                            }}
                        >
                            + Dodaj
                        </button>
                    </div>
                </div>

                {transakcje.filter(
                    (transakcja) => transakcja.dataTransakcji === wybranaData
                ).length === 0 ? (
                    <p>Brak transakcji z wybranego dnia.</p>
                ) : (
                    <div style={{ overflowX: "auto" }}>
                        <table className="tabela-transakcji">
                            <thead>
                            <tr>
                                <th>Typ</th>
                                <th>Opis</th>
                                <th>Kategoria</th>
                                <th>Płatność</th>
                                <th>Kwota</th>
                                <th></th>
                            </tr>
                            </thead>

                            <tbody>
                            {transakcje
                                .filter(
                                    (transakcja) =>
                                        transakcja.dataTransakcji === wybranaData
                                )
                                .map((transakcja) => (
                                    <tr
                                        key={transakcja.id}
                                        className="wiersz-transakcji"
                                    >
                                        <td>
                                            {transakcja.typ === "WYDATEK"
                                                ? "Wydatek"
                                                : "Przychód"}
                                        </td>

                                        <td>{transakcja.opis || "—"}</td>

                                        <td>
                                            {transakcja.idKategorie?.length
                                                ? transakcja.idKategorie
                                                    .map((idKategorii) =>
                                                        kategorie.find(
                                                            (kategoria) =>
                                                                kategoria.id === idKategorii
                                                        )?.nazwa
                                                    )
                                                    .filter(Boolean)
                                                    .join(", ")
                                                : "—"}
                                        </td>

                                        <td>
                                            {metodyPlatnosci.find(
                                                (metoda) =>
                                                    metoda.id === transakcja.idMetodyPlatnosci
                                            )?.nazwa || "—"}
                                        </td>

                                        <td>
                                            {Number(transakcja.kwota).toLocaleString(
                                                "pl-PL",
                                                {
                                                    minimumFractionDigits: 2,
                                                    maximumFractionDigits: 2
                                                }
                                            )} zł
                                        </td>

                                        <td className="akcje-transakcji">
                                            <button
                                                type="button"
                                                className="przycisk-akcji-transakcji"
                                                onClick={() =>
                                                    rozpocznijEdycjeTransakcji(transakcja)
                                                }
                                            >
                                                Edytuj
                                            </button>

                                            {" "}

                                            <button
                                                type="button"
                                                className="przycisk-akcji-transakcji"
                                                onClick={() =>
                                                    setTransakcjaDoUsuniecia(transakcja.id)
                                                }
                                            >
                                                Usuń
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>
            {transakcjaDoUsuniecia !== null && (
                <div className="nakladka-potwierdzenia">
                    <div className="okienko-potwierdzenia">
                        <h2>Usunąć wydatek?</h2>
                        <p>
                            Czy na pewno chcesz usunąć ten wydatek?
                            Tej operacji nie można cofnąć.
                        </p>

                        <div className="przyciski-potwierdzenia">
                            <button
                                type="button"
                                className="przycisk-anuluj-usuniecie"
                                onClick={() => setTransakcjaDoUsuniecia(null)}
                            >
                                Anuluj
                            </button>

                            <button
                                type="button"
                                className="przycisk-potwierdz-usuniecie"
                                onClick={() =>
                                    obsluzUsuniecieTransakcji(transakcjaDoUsuniecia)
                                }
                            >
                                Tak, usuń
                            </button>
                        </div>
                    </div>
                </div>
            )}
            {pokazDodawanieWydatku && (
                <div
                    className="tlo-okienka"
                    onClick={() => setPokazDodawanieWydatku(false)}
                >
                    <div
                        className="okienko-wydatku"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <h2>
                            {edytowanaTransakcja
                                ? `Edytuj ${typTransakcji === "WYDATEK" ? "wydatek" : "przychód"}`
                                : `Dodaj ${typTransakcji === "WYDATEK" ? "wydatek" : "przychód"}`}
                        </h2>

                        <form onSubmit={obsluzDodanieTransakcji}>
                            <div>
                                <label htmlFor="typNowejTransakcji">
                                    Rodzaj transakcji
                                </label>

                                <select
                                    id="typNowejTransakcji"
                                    value={typTransakcji}
                                    onChange={(e) => {
                                        setTypTransakcji(e.target.value);
                                        setIdKategorie([]);
                                    }}
                                >
                                    <option value="WYDATEK">Wydatek</option>
                                    <option value="PRZYCHOD">Przychód</option>
                                </select>
                            </div>
                            <div>
                                <label htmlFor="kwotaNowegoWydatku">Kwota (zł)</label>
                                <input
                                    id="kwotaNowegoWydatku"
                                    type="number"
                                    min="0.01"
                                    step="0.01"
                                    value={kwotaTransakcji}
                                    onChange={(e) => setKwotaTransakcji(e.target.value)}
                                    required
                                />
                            </div>

                            <div>
                                <label htmlFor="dataNowegoWydatku">Data</label>
                                <input
                                    id="dataNowegoWydatku"
                                    type="date"
                                    value={dataTransakcji}
                                    onChange={(e) => setDataTransakcji(e.target.value)}
                                    required
                                />
                            </div>

                            <div>
                                <div className="wybor-wielu-kategorii">
                                    <label>
                                        Kategorie {typTransakcji === "WYDATEK" ? "wydatku" : "przychodu"}
                                    </label>

                                    <details className="lista-kategorii">
                                        <summary>
                                            {idKategorie.length === 0
                                                ? "Wybierz kategorie"
                                                : kategorie
                                                    .filter((kategoria) =>
                                                        idKategorie.includes(Number(kategoria.id))
                                                    )
                                                    .sort((a, b) => a.nazwa.localeCompare(b.nazwa, "pl"))
                                                    .map((kategoria) => kategoria.nazwa)
                                                    .join(", ")}
                                        </summary>

                                        <div className="opcje-kategorii">
                                            <input
                                                type="search"
                                                className="wyszukiwarka-kategorii"
                                                placeholder="Szukaj kategorii..."
                                                value={wyszukiwanaKategoria}
                                                onChange={(e) => setWyszukiwanaKategoria(e.target.value)}
                                            />
                                            {kategorie
                                                .filter((kategoria) => kategoria.typ === typTransakcji)
                                                .filter((kategoria) =>
                                                    kategoria.nazwa
                                                        .toLocaleLowerCase("pl")
                                                        .includes(wyszukiwanaKategoria.toLocaleLowerCase("pl"))
                                                )
                                                .sort((a, b) => a.nazwa.localeCompare(b.nazwa, "pl"))
                                                .map((kategoria) => (
                                                    <label
                                                        key={kategoria.id}
                                                        className="opcja-kategorii"
                                                    >
                                                        <input
                                                            type="checkbox"
                                                            checked={idKategorie.includes(Number(kategoria.id))}
                                                            onChange={(e) => {
                                                                const id = Number(kategoria.id);

                                                                setIdKategorie((poprzednie) =>
                                                                    e.target.checked
                                                                        ? [...poprzednie, id]
                                                                        : poprzednie.filter(
                                                                            (wybraneId) => wybraneId !== id
                                                                        )
                                                                );
                                                                setWyszukiwanaKategoria("");
                                                            }}
                                                        />
                                                        <span>{kategoria.nazwa}</span>
                                                    </label>
                                                ))}
                                        </div>
                                    </details>
                                </div>
                            </div>

                            <div>
                                <label htmlFor="metodaNowegoWydatku">
                                    Metoda płatności (opcjonalnie)
                                </label>
                                <select
                                    id="metodaNowegoWydatku"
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
                                <label htmlFor="opisNowegoWydatku">
                                    Opis (opcjonalnie)
                                </label>
                                <input
                                    id="opisNowegoWydatku"
                                    type="text"
                                    value={opisTransakcji}
                                    onChange={(e) => setOpisTransakcji(e.target.value)}
                                />
                            </div>

                            {komunikat && <p className="komunikat">{komunikat}</p>}

                            <div className="przyciski-okienka">
                                <button type="submit">
                                    {edytowanaTransakcja
                                        ? "Zapisz zmiany"
                                        : typTransakcji === "WYDATEK"
                                            ? "Zapisz wydatek"
                                            : "Zapisz przychód"}
                                </button>
                                <button
                                    type="button"
                                    className="przycisk-anuluj"
                                    onClick={() => {
                                        setPokazDodawanieWydatku(false);
                                        setEdytowanaTransakcja(null);
                                        setKomunikat("");
                                    }}
                                >
                                    Anuluj
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </>
    );
}

export default Budzet;
