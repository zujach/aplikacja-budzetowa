package org.example.budzet.bezpieczenstwo;

import java.nio.charset.StandardCharsets;
import java.util.regex.Pattern;

public final class WalidatorDanych {

    private static final Pattern CYFRA = Pattern.compile("\\d");
    private static final Pattern WIELKA_LITERA = Pattern.compile("\\p{Lu}");
    private static final Pattern FORMAT_EMAILA =
            Pattern.compile("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$");

    private static final int MIN_DLUGOSC_HASLA = 8;
    private static final int MAX_BAJTOW_HASLA = 72; // limit algorytmu BCrypt
    private static final int MAX_DLUGOSC_NAZWY = 50;
    private static final int MAX_DLUGOSC_EMAILA = 254;
    private static final int MAX_DLUGOSC_IMIENIA = 100;

    private WalidatorDanych() {
    }

    public static void sprawdzHaslo(String haslo) {
        if (haslo == null
                || haslo.length() < MIN_DLUGOSC_HASLA
                || !CYFRA.matcher(haslo).find()
                || !WIELKA_LITERA.matcher(haslo).find()) {
            throw new BladWalidacjiException(
                    "Hasło musi mieć co najmniej 8 znaków, jedną cyfrę i jedną wielką literę."
            );
        }

        if (haslo.getBytes(StandardCharsets.UTF_8).length > MAX_BAJTOW_HASLA) {
            throw new BladWalidacjiException(
                    "Hasło jest zbyt długie (maksymalnie 72 bajty)."
            );
        }
    }

    public static void sprawdzNazweUzytkownika(String nazwa) {
        if (nazwa == null || nazwa.isBlank()) {
            throw new BladWalidacjiException("Nazwa użytkownika nie może być pusta.");
        }

        if (nazwa.length() > MAX_DLUGOSC_NAZWY) {
            throw new BladWalidacjiException(
                    "Nazwa użytkownika może mieć najwyżej 50 znaków."
            );
        }
    }

    public static void sprawdzEmail(String email) {
        if (email == null || email.isBlank()) {
            throw new BladWalidacjiException("E-mail nie może być pusty.");
        }

        if (email.length() > MAX_DLUGOSC_EMAILA
                || !FORMAT_EMAILA.matcher(email).matches()) {
            throw new BladWalidacjiException("Wpisz poprawny adres e-mail.");
        }
    }

    public static void sprawdzImieLubNazwisko(
            String wartosc,
            String etykieta,
            boolean wymagane) {

        if (wartosc == null || wartosc.isBlank()) {
            if (wymagane) {
                throw new BladWalidacjiException(etykieta + " nie może być puste.");
            }
            return;
        }

        if (wartosc.length() > MAX_DLUGOSC_IMIENIA) {
            throw new BladWalidacjiException(
                    etykieta + " może mieć najwyżej 100 znaków."
            );
        }
    }
}