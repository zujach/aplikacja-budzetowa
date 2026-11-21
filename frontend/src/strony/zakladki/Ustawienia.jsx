import { useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import api from "../../serwisy/api";

function Ustawienia() {
    const { motyw, setMotyw } = useOutletContext();
    const [komunikat, setKomunikat] = useState("");

    const zmienMotyw = async (nowyMotyw) => {
        try {
            const odpowiedz = await api.put("/uzytkownicy/motyw", {
                motyw: nowyMotyw
            });

            setMotyw(odpowiedz.data.motyw);
            setKomunikat("Motyw został zapisany.");
        } catch (blad) {
            console.error("Błąd podczas zmiany motywu:", blad);
            setKomunikat("Nie udało się zapisać motywu.");
        }
    };

    return (
        <div className="ustawienia">
            <h1 className="naglowek-strony">Ustawienia</h1>

            <section className="sekcja-panelu">
                <h2>Wygląd aplikacji</h2>

                <p>Wybierz motyw kolorystyczny aplikacji.</p>

                <div className="wybor-motywu">
                    <button
                        className={motyw === "JASNY" ? "aktywny" : ""}
                        onClick={() => zmienMotyw("JASNY")}
                    >
                        Jasny
                    </button>

                    <button
                        className={motyw === "CIEMNY" ? "aktywny" : ""}
                        onClick={() => zmienMotyw("CIEMNY")}
                    >
                        Ciemny
                    </button>
                </div>

                {komunikat && <p>{komunikat}</p>}
            </section>
        </div>
    );
}

export default Ustawienia;
