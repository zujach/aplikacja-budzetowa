package org.example.budzet.kategoria;

import jakarta.servlet.http.HttpSession;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/kategorie")
public class KategoriaController {

    private final KategoriaService kategoriaService;

    public KategoriaController(KategoriaService kategoriaService) {
        this.kategoriaService = kategoriaService;
    }

    @GetMapping
    public ResponseEntity<List<Kategoria>> pobierzKategorie(
            HttpSession sesja) {

        Long idUzytkownika =
                (Long) sesja.getAttribute("idUzytkownika");

        if (idUzytkownika == null) {
            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .build();
        }

        return ResponseEntity.ok(
                kategoriaService.pobierzKategorie(idUzytkownika)
        );
    }

    @PostMapping
    public ResponseEntity<Kategoria> dodajKategorie(
            @RequestBody KategoriaDTO dto,
            HttpSession sesja) {

        Long idUzytkownika =
                (Long) sesja.getAttribute("idUzytkownika");

        if (idUzytkownika == null) {
            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .build();
        }

        Kategoria kategoria =
                kategoriaService.dodajKategorie(
                        idUzytkownika,
                        dto
                );

        return ResponseEntity.ok(kategoria);
    }


    @PutMapping("/{id}")
    public ResponseEntity<Kategoria> edytujKategorie(
            @PathVariable Long id,
            @RequestBody KategoriaDTO dto,
            HttpSession sesja
    ) {
        Long idUzytkownika =
                (Long) sesja.getAttribute("idUzytkownika");

        if (idUzytkownika == null) {
            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .build();
        }

        try {
            Kategoria kategoria = kategoriaService.edytujKategorie(
                    idUzytkownika,
                    id,
                    dto
            );

            return ResponseEntity.ok(kategoria);

        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        }
    }


    @DeleteMapping("/{id}")
    public ResponseEntity<Void> usunKategorie(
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
            kategoriaService.usunKategorie(
                    idUzytkownika,
                    id
            );

            return ResponseEntity.noContent().build();

        } catch (IllegalStateException e) {
            return ResponseEntity
                    .status(HttpStatus.CONFLICT)
                    .build();
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        }
    }
}