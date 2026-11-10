import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Logowanie from "./strony/Logowanie";
import Rejestracja from "./strony/Rejestracja";
import StronaGlowna from "./strony/StronaGlowna";
import Budzet from "./strony/zakladki/Budzet";
import Kategorie from "./strony/zakladki/Kategorie";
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
                    <Route path="/kategorie" element={<Kategorie />} />
                </Route>
            </Routes>
        </BrowserRouter>
    );
}

export default App;