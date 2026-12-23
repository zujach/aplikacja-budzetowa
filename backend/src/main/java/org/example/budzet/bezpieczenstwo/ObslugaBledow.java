package org.example.budzet.bezpieczenstwo;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class ObslugaBledow {

    @ExceptionHandler(BladWalidacjiException.class)
    public ResponseEntity<String> obsluzBladWalidacji(BladWalidacjiException blad) {
        return ResponseEntity.badRequest().body(blad.getMessage());
    }
}