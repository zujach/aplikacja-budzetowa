package org.example.budzet.transakcja;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public class TransakcjaDTO {

    private List<Long> idKategorie;
    private Long idMetodyPlatnosci;
    private Long idOplatyCyklicznej;
    private BigDecimal kwota;
    private String typ;
    private LocalDate dataTransakcji;
    private String opis;

    public List<Long> getIdKategorie() { return idKategorie; }

    public void setIdKategorie(List<Long> idKategorie) { this.idKategorie = idKategorie; }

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
}