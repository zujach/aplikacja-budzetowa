package org.example.budzet.platnoscCykliczna;

import org.example.budzet.transakcja.Transakcja;
import org.example.budzet.transakcja.TransakcjaRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.List;

@Service
public class RealizatorPlatnosciCyklicznych {

    private final PlatnoscCyklicznaRepository platnoscRepository;
    private final TransakcjaRepository transakcjaRepository;

    public RealizatorPlatnosciCyklicznych(
            PlatnoscCyklicznaRepository platnoscRepository,
            TransakcjaRepository transakcjaRepository
    ) {
        this.platnoscRepository = platnoscRepository;
        this.transakcjaRepository = transakcjaRepository;
    }

    @Transactional
    public void realizujPlatnosci() {

        LocalDate dzisiaj = LocalDate.now();

        List<PlatnoscCykliczna> platnosci =
                platnoscRepository
                        .findByCzyAktywneTrueAndNastepnaPlatnoscLessThanEqual(
                                dzisiaj
                        );

        for (PlatnoscCykliczna platnosc : platnosci) {

            LocalDate termin = platnosc.getNastepnaPlatnosc();

            while (!termin.isAfter(dzisiaj)) {

                if (platnosc.getDataZakonczenia() != null
                        && termin.isAfter(platnosc.getDataZakonczenia())) {
                    platnosc.setCzyAktywne(false);
                    break;
                }

                boolean istnieje =
                        transakcjaRepository
                                .existsByIdOplatyCyklicznejAndDataTransakcji(
                                        platnosc.getId(),
                                        termin
                                );

                if (!istnieje) {
                    Transakcja transakcja = new Transakcja();

                    transakcja.setIdUzytkownika(
                            platnosc.getIdUzytkownika()
                    );

                    transakcja.setIdKategorii(
                            platnosc.getIdKategorii()
                    );

                    transakcja.setIdKategorie(
                            platnosc.getIdKategorii() == null
                                    ? new HashSet<>()
                                    : new HashSet<>(
                                    List.of(platnosc.getIdKategorii())
                            )
                    );

                    transakcja.setIdMetodyPlatnosci(
                            platnosc.getIdMetodyPlatnosci()
                    );

                    transakcja.setIdOplatyCyklicznej(
                            platnosc.getId()
                    );

                    transakcja.setKwota(platnosc.getKwota());
                    transakcja.setTyp("WYDATEK");
                    transakcja.setDataTransakcji(termin);
                    transakcja.setOpis(platnosc.getNazwa());
                    transakcja.setDodano(LocalDateTime.now());

                    transakcjaRepository.save(transakcja);
                }

                termin = KalkulatorPlatnosci.obliczNastepnaDate(
                        platnosc.getDataRozpoczecia(),
                        termin,
                        platnosc.getCzestotliwosc()
                );

                platnosc.setNastepnaPlatnosc(termin);
            }

            if (platnosc.getDataZakonczenia() != null
                    && termin.isAfter(platnosc.getDataZakonczenia())) {
                platnosc.setCzyAktywne(false);
            }

            platnoscRepository.save(platnosc);
        }
    }
}
