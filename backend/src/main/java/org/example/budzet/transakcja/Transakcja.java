package org.example.budzet.transakcja;

import jakarta.persistence.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.Set;

@Entity
@Table(name = "transakcje")
public class Transakcja {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "id_uzytkownika", nullable = false)
    private Long idUzytkownika;

    @Column(name = "id_kategorii")
    private Long idKategorii;

    @ElementCollection
    @CollectionTable(
            name = "transakcje_kategorie",
            joinColumns = @JoinColumn(name = "id_transakcji")
    )
    @Column(name = "id_kategorii")
    private Set<Long> idKategorie = new HashSet<>();

    @Column(name = "id_metody_platnosci")
    private Long idMetodyPlatnosci;

    @Column(name = "id_oplaty_cyklicznej")
    private Long idOplatyCyklicznej;

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal kwota;

    @Column(nullable = false)
    private String typ;

    @Column(name = "data_transakcji", nullable = false)
    private LocalDate dataTransakcji;

    @Column(length = 500)
    private String opis;

    @Column(nullable = false)
    private LocalDateTime dodano;

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getIdUzytkownika() {
        return idUzytkownika;
    }

    public void setIdUzytkownika(Long idUzytkownika) {
        this.idUzytkownika = idUzytkownika;
    }

    public Long getIdKategorii() {
        return idKategorii;
    }

    public void setIdKategorii(Long idKategorii) {
        this.idKategorii = idKategorii;
    }

    public Set<Long> getIdKategorie() { return idKategorie; }

    public void setIdKategorie(Set<Long> idKategorie) { this.idKategorie = idKategorie; }

    public Long getIdMetodyPlatnosci() {
        return idMetodyPlatnosci;
    }

    public void setIdMetodyPlatnosci(Long idMetodyPlatnosci) {
        this.idMetodyPlatnosci = idMetodyPlatnosci;
    }

    public Long getIdOplatyCyklicznej() {
        return idOplatyCyklicznej;
    }

    public void setIdOplatyCyklicznej(Long idOplatyCyklicznej) {
        this.idOplatyCyklicznej = idOplatyCyklicznej;
    }

    public BigDecimal getKwota() {
        return kwota;
    }

    public void setKwota(BigDecimal kwota) {
        this.kwota = kwota;
    }

    public String getTyp() {
        return typ;
    }

    public void setTyp(String typ) {
        this.typ = typ;
    }

    public LocalDate getDataTransakcji() {
        return dataTransakcji;
    }

    public void setDataTransakcji(LocalDate dataTransakcji) {
        this.dataTransakcji = dataTransakcji;
    }

    public String getOpis() {
        return opis;
    }

    public void setOpis(String opis) {
        this.opis = opis;
    }

    public LocalDateTime getDodano() {
        return dodano;
    }

    public void setDodano(LocalDateTime dodano) {
        this.dodano = dodano;
    }
}