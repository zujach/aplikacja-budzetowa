package org.example.budzet.platnoscCykliczna;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;
import java.time.LocalDate;

public interface PlatnoscCyklicznaRepository
        extends JpaRepository<PlatnoscCykliczna, Long> {

    List<PlatnoscCykliczna> findByIdUzytkownika(Long idUzytkownika);

    List<PlatnoscCykliczna> findByIdUzytkownikaAndCzyAktywneTrue(
            Long idUzytkownika
    );

    Optional<PlatnoscCykliczna> findByIdAndIdUzytkownika(
            Long id,
            Long idUzytkownika
    );

    List<PlatnoscCykliczna>
    findByCzyAktywneTrueAndNastepnaPlatnoscLessThanEqual(
            LocalDate data
    );
}
