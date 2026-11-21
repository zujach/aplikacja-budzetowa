import "./Statystyki.css";
import { useEffect, useState } from "react";
import api from "../../serwisy/api";
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell
} from "recharts";

function Statystyki() {
    const [transakcje, setTransakcje] = useState([]);
    const [kategorie, setKategorie] = useState([]);
    const [okres, setOkres] = useState("miesiac");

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

    const dzisiaj = new Date();

    const poczatekMiesiaca = new Date(
        dzisiaj.getFullYear(),
        dzisiaj.getMonth(),
        1
    );

    const poczatekPoprzedniegoMiesiaca = new Date(
        dzisiaj.getFullYear(),
        dzisiaj.getMonth() - 1,
        1
    );

    const poczatekTrzechMiesiecy = new Date(
        dzisiaj.getFullYear(),
        dzisiaj.getMonth() - 2,
        1
    );

    const poczatekSzostuMiesiecy = new Date(
        dzisiaj.getFullYear(),
        dzisiaj.getMonth() - 5,
        1
    );

    const poczatekRoku = new Date(
        dzisiaj.getFullYear(),
        0,
        1
    );

    const formatujDate = (data) => {
        const rok = data.getFullYear();
        const miesiac = String(data.getMonth() + 1).padStart(2, "0");
        const dzien = String(data.getDate()).padStart(2, "0");

        return `${rok}-${miesiac}-${dzien}`;
    };

    const zakresy = {
        miesiac: formatujDate(poczatekMiesiaca),
        poprzedni: formatujDate(poczatekPoprzedniegoMiesiaca),
        trzyMiesiace: formatujDate(poczatekTrzechMiesiecy),
        szescMiesiecy: formatujDate(poczatekSzostuMiesiecy),
        rok: formatujDate(poczatekRoku)
    };

    const dzisiajString = formatujDate(dzisiaj);

    const poczatekOkresu = zakresy[okres];

    const przefiltrowaneTransakcje = transakcje.filter(
        (transakcja) =>
            transakcja.dataTransakcji >= poczatekOkresu &&
            transakcja.dataTransakcji <= dzisiajString &&
            (
                okres !== "poprzedni" ||
                transakcja.dataTransakcji < zakresy.miesiac
            )
    );

    const przychody = przefiltrowaneTransakcje
        .filter((transakcja) => transakcja.typ === "PRZYCHOD")
        .reduce((suma, transakcja) => suma + Number(transakcja.kwota), 0);

    const wydatki = przefiltrowaneTransakcje
        .filter((transakcja) => transakcja.typ === "WYDATEK")
        .reduce((suma, transakcja) => suma + Number(transakcja.kwota), 0);

    const bilans = przychody - wydatki;

    const dniPoprzedniegoMiesiaca = Math.min(
        dzisiaj.getDate(),
        new Date(dzisiaj.getFullYear(), dzisiaj.getMonth(), 0).getDate()
    );

    const koniecPoprzedniegoMiesiaca = formatujDate(
        new Date(
            dzisiaj.getFullYear(),
            dzisiaj.getMonth() - 1,
            dniPoprzedniegoMiesiaca
        )
    );

    const wydatkiBiezacegoMiesiaca = transakcje
        .filter(
            (t) =>
                t.typ === "WYDATEK" &&
                t.dataTransakcji >= zakresy.miesiac &&
                t.dataTransakcji <= dzisiajString
        )
        .reduce((suma, t) => suma + Number(t.kwota), 0);

    const wydatkiPoprzedniegoMiesiaca = transakcje
        .filter(
            (t) =>
                t.typ === "WYDATEK" &&
                t.dataTransakcji >= zakresy.poprzedni &&
                t.dataTransakcji <= koniecPoprzedniegoMiesiaca
        )
        .reduce((suma, t) => suma + Number(t.kwota), 0);

    const roznicaWydatkow =
        wydatkiBiezacegoMiesiaca - wydatkiPoprzedniegoMiesiaca;

    const procentowaZmianaWydatkow =
        wydatkiPoprzedniegoMiesiaca > 0
            ? (roznicaWydatkow / wydatkiPoprzedniegoMiesiaca) * 100
            : null;

    const stopaOszczednosci =
        przychody > 0 ? (bilans / przychody) * 100 : 0;

    const nazwyMiesiecy = [
        "Sty", "Lut", "Mar", "Kwi", "Maj", "Cze",
        "Lip", "Sie", "Wrz", "Paź", "Lis", "Gru"
    ];

    const liczbaMiesiecy = {
        miesiac: 1,
        poprzedni: 1,
        trzyMiesiace: 3,
        szescMiesiecy: 6,
        rok: 12
    };

    const daneWykresu = Array.from(
        { length: liczbaMiesiecy[okres] },
        (_, indeks) => {
            const data = new Date(
                dzisiaj.getFullYear(),
                dzisiaj.getMonth() - liczbaMiesiecy[okres] + 1 + indeks,
                1
            );

            const rok = data.getFullYear();
            const miesiac = data.getMonth();

            const transakcjeMiesiaca = przefiltrowaneTransakcje.filter(
                (transakcja) => {
                    const dataTransakcji = new Date(
                        transakcja.dataTransakcji + "T00:00:00"
                    );

                    return (
                        dataTransakcji.getFullYear() === rok &&
                        dataTransakcji.getMonth() === miesiac
                    );
                }
            );

            return {
                miesiac: nazwyMiesiecy[miesiac],
                przychody: transakcjeMiesiaca
                    .filter((t) => t.typ === "PRZYCHOD")
                    .reduce((suma, t) => suma + Number(t.kwota), 0),
                wydatki: transakcjeMiesiaca
                    .filter((t) => t.typ === "WYDATEK")
                    .reduce((suma, t) => suma + Number(t.kwota), 0)
            };
        }
    );

    const formatujKwote = (kwota) =>
        kwota.toLocaleString("pl-PL", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        }) + " zł";

    const daneWydatkowWedlugKategorii = przefiltrowaneTransakcje
        .filter((transakcja) => transakcja.typ === "WYDATEK")
        .reduce((wynik, transakcja) => {
            const kategorieTransakcji = transakcja.idKategorie || [];

            if (kategorieTransakcji.length === 0) {
                return wynik;
            }

            const kwotaNaKategorie =
                Number(transakcja.kwota) / kategorieTransakcji.length;

            kategorieTransakcji.forEach((idKategorii) => {
                const kategoria = wynik.find(
                    (element) => element.id === idKategorii
                );

                if (kategoria) {
                    kategoria.kwota += kwotaNaKategorie;
                } else {
                    wynik.push({
                        id: idKategorii,
                        nazwa: kategorie.find(
                            (element) => element.id === idKategorii
                        )?.nazwa || `Kategoria ${idKategorii}`,
                        kwota: kwotaNaKategorie
                    });
                }
            });

            return wynik;
        }, []);

    const koloryWykresu = [
        "#5170ff",
        "#21966b",
        "#dc5263",
        "#f0a23b",
        "#9167d8",
        "#35a6b5",
        "#e47ca8",
        "#8b9bb5"
    ];

    return (
        <div className="strona-statystyk">
            <h1 className="naglowek-strony">Statystyki</h1>

            <section className="karta-statystyk">
                <div className="naglowek-statystyk">
                    <h2>Podsumowanie finansowe</h2>

                    <select
                        value={okres}
                        onChange={(e) => setOkres(e.target.value)}
                    >
                        <option value="miesiac">Ten miesiąc</option>
                        <option value="poprzedni">Poprzedni miesiąc</option>
                        <option value="trzyMiesiace">Ostatnie 3 miesiące</option>
                        <option value="szescMiesiecy">Ostatnie 6 miesięcy</option>
                        <option value="rok">Ten rok</option>
                    </select>
                </div>

                <div className="siatka-podsumowania">
                    <div className="kafelek-statystyk">
                        <span>Przychody</span>
                        <strong className="wartosc-przychodow">
                            {formatujKwote(przychody)}
                        </strong>
                    </div>

                    <div className="kafelek-statystyk">
                        <span>Wydatki</span>
                        <strong className="wartosc-wydatkow">
                            {formatujKwote(wydatki)}
                        </strong>
                    </div>

                    <div className="kafelek-statystyk">
                        <span>Porównanie z poprzednim miesiącem</span>

                        <strong
                            className={
                                roznicaWydatkow > 0
                                    ? "wartosc-wydatkow"
                                    : roznicaWydatkow < 0
                                        ? "wartosc-przychodow"
                                        : "wartosc-bilansu"
                            }
                        >
                            {roznicaWydatkow > 0
                                ? "↑ "
                                : roznicaWydatkow < 0
                                    ? "↓ "
                                    : ""}
                            {formatujKwote(Math.abs(roznicaWydatkow))}
                        </strong>

                        <span>
                            {procentowaZmianaWydatkow === null
                                ? wydatkiBiezacegoMiesiaca === 0
                                    ? "Brak wydatków w obu porównywanych okresach"
                                    : "Brak wydatków w poprzednim miesiącu"
                                : roznicaWydatkow > 0
                                    ? `Wydajesz o ${Math.abs(procentowaZmianaWydatkow).toFixed(1)}% więcej`
                                    : roznicaWydatkow < 0
                                        ? `Wydajesz o ${Math.abs(procentowaZmianaWydatkow).toFixed(1)}% mniej`
                                        : "Wydatki pozostały bez zmian"}
                        </span>
                    </div>

                    <div className="kafelek-statystyk">
                        <span>Bilans</span>
                        <strong className="wartosc-bilansu">
                            {formatujKwote(bilans)}
                        </strong>
                    </div>

                    <div className="kafelek-statystyk">
                        <span>Stopa oszczędności</span>
                        <strong className="wartosc-oszczednosci">
                            {stopaOszczednosci.toLocaleString("pl-PL", {
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 2
                            })}%
                        </strong>
                    </div>
                </div>
            </section>
            <section className="karta-statystyk karta-wykresu">
                <div className="naglowek-statystyk">
                    <h2>Przychody i wydatki w czasie</h2>
                </div>

                <div className="kontener-wykresu">
                    <ResponsiveContainer width="100%" height={350}>
                        <BarChart data={daneWykresu}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} />

                            <XAxis dataKey="miesiac" />

                            <YAxis
                                tickFormatter={(wartosc) =>
                                    `${wartosc.toLocaleString("pl-PL")} zł`
                                }
                            />

                            <Tooltip
                                formatter={(wartosc) => [
                                    `${Number(wartosc).toLocaleString("pl-PL", {
                                        minimumFractionDigits: 2,
                                        maximumFractionDigits: 2
                                    })} zł`
                                ]}
                            />

                            <Legend />

                            <Bar
                                dataKey="przychody"
                                name="Przychody"
                                fill="#21966b"
                                radius={[5, 5, 0, 0]}
                            />

                            <Bar
                                dataKey="wydatki"
                                name="Wydatki"
                                fill="#dc5263"
                                radius={[5, 5, 0, 0]}
                            />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </section>
            <section className="karta-statystyk karta-wykresu">
                <div className="naglowek-statystyk">
                    <h2>Wydatki według kategorii</h2>
                </div>

                {daneWydatkowWedlugKategorii.length > 0 ? (
                    <div className="wykres-kolowy">
                        <ResponsiveContainer width="100%" height={350}>
                            <PieChart>
                                <Pie
                                    data={daneWydatkowWedlugKategorii}
                                    dataKey="kwota"
                                    nameKey="nazwa"
                                    cx="50%"
                                    cy="50%"
                                    outerRadius={120}
                                    paddingAngle={3}
                                >
                                    {daneWydatkowWedlugKategorii.map((element, indeks) => (
                                        <Cell
                                            key={element.id}
                                            fill={koloryWykresu[indeks % koloryWykresu.length]}
                                        />
                                    ))}
                                </Pie>

                                <Tooltip
                                    formatter={(wartosc) => [
                                        `${Number(wartosc).toLocaleString("pl-PL", {
                                            minimumFractionDigits: 2,
                                            maximumFractionDigits: 2
                                        })} zł`
                                    ]}
                                />

                                <Legend />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                ) : (
                    <p className="brak-danych-statystyk">
                        Brak wydatków w wybranym okresie.
                    </p>
                )}
            </section>
        </div>
    );
}

export default Statystyki;
