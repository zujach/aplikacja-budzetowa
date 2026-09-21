import { useEffect, useState } from "react";
import api from "../serwisy/api";

function StronaGlowna() {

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


    useEffect(() => {
        const pobierzBudzet = async () => {
            try {
                const odpowiedz = await api.get("/budzet/aktualny");

                setBudzet(odpowiedz.data);

            } catch (blad) {

                if (blad.response?.status === 404) {
                    setPokazOkienkoBudzetu(true);
                } else {
                    console.error(
                        "Błąd podczas pobierania budżetu:",
                        blad
                    );
                }
            }
        };

        pobierzBudzet();
    }, []);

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

    return (
        <div>
            <h1>Mój budżet</h1>

            <p>
                Witaj w aplikacji do zarządzania budżetem.
            </p>

            {budzet && (
                <div>
                    <h2>Twój budżet</h2>

                    <p>
                        Budżet: {budzet.kwota} zł
                    </p>

                    <button onClick={otworzEdycjeBudzetu}>
                        Zmień budżet
                    </button>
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
                <div>
                    <h2>
                        {budzet
                            ? "Zmień budżet"
                            : "Ustaw swój budżet"}
                    </h2>

                    {!budzet && (
                        <p>
                            To Twój pierwszy budżet.
                            Podaj kwotę, którą chcesz przeznaczyć
                            na ten miesiąc.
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
            )}

        <div>
            <h2>Metody płatności</h2>

            <ul>
                {metodyPlatnosci.map((metoda) => (
                    <li key={metoda.id}>
                        {metoda.nazwa}
                    </li>
                ))}
            </ul>
        </div>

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

        <div>
            <h2>Moje transakcje</h2>

            {transakcje.length === 0 ? (
                <p>Nie masz jeszcze żadnych transakcji.</p>
            ) : (
                <ul>
                    {transakcje.map((transakcja) => (
                        <li key={transakcja.id}>
                            <div>
                                <strong>
                                    {transakcja.opis || "Brak opisu"}
                                </strong>
                            </div>

                            <div>
                                Kwota: {transakcja.kwota} zł
                            </div>

                            <div>
                                Typ: {transakcja.typ}
                            </div>

                            <div>
                                Data: {transakcja.dataTransakcji}
                            </div>

                            <div>
                                Kategoria: {
                                    kategorie.find(
                                        (kategoria) =>
                                            kategoria.id === transakcja.idKategorii
                                    )?.nazwa || "Brak kategorii"
                                }
                            </div>

                            <div>
                                Płatność: {
                                    metodyPlatnosci.find(
                                        (metoda) =>
                                            metoda.id === transakcja.idMetodyPlatnosci
                                    )?.nazwa || "Brak metody płatności"
                                }
                            </div>

                            <button
                                type="button"
                                onClick={() =>
                                    rozpocznijEdycjeTransakcji(transakcja)
                                }
                            >
                                Edytuj
                            </button>

                            <button
                                type="button"
                                onClick={() =>
                                    obsluzUsuniecieTransakcji(transakcja.id)
                                }
                            >
                                Usuń
                            </button>

                        </li>
                    ))}
                </ul>
            )}
        </div>

        </div>
    );
}

export default StronaGlowna;