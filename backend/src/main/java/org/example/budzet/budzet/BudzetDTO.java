package org.example.budzet.budzet;

import java.math.BigDecimal;

public class BudzetDTO {

    private BigDecimal kwota;
    private Integer miesiac;
    private Integer rok;

    public BigDecimal getKwota() {
        return kwota;
    }

    public void setKwota(BigDecimal kwota) {
        this.kwota = kwota;
    }

    public Integer getMiesiac() {
        return miesiac;
    }

    public void setMiesiac(Integer miesiac) {
        this.miesiac = miesiac;
    }

    public Integer getRok() {
        return rok;
    }

    public void setRok(Integer rok) {
        this.rok = rok;
    }
}