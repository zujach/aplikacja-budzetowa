package org.example.budzet.kategoria;

import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class KategoriaService {

    private final KategoriaRepository kategoriaRepository;

    public KategoriaService(KategoriaRepository kategoriaRepository) {
        this.kategoriaRepository = kategoriaRepository;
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

        kategoriaRepository.delete(kategoria);
    }
}