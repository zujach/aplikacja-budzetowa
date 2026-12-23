package org.example.budzet.uzytkownik;

import jakarta.persistence.*;

@Entity
@Table(name = "uzytkownicy")
public class Uzytkownik {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "nazwa_uzytkownika", nullable = false, unique = true)
    private String nazwaUzytkownika;

    @Column(nullable = false, unique = true)
    private String email;

    @Column(nullable = false)
    private String haslo;

    private String imie;

    private String nazwisko;

    @Column(nullable = false)
    private String motyw = "JASNY";

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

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

    public String getMotyw() {
        return motyw;
    }

    public void setMotyw(String motyw) {
        this.motyw = motyw;
    }
}