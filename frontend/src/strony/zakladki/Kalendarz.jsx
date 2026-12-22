import "./Kalendarz.css";
import { useEffect, useState, useRef } from "react";
import api from "../../serwisy/api";

function Kalendarz() {
    const inputMiesiacaRef = useRef(null);
    const [transakcje, setTransakcje] = useState([]);
    const [wybranaData, setWybranaData] = useState(null);
    const [kategorie, setKategorie] = useState([]);
    const [metodyPlatnosci, setMetodyPlatnosci] = useState([]);
    const [edytowanaTransakcja, setEdytowanaTransakcja] = useState(null);
    const [kwotaTransakcji, setKwotaTransakcji] = useState("");
    const [dataTransakcji, setDataTransakcji] = useState("");
    const [opisTransakcji, setOpisTransakcji] = useState("");
    const [idKategorie, setIdKategorie] = useState([]);
    const [idMetodyPlatnosci, setIdMetodyPlatnosci] = useState("");
    const [idUsuwanejTransakcji, setIdUsuwanejTransakcji] = useState(null);
    const [wyszukiwanaKategoria, setWyszukiwanaKategoria] = useState("");
    const [komunikat, setKomunikat] = useState("");

    const dzisiaj = new Date();

    const [wybranyMiesiac, setWybranyMiesiac] = useState(
        new Date(dzisiaj.getFullYear(), dzisiaj.getMonth(), 1)
    );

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

    const zmienMiesiac = (liczbaMiesiecy) => {
        const nowyMiesiac = new Date(
            wybranyMiesiac.getFullYear(),
            wybranyMiesiac.getMonth() + liczbaMiesiecy,
            1
        );

        const aktualnyMiesiac = new Date(
            dzisiaj.getFullYear(),
            dzisiaj.getMonth(),
            1
        );

        if (nowyMiesiac <= aktualnyMiesiac) {
            setWybranyMiesiac(nowyMiesiac);
        }
    };

    const rok = wybranyMiesiac.getFullYear();
    const miesiac = wybranyMiesiac.getMonth();

    const liczbaDniWMiesiacu = new Date(rok, miesiac + 1, 0).getDate();

    // Poniedziałek = 0, niedziela = 6
    const pierwszyDzienTygodnia =
        (new Date(rok, miesiac, 1).getDay() + 6) % 7;

    const dni = [
        ...Array(pierwszyDzienTygodnia).fill(null),
        ...Array.from(
            { length: liczbaDniWMiesiacu },
            (_, indeks) => indeks + 1
        )
    ];

    // Uzupełnienie ostatniego tygodnia pustymi polami
    while (dni.length % 7 !== 0) {
        dni.push(null);
    }

    const formatujDate = (dzien) => {
        return [
            rok,
            String(miesiac + 1).padStart(2, "0"),
            String(dzien).padStart(2, "0")
        ].join("-");
    };

    const pobierzSumeWydatkow = (dzien) => {
        const data = formatujDate(dzien);

        return transakcje
            .filter(
                (transakcja) =>
                    transakcja.typ === "WYDATEK" &&
                    transakcja.dataTransakcji === data
            )
            .reduce(
                (suma, transakcja) =>
                    suma + Number(transakcja.kwota),
                0
            );
    };

    const pobierzSumePrzychodow = (dzien) => {
        const data = formatujDate(dzien);

        return transakcje
            .filter(
                (transakcja) =>
                    transakcja.typ === "PRZYCHOD" &&
                    transakcja.dataTransakcji === data
            )
            .reduce(
                (suma, transakcja) =>
                    suma + Number(transakcja.kwota),
                0
            );
    };

    const dzisiajData = [
        dzisiaj.getFullYear(),
        String(dzisiaj.getMonth() + 1).padStart(2, "0"),
        String(dzisiaj.getDate()).padStart(2, "0")
    ].join("-");

    const transakcjeWybranegoDnia = wybranaData
        ? transakcje.filter(
            (transakcja) =>
                transakcja.dataTransakcji === wybranaData
        )
        : [];

    const rozpocznijEdycjeTransakcji = (transakcja) => {
        setEdytowanaTransakcja(transakcja);

        setKwotaTransakcji(transakcja.kwota);
        setDataTransakcji(transakcja.dataTransakcji);
        setOpisTransakcji(transakcja.opis || "");
        setIdKategorie((transakcja.idKategorie || []).map(Number));
        setIdMetodyPlatnosci(transakcja.idMetodyPlatnosci || "");

        setKomunikat("");
    };

    const obsluzEdycjeTransakcji = async (e) => {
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

        const dane = {
            idKategorie: idKategorie.map(Number),
            idMetodyPlatnosci: idMetodyPlatnosci
                ? Number(idMetodyPlatnosci)
                : null,
            kwota: Number(kwotaTransakcji),
            typ: edytowanaTransakcja.typ,
            dataTransakcji,
            opis: opisTransakcji
        };

        try {
            const odpowiedz = await api.put(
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

            setEdytowanaTransakcja(null);
            setWybranaData(dataTransakcji);
            setKomunikat("");
        } catch (blad) {
            console.error("Błąd podczas edycji transakcji:", blad);
            setKomunikat("Nie udało się zapisać zmian.");
        }
    };

    const potwierdzUsuniecie = async () => {
        try {
            await api.delete(`/transakcje/${idUsuwanejTransakcji}`);

            setTransakcje((poprzednie) =>
                poprzednie.filter(
                    (transakcja) => transakcja.id !== idUsuwanejTransakcji
                )
            );

            setIdUsuwanejTransakcji(null);
        } catch (blad) {
            console.error("Błąd podczas usuwania transakcji:", blad);
        }
    };

    const usunTransakcje = (id) => {
        console.log("Kliknięto Usuń, ID transakcji:", id);
        setIdUsuwanejTransakcji(id);
    };

    return (
        <div className="strona-kalendarza">
            <section className="karta-kalendarza">
                <div className="naglowek-kalendarza">
                    <button
                        type="button"
                        className="przycisk-miesiaca"
                        onClick={() => zmienMiesiac(-1)}
                        title="Poprzedni miesiąc"
                    >
                        &#10094;
                    </button>

                    <div
                        className="wybor-miesiaca"
                        onClick={() => inputMiesiacaRef.current?.showPicker()}
                    >
                        <span>
                            {wybranyMiesiac.toLocaleDateString("pl-PL", {
                                month: "long",
                                year: "numeric"
                            })}
                        </span>

                        <input
                            ref={inputMiesiacaRef}
                            type="month"
                            className="ukryty-input-miesiaca"
                            value={`${rok}-${String(miesiac + 1).padStart(2, "0")}`}
                            max={`${dzisiaj.getFullYear()}-${String(dzisiaj.getMonth() + 1).padStart(2, "0")}`}
                            onChange={(e) => {
                                if (!e.target.value) return;

                                const [wybranyRok, wybranyNumerMiesiaca] =
                                    e.target.value.split("-");

                                setWybranyMiesiac(
                                    new Date(
                                        Number(wybranyRok),
                                        Number(wybranyNumerMiesiaca) - 1,
                                        1
                                    )
                                );
                            }}
                        />
                    </div>

                    <button
                        type="button"
                        className="przycisk-miesiaca"
                        onClick={() => zmienMiesiac(1)}
                        title="Następny miesiąc"
                        disabled={
                            wybranyMiesiac.getFullYear() === dzisiaj.getFullYear() &&
                            wybranyMiesiac.getMonth() === dzisiaj.getMonth()
                        }
                    >
                        &#10095;
                    </button>
                </div>

                <div className="siatka-kalendarza">
                    {["Pon", "Wt", "Śr", "Czw", "Pt", "Sob", "Niedz"].map(
                        (dzien) => (
                            <div
                                key={dzien}
                                className="nazwa-dnia-tygodnia"
                            >
                                {dzien}
                            </div>
                        )
                    )}

                    {dni.map((dzien, indeks) => {
                        if (dzien === null) {
                            return (
                                <div
                                    key={`pusty-${indeks}`}
                                    className="pole-kalendarza puste-pole"
                                />
                            );
                        }

                        const sumaWydatkow = pobierzSumeWydatkow(dzien);
                        const sumaPrzychodow = pobierzSumePrzychodow(dzien);
                        const czyDzisiaj = formatujDate(dzien) === dzisiajData;

                        return (
                            <div
                                key={dzien}
                                className={`pole-kalendarza ${
                                    czyDzisiaj ? "dzisiejszy-dzien" : ""
                                }`}
                                onClick={() => setWybranaData(formatujDate(dzien))}
                            >
                                <span className="numer-dnia">
                                    {dzien}
                                </span>

                                {(sumaWydatkow > 0 || sumaPrzychodow > 0) && (
                                    <div className="kwoty-dnia">
                                        {sumaWydatkow > 0 && (
                                            <span className="kwota-dnia kwota-wydatek">
                                                −{sumaWydatkow.toLocaleString("pl-PL", {
                                                    minimumFractionDigits: 2,
                                                maximumFractionDigits: 2
                                                })} zł
                                            </span>
                                        )}
                                        {sumaPrzychodow > 0 && (
                                            <span className="kwota-dnia kwota-przychod">
                                                +{sumaPrzychodow.toLocaleString("pl-PL", {
                                                    minimumFractionDigits: 2,
                                                    maximumFractionDigits: 2
                                                })} zł
                                            </span>
                                        )}
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            </section>
            {wybranaData && (
                <div
                    className="tlo-okienka-wydatkow"
                    onClick={() => setWybranaData(null)}
                >
                    <div
                        className="okienko-wydatkow"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="naglowek-okienka-wydatkow">
                            <h2>
                                Transakcje z dnia{" "}
                                {(() => {
                                    const [rok, miesiac, dzien] = wybranaData.split("-");
                                    return `${dzien}.${miesiac}.${rok}`;
                                })()}
                            </h2>

                            <button
                                type="button"
                                onClick={() => setWybranaData(null)}
                            >
                                ×
                            </button>
                        </div>

                        {transakcjeWybranegoDnia.length === 0 ? (
                            <p className="brak-wydatkow">
                                Brak transakcji w tym dniu.
                            </p>
                        ) : (
                            <div className="lista-wydatkow-dnia">
                                {transakcjeWybranegoDnia.map((transakcja) => (
                                    <div className="element-wydatku-dnia" key={transakcja.id}>
                                        <div className="informacje-wydatku-dnia">
                                            <span>{transakcja.opis || "Bez opisu"}</span>

                                            <strong className={
                                                transakcja.typ === "WYDATEK"
                                                    ? "kwota-wydatek"
                                                    : "kwota-przychod"
                                            }>
                                                {transakcja.typ === "WYDATEK" ? "−" : "+"}
                                                {Number(transakcja.kwota).toLocaleString("pl-PL", {
                                                    minimumFractionDigits: 2,
                                                    maximumFractionDigits: 2
                                                })} zł
                                            </strong>
                                        </div>

                                        <div className="przyciski-wydatku-dnia">
                                            <button
                                                type="button"
                                                className="przycisk-edytuj-wydatek"
                                                onClick={() => rozpocznijEdycjeTransakcji(transakcja)}
                                            >
                                                Edytuj
                                            </button>

                                            <button
                                                type="button"
                                                className="przycisk-edytuj-wydatek"
                                                onClick={() => usunTransakcje(transakcja.id)}
                                            >
                                                Usuń
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            )}
            {edytowanaTransakcja && (
                <div className="tlo-okienka"
                     onClick={() => setPokazFormularz(false)}>
                    <div className="okienko-wydatku"
                        onClick={(e) => e.stopPropagation()}>
                        <div className="naglowek-okienka-wydatkow">
                            <h2>
                                Edytuj {edytowanaTransakcja.typ === "WYDATEK" ? "wydatek" : "przychód"}
                            </h2>

                            <button
                                type="button"
                                onClick={() => setEdytowanaTransakcja(null)}
                            >
                                ×
                            </button>
                        </div>

                        <form onSubmit={obsluzEdycjeTransakcji}>
                            <div>
                                <label>Kwota</label>
                                <input
                                    type="number"
                                    step="0.01"
                                    value={kwotaTransakcji}
                                    onChange={(e) => setKwotaTransakcji(e.target.value)}
                                />
                            </div>

                            <div>
                                <label>Data</label>
                                <input
                                    type="date"
                                    value={dataTransakcji}
                                    onChange={(e) => setDataTransakcji(e.target.value)}
                                />
                            </div>

                            <div className="wybor-wielu-kategorii">
                                <label>Kategorie</label>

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
                                            .filter((kategoria) => kategoria.typ === edytowanaTransakcja.typ)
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
                                                            if (e.target.checked) {
                                                                setIdKategorie((poprzednie) => [
                                                                    ...poprzednie,
                                                                    Number(kategoria.id)
                                                                ]);
                                                            } else {
                                                                setIdKategorie((poprzednie) =>
                                                                    poprzednie.filter(
                                                                        (id) => id !== Number(kategoria.id)
                                                                    )
                                                                );
                                                            }
                                                            setWyszukiwanaKategoria("");
                                                        }}
                                                    />

                                                    {kategoria.nazwa}
                                                </label>
                                            ))}
                                    </div>
                                </details>
                            </div>

                            <div>
                                <label>Metoda płatności</label>
                                <select
                                    value={idMetodyPlatnosci}
                                    onChange={(e) => setIdMetodyPlatnosci(e.target.value)}
                                >
                                    <option value="">Wybierz metodę płatności</option>

                                    {metodyPlatnosci.map((metoda) => (
                                        <option key={metoda.id} value={metoda.id}>
                                            {metoda.nazwa}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label>Opis</label>
                                <input
                                    type="text"
                                    value={opisTransakcji}
                                    onChange={(e) => setOpisTransakcji(e.target.value)}
                                />
                            </div>

                            {komunikat && (
                                <p className="komunikat">{komunikat}</p>
                            )}

                            <div className="przyciski-okienka">
                                <button type="submit">
                                    Zapisz zmiany
                                </button>

                                <button
                                    type="button"
                                    className="przycisk-anuluj"
                                    onClick={() => {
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
            {idUsuwanejTransakcji !== null && (
                <div
                    className="tlo-okienka-potwierdzenia"
                    onClick={() => setIdUsuwanejTransakcji(null)}
                >
                    <div
                        className="okienko-potwierdzenia"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <h2>Usuń wydatek</h2>

                        <p>Czy na pewno chcesz usunąć ten wydatek?</p>

                        <div className="przyciski-potwierdzenia">
                            <button
                                type="button"
                                className="przycisk-anuluj-usuniecie"
                                onClick={() => setIdUsuwanejTransakcji(null)}
                            >
                                Anuluj
                            </button>

                            <button
                                type="button"
                                className="przycisk-potwierdz-usuniecie"
                                onClick={potwierdzUsuniecie}
                            >
                                Usuń
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Kalendarz;
