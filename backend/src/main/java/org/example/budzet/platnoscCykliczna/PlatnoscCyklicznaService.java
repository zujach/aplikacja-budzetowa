package org.example.budzet.platnoscCykliczna;

import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;
import java.time.LocalDate;
import org.springframework.transaction.annotation.Transactional;

@Service
public class PlatnoscCyklicznaService {

    private final PlatnoscCyklicznaRepository repository;

    public PlatnoscCyklicznaService(
            PlatnoscCyklicznaRepository repository
    ) {
        this.repository = repository;
    }

    public List<PlatnoscCykliczna> pobierzWszystkie(Long idUzytkownika) {
        return repository.findByIdUzytkownika(idUzytkownika);
    }

    public List<PlatnoscCykliczna> pobierzAktywne(Long idUzytkownika) {
        return repository.findByIdUzytkownikaAndCzyAktywneTrue(
                idUzytkownika
        );
    }

    public Optional<PlatnoscCykliczna> pobierzPoId(
            Long id,
            Long idUzytkownika
    ) {
        return repository.findByIdAndIdUzytkownika(
                id,
                idUzytkownika
        );
    }

    public PlatnoscCykliczna zapisz(
            PlatnoscCykliczna platnosc,
            Long idUzytkownika
    ) {
        platnosc.setIdUzytkownika(idUzytkownika);
        return repository.save(platnosc);
    }

    public void usun(Long id, Long idUzytkownika) {
        PlatnoscCykliczna platnosc = pobierzPoId(
                id,
                idUzytkownika
        ).orElseThrow(() ->
                new IllegalArgumentException("Nie znaleziono płatności")
        );

        repository.delete(platnosc);
    }

    @Transactional
    public List<PlatnoscCykliczna> pobierzDoRealizacji(
            LocalDate dzisiaj
    ) {
        return repository
                .findByCzyAktywneTrueAndNastepnaPlatnoscLessThanEqual(
                        dzisiaj
                );
    }
}
