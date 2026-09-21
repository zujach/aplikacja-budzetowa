package org.example.budzet.budzet;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface BudzetRepository extends JpaRepository<Budzet, Long> {

    Optional<Budzet> findByIdUzytkownikaAndMiesiacAndRok(
            Long idUzytkownika,
            Integer miesiac,
            Integer rok
    );

    Optional<Budzet> findTopByIdUzytkownikaOrderByRokDescMiesiacDesc(
            Long idUzytkownika
    );
}