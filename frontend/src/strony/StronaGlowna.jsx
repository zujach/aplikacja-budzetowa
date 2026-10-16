import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import api from "../serwisy/api";
import "./StronaGlowna.css";

function StronaGlowna() {
    const location = useLocation();
    const navigate = useNavigate();
    const nowaRejestracja = location.state?.nowaRejestracja === true;

    const [aktywnyWidok, setAktywnyWidok] = useState("Budżet");
    const [budzet, setBudzet] = useState(null);
    const [pokazOkienkoBudzetu, setPokazOkienkoBudzetu] = useState(false);
    const [kwota, setKwota] = useState("");
    const [komunikat, setKomunikat] = useState("");
    const [kategorie, setKategorie] = useState([]);
    const [nazwaKategorii, setNazwaKategorii] = useState("");
    const [typKategorii, setTypKategorii] = useState("WYDATEK");
    const [metodyPlatnosci, setMetodyPlatnosci] = useState([]);
    const [transakcje, setTransakcje] = useState([]);
    const [kwotaTransakcji, setKwotaTransakcji] = useState("");
    const [typTransakcji, setTypTransakcji] = useState("WYDATEK");
    const [dataTransakcji, setDataTransakcji] = useState("");
    const [opisTransakcji, setOpisTransakcji] = useState("");
    const [idKategorii, setIdKategorii] = useState("");
    const [idMetodyPlatnosci, setIdMetodyPlatnosci] = useState("");
    const [edytowanaTransakcja, setEdytowanaTransakcja] = useState(null);
    const [sumaWydatkow, setSumaWydatkow] = useState(0);
    const [pokazDodawanieWydatku, setPokazDodawanieWydatku] = useState(false);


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
        const pobierzKategorie = async () => {
            try {
                const odpowiedz = await api.get("/kategorie");

                setKategorie(odpowiedz.data);
            } catch (blad) {
                console.error(
                    "Błąd podczas pobierania kategorii:",
                    blad
                );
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
                console.error(
                    "Błąd podczas pobierania metod płatności:",
                    blad
                );
            }
        };

        pobierzMetodyPlatnosci();
    }, []);

    useEffect(() => {
        const pobierzTransakcje = async () => {
            try {
                const odpowiedz = await api.get("/transakcje");

                setTransakcje(odpowiedz.data);
            } catch (blad) {
                console.error(
                    "Błąd podczas pobierania transakcji:",
                    blad
                );
            }
        };

        pobierzTransakcje();
    }, []);

    useEffect(() => {
        const dzisiaj = new Date();

        const miesiac = dzisiaj.getMonth();
        const rok = dzisiaj.getFullYear();

        const suma = transakcje
            .filter((transakcja) => {
                if (transakcja.typ !== "WYDATEK") {
                    return false;
                }

                const data = new Date(transakcja.dataTransakcji);

                return (
                    data.getMonth() === miesiac &&
                    data.getFullYear() === rok
                );
            })
            .reduce(
                (suma, transakcja) =>
                    suma + Number(transakcja.kwota),
                0
            );

        setSumaWydatkow(suma);
    }, [transakcje]);

    const otworzEdycjeBudzetu = () => {
        setKwota(budzet.kwota);
        setPokazOkienkoBudzetu(true);
        setKomunikat("");
    };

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

    const obsluzDodanieKategorii = async (e) => {
        e.preventDefault();

        const dane = {
            nazwa: nazwaKategorii,
            typ: typKategorii
        };

        try {
            const odpowiedz = await api.post(
                "/kategorie",
                dane
            );

            setKategorie((poprzednieKategorie) => [
                ...poprzednieKategorie,
                odpowiedz.data
            ]);

            setNazwaKategorii("");
            setTypKategorii("WYDATEK");
            setPokazDodawanieWydatku(false);

        } catch (blad) {
            console.error(
                "Błąd podczas dodawania kategorii:",
                blad
            );
        }
    };

    const obsluzUsuniecieKategorii = async (idKategorii) => {
        try {
            await api.delete(
                `/kategorie/${idKategorii}`
            );

            setKategorie((poprzednieKategorie) =>
                poprzednieKategorie.filter(
                    (kategoria) =>
                        kategoria.id !== idKategorii
                )
            );

        } catch (blad) {
            console.error(
                "Błąd podczas usuwania kategorii:",
                blad
            );
        }
    };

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

        if (!idKategorii) {
            setKomunikat("Kategoria jest wymagana.");
            return;
        }

        if (!typTransakcji) {
            setKomunikat("Typ transakcji jest wymagany.");
            return;
        }

        const dane = {
            idKategorii: Number(idKategorii),
            idMetodyPlatnosci: idMetodyPlatnosci
                ? Number(idMetodyPlatnosci)
                : null,
            kwota: Number(kwotaTransakcji),
            typ: typTransakcji,
            dataTransakcji: dataTransakcji,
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
                odpowiedz = await api.post(
                    "/transakcje",
                    dane
                );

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
            setIdKategorii("");
            setIdMetodyPlatnosci("");

        } catch (blad) {
            console.error(
                "Błąd podczas zapisywania transakcji:",
                blad
            );
        }
    };

    const rozpocznijEdycjeTransakcji = (transakcja) => {
        setEdytowanaTransakcja(transakcja);

        setKwotaTransakcji(transakcja.kwota);
        setTypTransakcji(transakcja.typ);
        setDataTransakcji(transakcja.dataTransakcji);
        setOpisTransakcji(transakcja.opis || "");
        setIdKategorii(transakcja.idKategorii || "");
        setIdMetodyPlatnosci(transakcja.idMetodyPlatnosci || "");
    };

    const obsluzUsuniecieTransakcji = async (idTransakcji) => {
        try {
            await api.delete(
                `/transakcje/${idTransakcji}`
            );

            setTransakcje((poprzednieTransakcje) =>
                poprzednieTransakcje.filter(
                    (transakcja) =>
                        transakcja.id !== idTransakcji
                )
            );

        } catch (blad) {
            console.error(
                "Błąd podczas usuwania transakcji:",
                blad
            );
        }
    };

    const kwotaBudzetu = Number(budzet?.kwota ?? 0);
    const pozostalo = kwotaBudzetu - sumaWydatkow;

    const procentPozostaly = kwotaBudzetu > 0
        ? Math.max(0, Math.min(100, (pozostalo / kwotaBudzetu) * 100))
        : 0;

    const dzisiaj = new Date();

    const dzisiajData = [
        dzisiaj.getFullYear(),
        String(dzisiaj.getMonth() + 1).padStart(2, "0"),
        String(dzisiaj.getDate()).padStart(2, "0")
    ].join("-");

    const sumaDzisiejszychWydatkow = transakcje
        .filter((transakcja) => {
            if (transakcja.typ !== "WYDATEK") return false;

            const data = new Date(transakcja.dataTransakcji);

            return (
                data.getDate() === dzisiaj.getDate() &&
                data.getMonth() === dzisiaj.getMonth() &&
                data.getFullYear() === dzisiaj.getFullYear()
            );
        })
        .reduce((suma, transakcja) => suma + Number(transakcja.kwota), 0);

    return (
        <div className="strona-glowna">
            <aside className="panel-boczny">
                <h1 className="logo-aplikacji">MÓJ BUDŻET</h1>

                <div className="nazwa-uzytkownika">
                    Twój panel finansowy
                </div>

                <nav className="menu-boczne">
                    {[
                        "Budżet",
                        "Kalendarz",
                        "Statystyki",
                        "Kategorie",
                        "Płatności cykliczne"
                    ].map((widok) => (
                        <button
                            key={widok}
                            type="button"
                            className={`menu-przycisk ${
                                aktywnyWidok === widok ? "aktywny" : ""
                            }`}
                            onClick={() => setAktywnyWidok(widok)}
                        >
                            {widok}
                        </button>
                    ))}
                </nav>
            </aside>

            <main className="glowna-zawartosc">
                <h1 className="naglowek-strony">Mój budżet</h1>


                {budzet && (
                    <section className="karta-budzetu">
                        <h2>Twój budżet na ten miesiąc</h2>

                        <p className="opis-budzetu">Pozostało Ci do wykorzystania</p>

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
                        </div>
                    </section>
                )}

                <section className="sekcja-panelu">
                    <h2>Suma dzisiejszych wydatków</h2>

                    <div className="kwota-pozostala">
                        {sumaDzisiejszychWydatkow.toLocaleString("pl-PL", {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2
                        })} zł
                    </div>
                </section>

                <section className="sekcja-panelu">

                    <div className="naglowek-wydatkow">
                        <h2>Dzisiejsze wydatki</h2>
                        <button
                            type="button"
                            className="przycisk-dodaj"
                            onClick={() => {
                                setTypTransakcji("WYDATEK");
                                setDataTransakcji(dzisiajData);
                                setKwotaTransakcji("");
                                setOpisTransakcji("");
                                setIdKategorii("");
                                setIdMetodyPlatnosci("");
                                setEdytowanaTransakcja(null);
                                setKomunikat("");
                                setPokazDodawanieWydatku(true);
                            }}
                        >
                            + Dodaj
                        </button>
                    </div>


                    {transakcje.filter(
                        (transakcja) => transakcja.dataTransakcji === dzisiajData
                    ).length === 0 ? (
                        <p>Brak transakcji z dzisiejszego dnia.</p>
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
                                    <th>Akcje</th>
                                </tr>
                                </thead>
                                <tbody>
                                {transakcje
                                    .filter(
                                        (transakcja) =>
                                            transakcja.dataTransakcji === dzisiajData
                                    )
                                    .map((transakcja) => (
                                        <tr key={transakcja.id}>
                                            <td>
                                                {transakcja.typ === "WYDATEK"
                                                    ? "Wydatek"
                                                    : "Dochód"}
                                            </td>
                                            <td>{transakcja.opis || "—"}</td>
                                            <td>
                                                {kategorie.find(
                                                    (kategoria) =>
                                                        kategoria.id === transakcja.idKategorii
                                                )?.nazwa || "—"}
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
                                            <td>
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        rozpocznijEdycjeTransakcji(transakcja)
                                                    }
                                                >
                                                    Edytuj
                                                </button>
                                                {" "}
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        obsluzUsuniecieTransakcji(transakcja.id)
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


                {pokazDodawanieWydatku && (
                    <div className="tlo-okienka" onClick={() => setPokazDodawanieWydatku(false)}>
                        <div
                            className="okienko-wydatku"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <h2>Dodaj wydatek</h2>

                            <form onSubmit={obsluzDodanieTransakcji}>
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
                                    <label htmlFor="kategoriaNowegoWydatku">Kategoria</label>
                                    <select
                                        id="kategoriaNowegoWydatku"
                                        value={idKategorii}
                                        onChange={(e) => setIdKategorii(e.target.value)}
                                        required
                                    >
                                        <option value="">Wybierz kategorię</option>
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
                                    <label htmlFor="metodaNowegoWydatku">Metoda płatności</label>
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
                                    <label htmlFor="opisNowegoWydatku">Opis (opcjonalnie)</label>
                                    <input
                                        id="opisNowegoWydatku"
                                        type="text"
                                        value={opisTransakcji}
                                        onChange={(e) => setOpisTransakcji(e.target.value)}
                                    />
                                </div>

                                {komunikat && <p className="komunikat">{komunikat}</p>}

                                <div className="przyciski-okienka">
                                    <button type="submit">Zapisz wydatek</button>
                                    <button
                                        type="button"
                                        className="przycisk-anuluj"
                                        onClick={() => setPokazDodawanieWydatku(false)}
                                    >
                                        Anuluj
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}



                {kategorie.map((kategoria) => (
                 <li key={kategoria.id}>
                     {kategoria.nazwa} ({kategoria.typ})

                     <button
                         type="button"
                         onClick={() =>
                             obsluzUsuniecieKategorii(kategoria.id)
                         }
                     >
                         Usuń
                     </button>
                 </li>
             ))}

            <div>
                <h2>Dodaj kategorię</h2>

                <form onSubmit={obsluzDodanieKategorii}>

                    <div>
                        <label htmlFor="nazwaKategorii">
                            Nazwa kategorii
                        </label>

                        <input
                            type="text"
                            id="nazwaKategorii"
                            value={nazwaKategorii}
                            onChange={(e) => {
                                setTypTransakcji(e.target.value);
                                setIdKategorii("");
                            }}
                        />
                    </div>

                    <div>
                        <label htmlFor="typKategorii">
                            Typ
                        </label>

                        <select
                            id="typKategorii"
                            value={typKategorii}
                            onChange={(e) =>
                                setTypKategorii(e.target.value)
                            }
                        >
                            <option value="WYDATEK">
                                Wydatek
                            </option>

                            <option value="DOCHOD">
                                Dochód
                            </option>
                        </select>
                    </div>

                    <button type="submit">
                        Dodaj kategorię
                    </button>

                </form>
            </div>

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


        <div>
            <h2>
                {edytowanaTransakcja
                    ? "Edytuj transakcję"
                    : "Dodaj transakcję"}
            </h2>

            <form onSubmit={obsluzDodanieTransakcji}>

                <div>
                    <label htmlFor="typTransakcji">
                        Typ
                    </label>

                    <select
                        id="typTransakcji"
                        value={typTransakcji}
                        onChange={(e) =>
                            setTypTransakcji(e.target.value)
                        }
                    >
                        <option value="WYDATEK">
                            Wydatek
                        </option>

                        <option value="DOCHOD">
                            Dochód
                        </option>
                    </select>
                </div>

                <div>
                    <label htmlFor="kwotaTransakcji">
                        Kwota
                    </label>

                    <input
                        type="number"
                        id="kwotaTransakcji"
                        min="0"
                        step="0.01"
                        value={kwotaTransakcji}
                        onChange={(e) =>
                            setKwotaTransakcji(e.target.value)
                        }
                    />
                </div>

                <div>
                    <label htmlFor="dataTransakcji">
                        Data
                    </label>

                    <input
                        type="date"
                        id="dataTransakcji"
                        value={dataTransakcji}
                        onChange={(e) =>
                            setDataTransakcji(e.target.value)
                        }
                    />
                </div>

                <div>
                    <label htmlFor="opisTransakcji">
                        Opis
                    </label>

                    <input
                        type="text"
                        id="opisTransakcji"
                        value={opisTransakcji}
                        onChange={(e) =>
                            setOpisTransakcji(e.target.value)
                        }
                    />
                </div>

                <div>
                    <label htmlFor="idKategorii">
                        Kategoria
                    </label>

                    <select
                        id="idKategorii"
                        value={idKategorii}
                        onChange={(e) =>
                            setIdKategorii(e.target.value)
                        }
                    >
                        <option value="">
                            Wybierz kategorię
                        </option>

                        {kategorie
                            .filter(
                                (kategoria) =>
                                    kategoria.typ === typTransakcji
                            )
                            .map((kategoria) => (
                                <option
                                    key={kategoria.id}
                                    value={kategoria.id}
                                >
                                    {kategoria.nazwa}
                                </option>
                            ))}
                    </select>
                </div>

                <div>
                    <label htmlFor="idMetodyPlatnosci">
                        Metoda płatności
                    </label>

                    <select
                        id="idMetodyPlatnosci"
                        value={idMetodyPlatnosci}
                        onChange={(e) =>
                            setIdMetodyPlatnosci(e.target.value)
                        }
                    >
                        <option value="">
                            Wybierz metodę płatności
                        </option>

                        {metodyPlatnosci.map((metoda) => (
                            <option
                                key={metoda.id}
                                value={metoda.id}
                            >
                                {metoda.nazwa}
                            </option>
                        ))}
                    </select>
                </div>

                <button type="submit">
                    {edytowanaTransakcja
                        ? "Zapisz zmiany"
                        : "Dodaj transakcję"}
                </button>

                {edytowanaTransakcja && (
                    <button
                        type="button"
                        onClick={() => {
                            setEdytowanaTransakcja(null);
                            setKwotaTransakcji("");
                            setTypTransakcji("WYDATEK");
                            setDataTransakcji("");
                            setOpisTransakcji("");
                            setIdKategorii("");
                            setIdMetodyPlatnosci("");
                        }}
                    >
                        Anuluj edycję
                    </button>
                )}

            </form>
        </div>

            </main>
        </div>
    );
}

export default StronaGlowna;