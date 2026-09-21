package org.example.budzet.budzet;

import jakarta.servlet.http.HttpSession;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/budzet")
public class BudzetController {

    private final BudzetService budzetService;

    public BudzetController(BudzetService budzetService) {
        this.budzetService = budzetService;
    }

    @PostMapping
    public ResponseEntity<Budzet> zapiszBudzet(
            @RequestBody BudzetDTO dto,
            HttpSession sesja) {

        Long idUzytkownika = (Long) sesja.getAttribute("idUzytkownika");

        if (idUzytkownika == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        Budzet budzet = budzetService.zapiszBudzet(
                idUzytkownika,
                dto
        );

        return ResponseEntity.ok(budzet);
    }

    @GetMapping
    public ResponseEntity<Budzet> pobierzBudzet(
            @RequestParam Integer miesiac,
            @RequestParam Integer rok,
            HttpSession sesja) {

        Long idUzytkownika = (Long) sesja.getAttribute("idUzytkownika");

        if (idUzytkownika == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        return budzetService
                .pobierzBudzet(idUzytkownika, miesiac, rok)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @GetMapping("/aktualny")
    public ResponseEntity<Budzet> pobierzAktualnyBudzet(
            HttpSession sesja) {

        Long idUzytkownika =
                (Long) sesja.getAttribute("idUzytkownika");

        if (idUzytkownika == null) {
            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .build();
        }

        return budzetService
                .pobierzLubUtworzBudzet(idUzytkownika)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }
}