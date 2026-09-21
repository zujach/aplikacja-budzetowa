package org.example.budzet.budzet;

import jakarta.persistence.*;

import java.math.BigDecimal;

@Entity
@Table(
        name = "budzet",
        uniqueConstraints = {
                @UniqueConstraint(
                        columnNames = {"id_uzytkownika", "miesiac", "rok"}
                )
        }
)
public class Budzet {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "id_uzytkownika", nullable = false)
    private Long idUzytkownika;

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal kwota;

    @Column(nullable = false)
    private Integer miesiac;

    @Column(nullable = false)
    private Integer rok;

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