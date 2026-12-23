package org.example.budzet.transakcja;

import org.springframework.stereotype.Service;
import org.example.budzet.bezpieczenstwo.BladWalidacjiException;
import org.example.budzet.bezpieczenstwo.WeryfikatorWlasnosci;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.List;
import java.util.HashSet;
import java.util.Objects;

@Service
public class TransakcjaService {

    private final TransakcjaRepository transakcjaRepository;
    private final WeryfikatorWlasnosci weryfikator;

    public TransakcjaService(
            TransakcjaRepository transakcjaRepository,
            WeryfikatorWlasnosci weryfikator) {

        this.transakcjaRepository = transakcjaRepository;
        this.weryfikator = weryfikator;
    }

    private BigDecimal zaokraglij(BigDecimal kwota) {
        return kwota == null ? null : kwota.setScale(2, RoundingMode.HALF_UP);
    }

    /**
     * Sprawdza dane transakcji po stronie serwera. Powiązanie z płatnością cykliczną
     * jest weryfikowane tylko wtedy, gdy się zmienia (starsze transakcje mogą
     * wskazywać płatność usuniętą wcześniej).
     */
    private void zwaliduj(
            Long idUzytkownika,
            TransakcjaDTO dto,
            Long obecnaPlatnoscCykliczna) {

        if (dto == null) {
            throw new BladWalidacjiException("Brak danych transakcji.");
        }

        if (!"WYDATEK".equals(dto.getTyp()) && !"PRZYCHOD".equals(dto.getTyp())) {
            throw new BladWalidacjiException("Nieprawidłowy typ transakcji.");
        }

        BigDecimal kwota = zaokraglij(dto.getKwota());

        if (kwota == null || kwota.signum() <= 0) {
            throw new BladWalidacjiException("Kwota musi być większa od zera.");
        }

        if (kwota.precision() > 12) {
            throw new BladWalidacjiException("Kwota jest zbyt duża.");
        }

        if (dto.getDataTransakcji() == null) {
            throw new BladWalidacjiException("Podaj datę transakcji.");
        }

        if (dto.getOpis() != null && dto.getOpis().length() > 500) {
            throw new BladWalidacjiException("Opis może mieć najwyżej 500 znaków.");
        }

        weryfikator.sprawdzKategorie(idUzytkownika, dto.getIdKategorie());
        weryfikator.sprawdzMetodePlatnosci(dto.getIdMetodyPlatnosci());

        if (!Objects.equals(dto.getIdOplatyCyklicznej(), obecnaPlatnoscCykliczna)) {
            weryfikator.sprawdzPlatnoscCykliczna(
                    idUzytkownika,
                    dto.getIdOplatyCyklicznej()
            );
        }
    }

    public Transakcja dodajTransakcje(
            Long idUzytkownika,
            TransakcjaDTO dto) {

        zwaliduj(idUzytkownika, dto, null);

        Transakcja transakcja = new Transakcja();

        transakcja.setIdUzytkownika(idUzytkownika);
        transakcja.setIdKategorie(
                dto.getIdKategorie() == null
                        ? new HashSet<>()
                        : new HashSet<>(dto.getIdKategorie())
        );
        transakcja.setIdMetodyPlatnosci(dto.getIdMetodyPlatnosci());
        transakcja.setIdOplatyCyklicznej(dto.getIdOplatyCyklicznej());
        transakcja.setKwota(zaokraglij(dto.getKwota()));
        transakcja.setTyp(dto.getTyp());
        transakcja.setDataTransakcji(dto.getDataTransakcji());
        transakcja.setOpis(dto.getOpis());
        transakcja.setDodano(LocalDateTime.now());

        return transakcjaRepository.save(transakcja);
    }

    public List<Transakcja> pobierzTransakcje(
            Long idUzytkownika) {

        return transakcjaRepository.findByIdUzytkownika(
                idUzytkownika
        );
    }

    public void usunTransakcje(
            Long idUzytkownika,
            Long idTransakcji) {

        Transakcja transakcja = transakcjaRepository
                .findByIdAndIdUzytkownika(
                        idTransakcji,
                        idUzytkownika
                )
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Transakcja nie istnieje."
                        ));

        transakcjaRepository.delete(transakcja);
    }

    public Transakcja edytujTransakcje(
            Long idUzytkownika,
            Long idTransakcji,
            TransakcjaDTO dto) {

        Transakcja transakcja = transakcjaRepository
                .findByIdAndIdUzytkownika(
                        idTransakcji,
                        idUzytkownika
                )
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Transakcja nie istnieje."
                        ));

        zwaliduj(idUzytkownika, dto, transakcja.getIdOplatyCyklicznej());

        transakcja.setIdKategorie(
                dto.getIdKategorie() == null
                        ? new HashSet<>()
                        : new HashSet<>(dto.getIdKategorie())
        );
        transakcja.setIdMetodyPlatnosci(dto.getIdMetodyPlatnosci());
        transakcja.setIdOplatyCyklicznej(dto.getIdOplatyCyklicznej());
        transakcja.setKwota(zaokraglij(dto.getKwota()));
        transakcja.setTyp(dto.getTyp());
        transakcja.setDataTransakcji(dto.getDataTransakcji());
        transakcja.setOpis(dto.getOpis());

        return transakcjaRepository.save(transakcja);
    }
}