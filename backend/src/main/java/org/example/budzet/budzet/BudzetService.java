package org.example.budzet.budzet;

import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.Optional;

@Service
public class BudzetService {

    private final BudzetRepository budzetRepository;

    public BudzetService(BudzetRepository budzetRepository) {
        this.budzetRepository = budzetRepository;
    }

    public Budzet zapiszBudzet(Long idUzytkownika, BudzetDTO dto) {

        Optional<Budzet> istniejacyBudzet =
                budzetRepository.findByIdUzytkownikaAndMiesiacAndRok(
                        idUzytkownika,
                        dto.getMiesiac(),
                        dto.getRok()
                );

        Budzet budzet;

        if (istniejacyBudzet.isPresent()) {
            budzet = istniejacyBudzet.get();
        } else {
            budzet = new Budzet();

            budzet.setIdUzytkownika(idUzytkownika);
            budzet.setMiesiac(dto.getMiesiac());
            budzet.setRok(dto.getRok());
        }

        budzet.setKwota(dto.getKwota());

        return budzetRepository.save(budzet);
    }

    public Optional<Budzet> pobierzBudzet(
            Long idUzytkownika,
            Integer miesiac,
            Integer rok) {

        return budzetRepository.findByIdUzytkownikaAndMiesiacAndRok(
                idUzytkownika,
                miesiac,
                rok
        );
    }

    public Optional<Budzet> pobierzLubUtworzBudzet(Long idUzytkownika) {

        LocalDate dzisiaj = LocalDate.now();

        int miesiac = dzisiaj.getMonthValue();
        int rok = dzisiaj.getYear();

        Optional<Budzet> obecnyBudzet =
                budzetRepository.findByIdUzytkownikaAndMiesiacAndRok(
                        idUzytkownika,
                        miesiac,
                        rok
                );

        if (obecnyBudzet.isPresent()) {
            return obecnyBudzet;
        }

        Optional<Budzet> poprzedniBudzet =
                budzetRepository.findTopByIdUzytkownikaOrderByRokDescMiesiacDesc(
                        idUzytkownika
                );

        if (poprzedniBudzet.isEmpty()) {
            return Optional.empty();
        }

        Budzet nowyBudzet = new Budzet();

        nowyBudzet.setIdUzytkownika(idUzytkownika);
        nowyBudzet.setKwota(poprzedniBudzet.get().getKwota());
        nowyBudzet.setMiesiac(miesiac);
        nowyBudzet.setRok(rok);

        return Optional.of(budzetRepository.save(nowyBudzet));
    }
}