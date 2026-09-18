import { BrowserRouter, Routes, Route } from "react-router-dom";
import Logowanie from "./strony/Logowanie";
import Rejestracja from "./strony/Rejestracja";
import StronaGlowna from "./strony/StronaGlowna";
import ChronionaTrasa from "./komponenty/ChronionaTrasa";

function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/logowanie" element={<Logowanie />} />
                <Route path="/rejestracja" element={<Rejestracja />} />
                <Route
                    path="/strona-glowna"
                    element={
                        <ChronionaTrasa>
                            <StronaGlowna />
                        </ChronionaTrasa>
                    }
                />
            </Routes>
        </BrowserRouter>
    );
}

export default App;