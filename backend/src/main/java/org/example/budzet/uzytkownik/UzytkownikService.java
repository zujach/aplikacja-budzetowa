package org.example.budzet.uzytkownik;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
public class UzytkownikService {

    private final UzytkownikRepository uzytkownikRepository;
    private final PasswordEncoder passwordEncoder;

    public UzytkownikService(
            UzytkownikRepository uzytkownikRepository,
            PasswordEncoder passwordEncoder) {

        this.uzytkownikRepository = uzytkownikRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public Optional<Uzytkownik> znajdzPoNazwieUzytkownika(String nazwaUzytkownika) {
        return uzytkownikRepository.findByNazwaUzytkownika(nazwaUzytkownika);
    }

    public boolean czyEmailZajety(String email) {
        return uzytkownikRepository.findByEmail(email).isPresent();
    }

    public boolean sprawdzDaneLogowania(String nazwaUzytkownika, String haslo) {

        Optional<Uzytkownik> znalezionyUzytkownik =
                uzytkownikRepository.findByNazwaUzytkownika(nazwaUzytkownika);

        if (znalezionyUzytkownik.isEmpty()) {
            return false;
        }

        return passwordEncoder.matches(
                haslo,
                znalezionyUzytkownik.get().getHaslo()
        );
    }

    public Uzytkownik zarejestruj(UzytkownikDTO dto) {

        if (uzytkownikRepository.findByNazwaUzytkownika(dto.getNazwaUzytkownika()).isPresent()) {
            throw new IllegalArgumentException("Nazwa użytkownika jest już zajęta.");
        }

        Uzytkownik uzytkownik = new Uzytkownik();

        uzytkownik.setNazwaUzytkownika(dto.getNazwaUzytkownika());
        uzytkownik.setEmail(dto.getEmail());
        uzytkownik.setHaslo(passwordEncoder.encode(dto.getHaslo()));
        uzytkownik.setImie(dto.getImie());
        uzytkownik.setNazwisko(dto.getNazwisko());

        return uzytkownikRepository.save(uzytkownik);
    }

    public String pobierzMotyw(Long idUzytkownika) {
        Uzytkownik uzytkownik = uzytkownikRepository.findById(idUzytkownika)
                .orElseThrow(() ->
                        new IllegalArgumentException("Nie znaleziono użytkownika."));

        return uzytkownik.getMotyw();
    }

    public String zmienMotyw(Long idUzytkownika, String motyw) {

        if (!motyw.equals("JASNY") && !motyw.equals("CIEMNY")) {
            throw new IllegalArgumentException("Nieprawidłowy motyw.");
        }

        Uzytkownik uzytkownik = uzytkownikRepository.findById(idUzytkownika)
                .orElseThrow(() ->
                        new IllegalArgumentException("Nie znaleziono użytkownika."));

        uzytkownik.setMotyw(motyw);

        uzytkownikRepository.save(uzytkownik);

        return uzytkownik.getMotyw();
    }

    public UzytkownikDTO pobierzDaneKonta(Long idUzytkownika) {
        Uzytkownik uzytkownik = uzytkownikRepository.findById(idUzytkownika)
                .orElseThrow(() ->
                        new IllegalArgumentException("Nie znaleziono użytkownika.")
                );

        UzytkownikDTO dto = new UzytkownikDTO();
        dto.setNazwaUzytkownika(uzytkownik.getNazwaUzytkownika());
        dto.setEmail(uzytkownik.getEmail());
        dto.setImie(uzytkownik.getImie());
        dto.setNazwisko(uzytkownik.getNazwisko());

        return dto;
    }

    public UzytkownikDTO zmienDaneKonta(
            Long idUzytkownika,
            UzytkownikDTO dto
    ) {
        Uzytkownik uzytkownik = uzytkownikRepository.findById(idUzytkownika)
                .orElseThrow(() ->
                        new IllegalArgumentException("Nie znaleziono użytkownika.")
                );

        if (dto.getNazwaUzytkownika() == null ||
                dto.getNazwaUzytkownika().trim().isEmpty()) {
            throw new IllegalArgumentException("Nazwa użytkownika nie może być pusta.");
        }

        if (dto.getEmail() == null || dto.getEmail().trim().isEmpty()) {
            throw new IllegalArgumentException("E-mail nie może być pusty.");
        }

        String nowaNazwa = dto.getNazwaUzytkownika().trim();
        String nowyEmail = dto.getEmail().trim();

        if (uzytkownikRepository.existsByNazwaUzytkownikaAndIdNot(
                nowaNazwa, idUzytkownika)) {
            throw new IllegalArgumentException("Ta nazwa użytkownika jest już zajęta.");
        }

        if (uzytkownikRepository.existsByEmailAndIdNot(
                nowyEmail, idUzytkownika)) {
            throw new IllegalArgumentException("Ten adres e-mail jest już zajęty.");
        }

        if (dto.getNoweHaslo() != null && !dto.getNoweHaslo().isBlank()) {
            if (dto.getObecneHaslo() == null ||
                    !passwordEncoder.matches(
                            dto.getObecneHaslo(),
                            uzytkownik.getHaslo()
                    )) {
                throw new IllegalArgumentException("Obecne hasło jest nieprawidłowe.");
            }

            uzytkownik.setHaslo(passwordEncoder.encode(dto.getNoweHaslo()));
        }

        uzytkownik.setNazwaUzytkownika(nowaNazwa);
        uzytkownik.setEmail(nowyEmail);
        uzytkownik.setImie(dto.getImie());
        uzytkownik.setNazwisko(dto.getNazwisko());

        uzytkownikRepository.save(uzytkownik);

        UzytkownikDTO odpowiedz = new UzytkownikDTO();
        odpowiedz.setNazwaUzytkownika(uzytkownik.getNazwaUzytkownika());
        odpowiedz.setEmail(uzytkownik.getEmail());
        odpowiedz.setImie(uzytkownik.getImie());
        odpowiedz.setNazwisko(uzytkownik.getNazwisko());

        return odpowiedz;
    }
}
