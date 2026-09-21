package org.example.budzet.transakcja;

import jakarta.servlet.http.HttpSession;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/transakcje")
public class TransakcjaController {

    private final TransakcjaService transakcjaService;

    public TransakcjaController(
            TransakcjaService transakcjaService) {

        this.transakcjaService = transakcjaService;
    }

    @GetMapping
    public ResponseEntity<List<Transakcja>> pobierzTransakcje(
            HttpSession sesja) {

        Long idUzytkownika =
                (Long) sesja.getAttribute("idUzytkownika");

        if (idUzytkownika == null) {
            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .build();
        }

        return ResponseEntity.ok(
                transakcjaService.pobierzTransakcje(
                        idUzytkownika
                )
        );
    }

    @PostMapping
    public ResponseEntity<Transakcja> dodajTransakcje(
            @RequestBody TransakcjaDTO dto,
            HttpSession sesja) {

        Long idUzytkownika =
                (Long) sesja.getAttribute("idUzytkownika");

        if (idUzytkownika == null) {
            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .build();
        }

        Transakcja transakcja =
                transakcjaService.dodajTransakcje(
                        idUzytkownika,
                        dto
                );

        return ResponseEntity.ok(transakcja);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> usunTransakcje(
            @PathVariable Long id,
            HttpSession sesja) {

        Long idUzytkownika =
                (Long) sesja.getAttribute("idUzytkownika");

        if (idUzytkownika == null) {
            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .build();
        }

        try {
            transakcjaService.usunTransakcje(
                    idUzytkownika,
                    id
            );

            return ResponseEntity.noContent().build();

        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<Transakcja> edytujTransakcje(
            @PathVariable Long id,
            @RequestBody TransakcjaDTO dto,
            HttpSession sesja) {

        Long idUzytkownika =
                (Long) sesja.getAttribute("idUzytkownika");

        if (idUzytkownika == null) {
            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .build();
        }

        try {
            Transakcja transakcja =
                    transakcjaService.edytujTransakcje(
                            idUzytkownika,
                            id,
                            dto
                    );

            return ResponseEntity.ok(transakcja);

        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        }
    }
}