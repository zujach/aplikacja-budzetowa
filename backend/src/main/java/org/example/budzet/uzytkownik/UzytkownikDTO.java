package org.example.budzet.uzytkownik;

public class UzytkownikDTO {

    private String nazwaUzytkownika;
    private String email;
    private String haslo;
    private String imie;
    private String nazwisko;
    private String obecneHaslo;
    private String noweHaslo;

    public String getNazwaUzytkownika() {
        return nazwaUzytkownika;
    }

    public void setNazwaUzytkownika(String nazwaUzytkownika) {
        this.nazwaUzytkownika = nazwaUzytkownika;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getHaslo() {
        return haslo;
    }

    public void setHaslo(String haslo) {
        this.haslo = haslo;
    }

    public String getImie() {
        return imie;
    }

    public void setImie(String imie) {
        this.imie = imie;
    }

    public String getNazwisko() {
        return nazwisko;
    }

    public void setNazwisko(String nazwisko) {
        this.nazwisko = nazwisko;
    }

    public String getObecneHaslo() {
        return obecneHaslo;
    }

    public void setObecneHaslo(String obecneHaslo) {
        this.obecneHaslo = obecneHaslo;
    }

    public String getNoweHaslo() {
        return noweHaslo;
    }

    public void setNoweHaslo(String noweHaslo) {
        this.noweHaslo = noweHaslo;
    }
}

