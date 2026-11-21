import api from "../../serwisy/api";
import "./Kategorie.css";
import { useEffect, useState } from "react";

function Kategorie() {
    const [kategorie, setKategorie] = useState([]);
    const [pokazFormularz, setPokazFormularz] = useState(false);
    const [nazwa, setNazwa] = useState("");
    const [typ, setTyp] = useState("WYDATEK")
    const [kategoriaDoUsuniecia, setKategoriaDoUsuniecia] = useState(null);
    const [komunikatBledu, setKomunikatBledu] = useState(null);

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

    const dodajKategorie = async () => {
        if (!nazwa.trim()) {
            alert("Podaj nazwę kategorii.");
            return;
        }

        try {
            const odpowiedz = await api.post("/kategorie", {
                nazwa: nazwa.trim(),
                typ: typ
            });

            console.log("Dodano kategorię:", odpowiedz.data);
            setKategorie((poprzednieKategorie) => [
                ...poprzednieKategorie,
                odpowiedz.data
            ]);

            setNazwa("");
            setPokazFormularz(false);
        } catch (blad) {
            console.error("Błąd podczas dodawania kategorii:", blad);
        }
    };

    const usunKategorie = async (id) => {
        try {
            await api.delete(`/kategorie/${id}`);

            setKategorie((poprzednieKategorie) =>
                poprzednieKategorie.filter((kategoria) => kategoria.id !== id)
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
                setKomunikatBledu("Wystąpił błąd podczas usuwania kategorii.");
                console.error(blad);
            }
        }
    };

    return (
        <>
            <h1 className="naglowek-strony">Kategorie</h1>
            <section className="sekcja-panelu">

                <h2>Kategorie wydatków</h2>

                <div>
                    {kategorie
                        .filter((kategoria) => kategoria.typ === "WYDATEK")
                        .map((kategoria) => (
                            <div className="wiersz-kategorii" key={kategoria.id}>
                                <p>{kategoria.nazwa}</p>
                                <button
                                    type="button"
                                    onClick={() => setKategoriaDoUsuniecia(kategoria)}
                                >
                                    Usuń
                                </button>
                            </div>
                        ))}
                </div>

                <h2>Kategorie dochodów</h2>

                <div>
                    {kategorie
                        .filter((kategoria) => kategoria.typ === "DOCHOD")
                        .map((kategoria) => (
                            <div className="wiersz-kategorii" key={kategoria.id}>
                                <p>{kategoria.nazwa}</p>
                                <button
                                    type="button"
                                    onClick={() => usunKategorie(kategoria.id)}
                                >
                                    Usuń
                                </button>
                            </div>
                        ))}
                </div>

                <button
                    type="button"
                    className="przycisk-dodaj-kategorie"
                    onClick={() => setPokazFormularz(true)}
                >
                    + Dodaj kategorię
                </button>

                {pokazFormularz && (
                    <div className="okienko-kategorii">
                        <h2>Dodaj kategorię</h2>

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
                        >
                            <option value="WYDATEK">Wydatek</option>
                            <option value="DOCHOD">Dochód</option>
                        </select>

                        <div className="przyciski-kategorii">
                            <button
                                type="button"
                                onClick={dodajKategorie}
                            >
                                Dodaj
                            </button>

                            <button
                                type="button"
                                className="przycisk-anuluj"
                                onClick={() => setPokazFormularz(false)}
                            >
                                Anuluj
                            </button>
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
                                onClick={() => usunKategorie(kategoriaDoUsuniecia.id)}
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
                        <h2>Nie można usunąć kategorii</h2>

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
