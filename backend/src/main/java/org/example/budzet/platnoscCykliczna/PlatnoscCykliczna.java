package org.example.budzet.platnoscCykliczna;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "oplaty_cykliczne")
public class PlatnoscCykliczna {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "id_uzytkownika", nullable = false)
    private Long idUzytkownika;

    @Column(name = "id_kategorii")
    private Long idKategorii;

    @Column(name = "id_metody_platnosci")
    private Long idMetodyPlatnosci;

    @Column(nullable = false, length = 200)
    private String nazwa;

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal kwota;

    @Column(nullable = false, length = 30)
    private String czestotliwosc;

    @Column(name = "data_rozpoczecia", nullable = false)
    private LocalDate dataRozpoczecia;

    @Column(name = "data_zakonczenia")
    private LocalDate dataZakonczenia;

    @Column(name = "nastepna_platnosc", nullable = false)
    private LocalDate nastepnaPlatnosc;

    @Column(name = "czy_aktywne", nullable = false)
    private Boolean czyAktywne = true;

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

    public Long getIdMetodyPlatnosci() {
        return idMetodyPlatnosci;
    }

    public void setIdMetodyPlatnosci(Long idMetodyPlatnosci) {
        this.idMetodyPlatnosci = idMetodyPlatnosci;
    }

    public String getNazwa() {
        return nazwa;
    }

    public void setNazwa(String nazwa) {
        this.nazwa = nazwa;
    }

    public BigDecimal getKwota() {
        return kwota;
    }

    public void setKwota(BigDecimal kwota) {
        this.kwota = kwota;
    }

    public String getCzestotliwosc() {
        return czestotliwosc;
    }

    public void setCzestotliwosc(String czestotliwosc) {
        this.czestotliwosc = czestotliwosc;
    }

    public LocalDate getDataRozpoczecia() {
        return dataRozpoczecia;
    }

    public void setDataRozpoczecia(LocalDate dataRozpoczecia) {
        this.dataRozpoczecia = dataRozpoczecia;
    }

    public LocalDate getDataZakonczenia() {
        return dataZakonczenia;
    }

    public void setDataZakonczenia(LocalDate dataZakonczenia) {
        this.dataZakonczenia = dataZakonczenia;
    }

    public LocalDate getNastepnaPlatnosc() {
        return nastepnaPlatnosc;
    }

    public void setNastepnaPlatnosc(LocalDate nastepnaPlatnosc) {
        this.nastepnaPlatnosc = nastepnaPlatnosc;
    }

    public Boolean getCzyAktywne() {
        return czyAktywne;
    }

    public void setCzyAktywne(Boolean czyAktywne) {
        this.czyAktywne = czyAktywne;
    }
}
