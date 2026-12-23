package org.example.budzet.platnoscCykliczna;

import jakarta.servlet.http.HttpSession;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/platnosci-cykliczne")
public class PlatnoscCyklicznaController {

    private final PlatnoscCyklicznaService service;

    public PlatnoscCyklicznaController(
            PlatnoscCyklicznaService service
    ) {
        this.service = service;
    }

    @GetMapping
    public ResponseEntity<List<PlatnoscCykliczna>> pobierzWszystkie(
            HttpSession sesja
    ) {
        Long idUzytkownika =
                (Long) sesja.getAttribute("idUzytkownika");

        if (idUzytkownika == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        return ResponseEntity.ok(
                service.pobierzWszystkie(idUzytkownika)
        );
    }

    @GetMapping("/aktywne")
    public ResponseEntity<List<PlatnoscCykliczna>> pobierzAktywne(
            HttpSession sesja
    ) {
        Long idUzytkownika =
                (Long) sesja.getAttribute("idUzytkownika");

        if (idUzytkownika == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        return ResponseEntity.ok(
                service.pobierzAktywne(idUzytkownika)
        );
    }

    @PostMapping
    public ResponseEntity<PlatnoscCykliczna> dodaj(
            @RequestBody PlatnoscCykliczna platnosc,
            HttpSession sesja
    ) {
        Long idUzytkownika =
                (Long) sesja.getAttribute("idUzytkownika");

        if (idUzytkownika == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        if (!poprawneDane(platnosc)) {
            return ResponseEntity.badRequest().build();
        }

        platnosc.setId(null);
        platnosc.setCzyAktywne(Boolean.TRUE);

        platnosc.setNastepnaPlatnosc(
                KalkulatorPlatnosci.obliczNastepnaDate(
                        platnosc.getDataRozpoczecia(),
                        LocalDate.now(),
                        platnosc.getCzestotliwosc()
                )
        );

        return ResponseEntity.ok(
                service.zapisz(platnosc, idUzytkownika)
        );
    }

    @PutMapping("/{id}")
    public ResponseEntity<PlatnoscCykliczna> edytuj(
            @PathVariable Long id,
            @RequestBody PlatnoscCykliczna platnosc,
            HttpSession sesja
    ) {
        Long idUzytkownika =
                (Long) sesja.getAttribute("idUzytkownika");

        if (idUzytkownika == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        if (!poprawneDane(platnosc)) {
            return ResponseEntity.badRequest().build();
        }

        return service.pobierzPoId(id, idUzytkownika)
                .map(istniejaca -> {

                    boolean zmienionoHarmonogram =
                            !istniejaca.getDataRozpoczecia().equals(
                                    platnosc.getDataRozpoczecia()
                            )
                                    || !istniejaca.getCzestotliwosc().equals(
                                    platnosc.getCzestotliwosc()
                            );

                    istniejaca.setNazwa(platnosc.getNazwa());
                    istniejaca.setKwota(platnosc.getKwota());
                    istniejaca.setIdKategorii(
                            platnosc.getIdKategorii()
                    );
                    istniejaca.setIdMetodyPlatnosci(
                            platnosc.getIdMetodyPlatnosci()
                    );
                    istniejaca.setCzestotliwosc(
                            platnosc.getCzestotliwosc()
                    );
                    istniejaca.setDataRozpoczecia(
                            platnosc.getDataRozpoczecia()
                    );
                    istniejaca.setDataZakonczenia(
                            platnosc.getDataZakonczenia()
                    );

                    if (zmienionoHarmonogram) {
                        istniejaca.setNastepnaPlatnosc(
                                KalkulatorPlatnosci.obliczNastepnaDate(
                                        platnosc.getDataRozpoczecia(),
                                        LocalDate.now(),
                                        platnosc.getCzestotliwosc()
                                )
                        );
                    }

                    return ResponseEntity.ok(
                            service.zapisz(istniejaca, idUzytkownika)
                    );
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> usun(
            @PathVariable Long id,
            HttpSession sesja
    ) {
        Long idUzytkownika =
                (Long) sesja.getAttribute("idUzytkownika");

        if (idUzytkownika == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        try {
            service.usun(id, idUzytkownika);
            return ResponseEntity.noContent().build();
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        }
    }

    private boolean poprawneDane(PlatnoscCykliczna platnosc) {

        if (platnosc == null) {
            return false;
        }

        if (platnosc.getNazwa() == null
                || platnosc.getNazwa().isBlank()
                || platnosc.getNazwa().length() > 200) {
            return false;
        }

        if (platnosc.getKwota() == null
                || platnosc.getKwota().signum() <= 0
                || platnosc.getKwota().scale() > 2
                || platnosc.getKwota().precision() > 12) {
            return false;
        }

        if (platnosc.getCzestotliwosc() == null
                || platnosc.getDataRozpoczecia() == null) {
            return false;
        }

        try {
            CzestotliwoscPlatnosci.valueOf(
                    platnosc.getCzestotliwosc()
            );
        } catch (IllegalArgumentException e) {
            return false;
        }

        return platnosc.getDataZakonczenia() == null
                || !platnosc.getDataZakonczenia().isBefore(
                platnosc.getDataRozpoczecia()
        );
    }
}
