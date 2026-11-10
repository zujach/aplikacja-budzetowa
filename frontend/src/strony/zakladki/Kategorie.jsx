import api from "../../serwisy/api";
import "./Kategorie.css";
import { useEffect, useState } from "react";

function Kategorie() {
    const [kategorie, setKategorie] = useState([]);
    const [pokazFormularz, setPokazFormularz] = useState(false);
    const [nazwa, setNazwa] = useState("");
    const [typ, setTyp] = useState("WYDATEK");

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
        if (!window.confirm("Czy na pewno chcesz usunąć tę kategorię?")) {
            return;
        }

        try {
            await api.delete(`/kategorie/${id}`);

            setKategorie((poprzednieKategorie) =>
                poprzednieKategorie.filter((kategoria) => kategoria.id !== id)
            );
        } catch (blad) {
            console.error("Błąd podczas usuwania kategorii:", blad);
            alert("Nie udało się usunąć kategorii.");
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
                                    onClick={() => usunKategorie(kategoria.id)}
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
        </>
    );
}

export default Kategorie;
