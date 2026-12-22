
package org.example.budzet.kategoria;

import org.springframework.stereotype.Service;

import java.util.List;
import org.example.budzet.transakcja.TransakcjaRepository;

@Service
public class KategoriaService {

    private final KategoriaRepository kategoriaRepository;
    private final TransakcjaRepository transakcjaRepository;

    public KategoriaService(
            KategoriaRepository kategoriaRepository,
            TransakcjaRepository transakcjaRepository
    ) {
        this.kategoriaRepository = kategoriaRepository;
        this.transakcjaRepository = transakcjaRepository;
    }

    public List<Kategoria> pobierzKategorie(Long idUzytkownika) {
        return kategoriaRepository.findByIdUzytkownika(idUzytkownika);
    }

    public Kategoria dodajKategorie(
            Long idUzytkownika,
            KategoriaDTO dto) {

        Kategoria kategoria = new Kategoria();

        kategoria.setIdUzytkownika(idUzytkownika);
        kategoria.setNazwa(dto.getNazwa());
        kategoria.setTyp(dto.getTyp());

        return kategoriaRepository.save(kategoria);
    }

    public Kategoria edytujKategorie(
            Long idUzytkownika,
            Long idKategorii,
            KategoriaDTO dto
    ) {
        Kategoria kategoria = kategoriaRepository
                .findById(idKategorii)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Kategoria nie istnieje."
                        ));

        if (!kategoria.getIdUzytkownika().equals(idUzytkownika)) {
            throw new IllegalArgumentException(
                    "Nie możesz edytować tej kategorii."
            );
        }

        if (dto.getNazwa() == null || dto.getNazwa().trim().isEmpty()) {
            throw new IllegalArgumentException(
                    "Nazwa kategorii nie może być pusta."
            );
        }

        kategoria.setNazwa(dto.getNazwa().trim());

        return kategoriaRepository.save(kategoria);
    }

    public void usunKategorie(
            Long idUzytkownika,
            Long idKategorii) {

        Kategoria kategoria = kategoriaRepository
                .findById(idKategorii)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Kategoria nie istnieje."
                        ));

        if (!kategoria.getIdUzytkownika().equals(idUzytkownika)) {
            throw new IllegalArgumentException(
                    "Nie możesz usunąć tej kategorii."
            );
        }

        boolean jestUzywana =
                transakcjaRepository.existsByIdUzytkownikaAndIdKategorii(
                        idUzytkownika,
                        idKategorii
                ) ||
                        transakcjaRepository.istniejeTransakcjaZKategoria(
                                idUzytkownika,
                                idKategorii
                        );

        if (jestUzywana) {
            throw new IllegalStateException(
                    "Nie można usunąć kategorii, ponieważ jest przypisana do istniejących transakcji."
            );
        }

        kategoriaRepository.delete(kategoria);
    }
}
