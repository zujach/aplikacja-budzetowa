package org.example.budzet.uzytkownik;

import org.springframework.web.bind.annotation.*;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpSession;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

@RestController
@RequestMapping("/api/uzytkownicy")
public class UzytkownikController {

    private final UzytkownikService uzytkownikService;

    public UzytkownikController(UzytkownikService uzytkownikService) {
        this.uzytkownikService = uzytkownikService;
    }

    @GetMapping("/test")
    public String test() {
        return "Backend działa poprawnie!";
    }

    @GetMapping("/sprawdz-nazwe")
    public ResponseEntity<Boolean> sprawdzNazwe(
            @RequestParam String nazwaUzytkownika) {

        boolean zajeta = uzytkownikService
                .znajdzPoNazwieUzytkownika(nazwaUzytkownika)
                .isPresent();

        return ResponseEntity.ok(zajeta);
    }

    @GetMapping("/sprawdz-email")
    public ResponseEntity<Boolean> sprawdzEmail(
            @RequestParam String email) {

        boolean zajety = uzytkownikService.czyEmailZajety(email);

        return ResponseEntity.ok(zajety);
    }

    @PostMapping("/rejestracja")
    public String rejestracja(@RequestBody UzytkownikDTO dto) {
        uzytkownikService.zarejestruj(dto);

        return "Rejestracja zakończona pomyślnie.";
    }

    @PostMapping("/logowanie")
    public ResponseEntity<String> logowanie(
            @RequestBody UzytkownikDTO dto,
            HttpServletRequest zadanie,
            HttpSession sesja) {

        boolean poprawneDane = uzytkownikService.sprawdzDaneLogowania(
                dto.getNazwaUzytkownika(),
                dto.getHaslo()
        );

        if (!poprawneDane) {
            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .body("Nieprawidłowa nazwa użytkownika lub hasło.");
        }

        Uzytkownik uzytkownik = uzytkownikService
                .znajdzPoNazwieUzytkownika(dto.getNazwaUzytkownika())
                .orElseThrow();

        zadanie.changeSessionId();

        UsernamePasswordAuthenticationToken authentication =
                new UsernamePasswordAuthenticationToken(
                        uzytkownik.getNazwaUzytkownika(),
                        null,
                        java.util.Collections.emptyList()
                );

        SecurityContext context = SecurityContextHolder.createEmptyContext();
        context.setAuthentication(authentication);
        SecurityContextHolder.setContext(context);

        sesja.setAttribute("idUzytkownika", uzytkownik.getId());

        sesja.setAttribute(
                HttpSessionSecurityContextRepository.SPRING_SECURITY_CONTEXT_KEY,
                context
        );

        return ResponseEntity.ok("Logowanie zakończone pomyślnie.");
    }

    @GetMapping("/zalogowany")
    public String zalogowany(HttpSession sesja) {

        Long idUzytkownika = (Long) sesja.getAttribute("idUzytkownika");

        if (idUzytkownika == null) {
            return "Brak zalogowanego użytkownika.";
        }

        return "Zalogowany użytkownik ma ID: " + idUzytkownika;
    }

    @GetMapping("/motyw")
    public ResponseEntity<?> pobierzMotyw(HttpSession sesja) {

        Long idUzytkownika = (Long) sesja.getAttribute("idUzytkownika");

        if (idUzytkownika == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("Brak zalogowanego użytkownika.");
        }

        MotywDTO dto = new MotywDTO();
        dto.setMotyw(uzytkownikService.pobierzMotyw(idUzytkownika));

        return ResponseEntity.ok(dto);
    }

    @PutMapping("/motyw")
    public ResponseEntity<?> zmienMotyw(
            @RequestBody MotywDTO dto,
            HttpSession sesja) {

        Long idUzytkownika = (Long) sesja.getAttribute("idUzytkownika");

        if (idUzytkownika == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("Brak zalogowanego użytkownika.");
        }

        try {
            String motyw = uzytkownikService.zmienMotyw(
                    idUzytkownika,
                    dto.getMotyw()
            );

            MotywDTO odpowiedz = new MotywDTO();
            odpowiedz.setMotyw(motyw);

            return ResponseEntity.ok(odpowiedz);

        } catch (IllegalArgumentException blad) {
            return ResponseEntity.badRequest().body(blad.getMessage());
        }
    }

    @PostMapping("/wylogowanie")
    public ResponseEntity<String> wylogowanie(HttpSession sesja) {
        sesja.invalidate();
        SecurityContextHolder.clearContext();

        return ResponseEntity.ok("Wylogowano pomyślnie.");
    }

    @GetMapping("/dane-konta")
    public ResponseEntity<?> pobierzDaneKonta(HttpSession sesja) {

        Long idUzytkownika = (Long) sesja.getAttribute("idUzytkownika");

        if (idUzytkownika == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("Brak zalogowanego użytkownika.");
        }

        try {
            return ResponseEntity.ok(
                    uzytkownikService.pobierzDaneKonta(idUzytkownika)
            );
        } catch (IllegalArgumentException blad) {
            return ResponseEntity.badRequest().body(blad.getMessage());
        }
    }

    @PutMapping("/dane-konta")
    public ResponseEntity<?> zmienDaneKonta(
            @RequestBody UzytkownikDTO dto,
            HttpSession sesja
    ) {

        Long idUzytkownika = (Long) sesja.getAttribute("idUzytkownika");

        if (idUzytkownika == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("Brak zalogowanego użytkownika.");
        }

        try {
            return ResponseEntity.ok(
                    uzytkownikService.zmienDaneKonta(idUzytkownika, dto)
            );
        } catch (IllegalArgumentException blad) {
            return ResponseEntity.badRequest().body(blad.getMessage());
        }
    }
}