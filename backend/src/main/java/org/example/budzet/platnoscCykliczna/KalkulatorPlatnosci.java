
package org.example.budzet.platnoscCykliczna;

import java.time.LocalDate;
import java.time.YearMonth;
import java.time.temporal.ChronoUnit;

public class KalkulatorPlatnosci {

    public static LocalDate obliczNastepnaDate(
            LocalDate dataRozpoczecia,
            LocalDate aktualnaData,
            String czestotliwosc
    ) {
        CzestotliwoscPlatnosci typ =
                CzestotliwoscPlatnosci.valueOf(czestotliwosc);

        return switch (typ) {

            case TYGODNIOWO -> {
                long tygodnie = ChronoUnit.WEEKS.between(
                        dataRozpoczecia,
                        aktualnaData
                ) + 1;

                yield dataRozpoczecia.plusWeeks(tygodnie);
            }

            case MIESIECZNIE -> {
                long miesiace = ChronoUnit.MONTHS.between(
                        YearMonth.from(dataRozpoczecia),
                        YearMonth.from(aktualnaData)
                ) + 1;

                YearMonth docelowy =
                        YearMonth.from(dataRozpoczecia).plusMonths(miesiace);

                int dzien = Math.min(
                        dataRozpoczecia.getDayOfMonth(),
                        docelowy.lengthOfMonth()
                );

                yield docelowy.atDay(dzien);
            }

            case KWARTALNIE -> {
                long miesiace = ChronoUnit.MONTHS.between(
                        YearMonth.from(dataRozpoczecia),
                        YearMonth.from(aktualnaData)
                );

                long kwartaly = miesiace / 3 + 1;

                YearMonth docelowy =
                        YearMonth.from(dataRozpoczecia)
                                .plusMonths(kwartaly * 3);

                int dzien = Math.min(
                        dataRozpoczecia.getDayOfMonth(),
                        docelowy.lengthOfMonth()
                );

                yield docelowy.atDay(dzien);
            }

            case ROCZNIE -> {
                int rokDocelowy =
                        aktualnaData.getYear() + 1;

                YearMonth docelowy = YearMonth.of(
                        rokDocelowy,
                        dataRozpoczecia.getMonthValue()
                );

                int dzien = Math.min(
                        dataRozpoczecia.getDayOfMonth(),
                        docelowy.lengthOfMonth()
                );

                yield docelowy.atDay(dzien);
            }
        };
    }
}
