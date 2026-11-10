package org.example.budzet.transakcja;

import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.HashSet;

@Service
public class TransakcjaService {

    private final TransakcjaRepository transakcjaRepository;

    public TransakcjaService(
            TransakcjaRepository transakcjaRepository) {

        this.transakcjaRepository = transakcjaRepository;
    }

    public Transakcja dodajTransakcje(
            Long idUzytkownika,
            TransakcjaDTO dto) {

        Transakcja transakcja = new Transakcja();

        transakcja.setIdUzytkownika(idUzytkownika);
        transakcja.setIdKategorie(
                dto.getIdKategorie() == null
                        ? new HashSet<>()
                        : new HashSet<>(dto.getIdKategorie())
        );
        transakcja.setIdMetodyPlatnosci(dto.getIdMetodyPlatnosci());
        transakcja.setIdOplatyCyklicznej(dto.getIdOplatyCyklicznej());
        transakcja.setKwota(dto.getKwota());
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

        transakcja.setIdKategorie(
                dto.getIdKategorie() == null
                        ? new HashSet<>()
                        : new HashSet<>(dto.getIdKategorie())
        );
        transakcja.setIdMetodyPlatnosci(dto.getIdMetodyPlatnosci());
        transakcja.setIdOplatyCyklicznej(dto.getIdOplatyCyklicznej());
        transakcja.setKwota(dto.getKwota());
        transakcja.setTyp(dto.getTyp());
        transakcja.setDataTransakcji(dto.getDataTransakcji());
        transakcja.setOpis(dto.getOpis());

        return transakcjaRepository.save(transakcja);
    }
}