package org.example.budzet.transakcja;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.time.LocalDate;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.transaction.annotation.Transactional;

public interface TransakcjaRepository
        extends JpaRepository<Transakcja, Long> {

    List<Transakcja> findByIdUzytkownika(Long idUzytkownika);

    Optional<Transakcja> findByIdAndIdUzytkownika(
            Long id,
            Long idUzytkownika
    );

    boolean existsByIdUzytkownikaAndIdKategorii(
            Long idUzytkownika,
            Long idKategorii
    );

    @Query(value = """
    SELECT CASE WHEN COUNT(*) > 0 THEN TRUE ELSE FALSE END
    FROM transakcje_kategorie tk
    JOIN transakcje t ON t.id = tk.id_transakcji
    WHERE t.id_uzytkownika = :idUzytkownika
    AND tk.id_kategorii = :idKategorii
    """, nativeQuery = true)
    boolean istniejeTransakcjaZKategoria(
            @Param("idUzytkownika") Long idUzytkownika,
            @Param("idKategorii") Long idKategorii
    );

    boolean existsByIdOplatyCyklicznejAndDataTransakcji(
            Long idOplatyCyklicznej,
            LocalDate dataTransakcji
    );

    @Modifying
    @Query("""
    UPDATE Transakcja t
    SET t.idOplatyCyklicznej = null
    WHERE t.idOplatyCyklicznej = :idOplatyCyklicznej
""")
    void odlaczOdPlatnosciCyklicznej(
            @Param("idOplatyCyklicznej") Long idOplatyCyklicznej
    );
}