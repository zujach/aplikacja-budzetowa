package org.example.budzet.uzytkownik;

import org.example.budzet.uzytkownik.Uzytkownik;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface UzytkownikRepository extends JpaRepository<Uzytkownik, Long> {

    Optional<Uzytkownik> findByNazwaUzytkownika(String nazwaUzytkownika);

    Optional<Uzytkownik> findByEmail(String email);
}