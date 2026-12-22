
import api from "../../serwisy/api";
import "./Kategorie.css";
import { useEffect, useState } from "react";

function Kategorie() {
    const [kategorie, setKategorie] = useState([]);
    const [pokazFormularz, setPokazFormularz] = useState(false);
    const [nazwa, setNazwa] = useState("");
    const [typ, setTyp] = useState("WYDATEK");
    const [kategoriaDoUsuniecia, setKategoriaDoUsuniecia] = useState(null);
    const [komunikatBledu, setKomunikatBledu] = useState(null);
    const [edytowanaKategoria, setEdytowanaKategoria] = useState(null);
    const [stronyKategorii, setStronyKategorii] = useState({
        WYDATEK: 1,
        PRZYCHOD: 1
    });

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

    const otworzDodawanie = () => {
        setEdytowanaKategoria(null);
        setNazwa("");
        setTyp("WYDATEK");
        setPokazFormularz(true);
    };

    const otworzEdycje = (kategoria) => {
        setEdytowanaKategoria(kategoria);
        setNazwa(kategoria.nazwa);
        setTyp(kategoria.typ);
        setPokazFormularz(true);
    };

    const zamknijFormularz = () => {
        setPokazFormularz(false);
        setEdytowanaKategoria(null);
        setNazwa("");
        setTyp("WYDATEK");
    };

    const zapiszKategorie = async () => {
        if (!nazwa.trim()) {
            alert("Podaj nazwę kategorii.");
            return;
        }

        try {
            if (edytowanaKategoria) {
                const odpowiedz = await api.put(
                    `/kategorie/${edytowanaKategoria.id}`,
                    {
                        nazwa: nazwa.trim(),
                        typ: typ
                    }
                );

                setKategorie((poprzednieKategorie) =>
                    poprzednieKategorie.map((kategoria) =>
                        kategoria.id === edytowanaKategoria.id
                            ? odpowiedz.data
                            : kategoria
                    )
                );
            } else {
                const odpowiedz = await api.post("/kategorie", {
                    nazwa: nazwa.trim(),
                    typ: typ
                });

                setKategorie((poprzednieKategorie) => [
                    ...poprzednieKategorie,
                    odpowiedz.data
                ]);
            }

            zamknijFormularz();
        } catch (blad) {
            console.error("Błąd podczas zapisywania kategorii:", blad);
            setKomunikatBledu(
                "Wystąpił błąd podczas zapisywania kategorii."
            );
        }
    };

    const usunKategorie = async (id) => {
        try {
            await api.delete(`/kategorie/${id}`);

            setKategorie((poprzednieKategorie) =>
                poprzednieKategorie.filter(
                    (kategoria) => kategoria.id !== id
                )
            );

            setKategoriaDoUsuniecia(null);
        } catch (blad) {
            if (blad.response?.status === 409) {
                setKomunikatBledu(
                    "Nie można usunąć kategorii, ponieważ jest przypisana do istniejących transakcji."
                );
            } else if (blad.response?.status === 404) {
                setKomunikatBledu("Nie znaleziono kategorii.");
            } else {
                setKomunikatBledu(
                    "Wystąpił błąd podczas usuwania kategorii."
                );
                console.error(blad);
            }
        }
    };


    const wyswietlKategorie = (typKategorii) => {
        const posortowaneKategorie = kategorie
            .filter((kategoria) => kategoria.typ === typKategorii)
            .sort((a, b) =>
                a.nazwa.localeCompare(b.nazwa, "pl", {
                    sensitivity: "base"
                })
            );

        const liczbaNaStrone = 9;
        const liczbaStron = Math.ceil(
            posortowaneKategorie.length / liczbaNaStrone
        );

        const aktualnaStrona = Math.min(
            stronyKategorii[typKategorii],
            Math.max(liczbaStron, 1)
        );

        const indeksPoczatkowy = (aktualnaStrona - 1) * liczbaNaStrone;

        const widoczneKategorie = posortowaneKategorie.slice(
            indeksPoczatkowy,
            indeksPoczatkowy + liczbaNaStrone
        );

        return (
            <>
                <div className="lista-kategorii">
                    {widoczneKategorie.length === 0 ? (
                        <p className="brak-kategorii">
                            Brak kategorii.
                        </p>
                    ) : (
                        widoczneKategorie.map((kategoria) => (
                            <div
                                className="wiersz-kategorii"
                                key={kategoria.id}
                            >
                                <p>{kategoria.nazwa}</p>

                                <div className="przyciski-kategorii-wiersza">
                                    <button
                                        type="button"
                                        className="przycisk-edytuj-kategorie"
                                        onClick={() => otworzEdycje(kategoria)}
                                    >
                                        Edytuj
                                    </button>

                                    <button
                                        type="button"
                                        className="przycisk-usun-kategorie"
                                        onClick={() =>
                                            setKategoriaDoUsuniecia(kategoria)
                                        }
                                    >
                                        Usuń
                                    </button>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                {liczbaStron > 1 && (
                    <div className="paginacja-kategorii">
                        <button
                            type="button"
                            disabled={aktualnaStrona === 1}
                            onClick={() =>
                                setStronyKategorii((poprzednie) => ({
                                    ...poprzednie,
                                    [typKategorii]: aktualnaStrona - 1
                                }))
                            }
                        >
                            Poprzednia
                        </button>

                        <span>
                        Strona {aktualnaStrona} z {liczbaStron}
                    </span>

                        <button
                            type="button"
                            disabled={aktualnaStrona === liczbaStron}
                            onClick={() =>
                                setStronyKategorii((poprzednie) => ({
                                    ...poprzednie,
                                    [typKategorii]: aktualnaStrona + 1
                                }))
                            }
                        >
                            Następna
                        </button>
                    </div>
                )}
            </>
        );
    };

    return (
        <>
            <section className="sekcja-panelu sekcja-kategorii">
                <div className="naglowek-kategorii">
                    <h1>Kategorie</h1>

                    <button
                        type="button"
                        className="przycisk-dodaj-kategorie"
                        onClick={otworzDodawanie}
                    >
                        + Dodaj kategorię
                    </button>
                </div>

                <div className="kontener-kategorii">
                    <div className="karta-kategorii">
                        <h2>Wydatki</h2>
                        {wyswietlKategorie("WYDATEK")}
                    </div>

                    <div className="karta-kategorii">
                        <h2>Przychody</h2>
                        {wyswietlKategorie("PRZYCHOD")}
                    </div>
                </div>

                {pokazFormularz && (
                    <div className="nakladka-formularza">
                        <div className="okienko-kategorii">
                            <h2>
                                {edytowanaKategoria
                                    ? "Edytuj kategorię"
                                    : "Dodaj kategorię"}
                            </h2>

                            <label>Nazwa kategorii</label>
                            <input
                                type="text"
                                value={nazwa}
                                onChange={(e) => setNazwa(e.target.value)}
                                placeholder="Np. Subskrypcje"
                            />

                            <label>Typ kategorii</label>
                            <select
                                value={typ}
                                onChange={(e) => setTyp(e.target.value)}
                                disabled={edytowanaKategoria !== null}
                            >
                                <option value="WYDATEK">Wydatek</option>
                                <option value="PRZYCHOD">Przychód</option>
                            </select>

                            <div className="przyciski-kategorii">
                                <button
                                    type="button"
                                    onClick={zapiszKategorie}
                                >
                                    {edytowanaKategoria ? "Zapisz" : "Dodaj"}
                                </button>

                                <button
                                    type="button"
                                    className="przycisk-anuluj"
                                    onClick={zamknijFormularz}
                                >
                                    Anuluj
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </section>

            {kategoriaDoUsuniecia !== null && (
                <div className="nakladka-potwierdzenia">
                    <div className="okienko-potwierdzenia">
                        <h2>Usunąć kategorię?</h2>

                        <p>
                            Czy na pewno chcesz usunąć kategorię
                            „{kategoriaDoUsuniecia.nazwa}”?
                            Tej operacji nie można cofnąć.
                        </p>

                        <div className="przyciski-potwierdzenia">
                            <button
                                type="button"
                                className="przycisk-anuluj-usuniecie"
                                onClick={() => setKategoriaDoUsuniecia(null)}
                            >
                                Anuluj
                            </button>

                            <button
                                type="button"
                                className="przycisk-potwierdz-usuniecie"
                                onClick={() =>
                                    usunKategorie(kategoriaDoUsuniecia.id)
                                }
                            >
                                Tak, usuń
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {komunikatBledu !== null && (
                <div className="nakladka-potwierdzenia">
                    <div className="okienko-potwierdzenia">
                        <h2>Wystąpił problem</h2>

                        <p>{komunikatBledu}</p>

                        <div className="przyciski-potwierdzenia">
                            <button
                                type="button"
                                className="przycisk-potwierdz-usuniecie"
                                onClick={() => {
                                    setKomunikatBledu(null);
                                    setKategoriaDoUsuniecia(null);
                                }}
                            >
                                Rozumiem
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}

export default Kategorie;
