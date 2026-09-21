package org.example.budzet.metodaPlatnosci;

import jakarta.servlet.http.HttpSession;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/metody-platnosci")
public class MetodaPlatnosciController {

    private final MetodaPlatnosciService metodaPlatnosciService;

    public MetodaPlatnosciController(
            MetodaPlatnosciService metodaPlatnosciService) {

        this.metodaPlatnosciService = metodaPlatnosciService;
    }

    @GetMapping
    public ResponseEntity<List<MetodaPlatnosci>> pobierzMetodyPlatnosci(
            HttpSession sesja) {

        Long idUzytkownika =
                (Long) sesja.getAttribute("idUzytkownika");

        if (idUzytkownika == null) {
            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .build();
        }

        return ResponseEntity.ok(
                metodaPlatnosciService.pobierzMetodyPlatnosci()
        );
    }
}