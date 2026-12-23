package org.example.budzet.bezpieczenstwo;

public class BladWalidacjiException extends RuntimeException {

    public BladWalidacjiException(String komunikat) {
        super(komunikat);
    }
}