package org.example.budzet.transakcja;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface TransakcjaRepository
        extends JpaRepository<Transakcja, Long> {

    List<Transakcja> findByIdUzytkownika(Long idUzytkownika);

    Optional<Transakcja> findByIdAndIdUzytkownika(
            Long id,
            Long idUzytkownika
    );
}