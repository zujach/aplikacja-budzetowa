import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Logowanie from "./strony/Logowanie";
import Rejestracja from "./strony/Rejestracja";
import StronaGlowna from "./strony/StronaGlowna";
import Budzet from "./strony/zakladki/Budzet";
import Kalendarz from "./strony/zakladki/Kalendarz";
import Statystyki from "./strony/zakladki/Statystyki";
import Kategorie from "./strony/zakladki/Kategorie";
import PlatnosciCykliczne from "./strony/zakladki/PlatnosciCykliczne";
import Ustawienia from "./strony/zakladki/Ustawienia";
import ChronionaTrasa from "./komponenty/ChronionaTrasa";

function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/logowanie" element={<Logowanie />} />
                <Route path="/rejestracja" element={<Rejestracja />} />

                <Route
                    element={
                        <ChronionaTrasa>
                            <StronaGlowna />
                        </ChronionaTrasa>
                    }
                >
                    <Route path="/strona-glowna" element={<Navigate to="/budzet" replace />} />
                    <Route path="/budzet" element={<Budzet />} />
                    <Route path="/kalendarz" element={<Kalendarz />} />
                    <Route path="/statystyki" element={<Statystyki />} />
                    <Route path="/platnosci-cykliczne" element={<PlatnosciCykliczne />} />
                    <Route path="/kategorie" element={<Kategorie />} />
                    <Route path="/ustawienia" element={<Ustawienia />} />
                </Route>
            </Routes>
        </BrowserRouter>
    );
}

export default App;