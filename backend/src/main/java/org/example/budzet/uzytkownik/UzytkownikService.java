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
}
