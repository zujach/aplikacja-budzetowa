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

        // Jeśli data rozpoczęcia jest dzisiaj lub w przyszłości,
        // pierwsza płatność przypada właśnie wtedy.
        if (!dataRozpoczecia.isBefore(aktualnaData)) {
            return dataRozpoczecia;
        }

        return switch (typ) {

            case TYGODNIOWO -> {
                long tygodnie = ChronoUnit.WEEKS.between(
                        dataRozpoczecia,
                        aktualnaData
                );

                LocalDate termin = dataRozpoczecia.plusWeeks(tygodnie);

                if (termin.isBefore(aktualnaData)) {
                    termin = termin.plusWeeks(1);
                }

                yield termin;
            }

            case MIESIECZNIE -> {
                long miesiace = ChronoUnit.MONTHS.between(
                        YearMonth.from(dataRozpoczecia),
                        YearMonth.from(aktualnaData)
                );

                YearMonth docelowy =
                        YearMonth.from(dataRozpoczecia).plusMonths(miesiace);

                int dzien = Math.min(
                        dataRozpoczecia.getDayOfMonth(),
                        docelowy.lengthOfMonth()
                );

                LocalDate termin = docelowy.atDay(dzien);

                if (termin.isBefore(aktualnaData)) {
                    docelowy = docelowy.plusMonths(1);

                    dzien = Math.min(
                            dataRozpoczecia.getDayOfMonth(),
                            docelowy.lengthOfMonth()
                    );

                    termin = docelowy.atDay(dzien);
                }

                yield termin;
            }

            case KWARTALNIE -> {
                long miesiace = ChronoUnit.MONTHS.between(
                        YearMonth.from(dataRozpoczecia),
                        YearMonth.from(aktualnaData)
                );

                long kwartaly = miesiace / 3;

                YearMonth docelowy =
                        YearMonth.from(dataRozpoczecia)
                                .plusMonths(kwartaly * 3);

                int dzien = Math.min(
                        dataRozpoczecia.getDayOfMonth(),
                        docelowy.lengthOfMonth()
                );

                LocalDate termin = docelowy.atDay(dzien);

                if (termin.isBefore(aktualnaData)) {
                    docelowy = docelowy.plusMonths(3);

                    dzien = Math.min(
                            dataRozpoczecia.getDayOfMonth(),
                            docelowy.lengthOfMonth()
                    );

                    termin = docelowy.atDay(dzien);
                }

                yield termin;
            }

            case ROCZNIE -> {
                int lata = aktualnaData.getYear()
                        - dataRozpoczecia.getYear();

                YearMonth docelowy = YearMonth.of(
                        dataRozpoczecia.getYear() + lata,
                        dataRozpoczecia.getMonthValue()
                );

                int dzien = Math.min(
                        dataRozpoczecia.getDayOfMonth(),
                        docelowy.lengthOfMonth()
                );

                LocalDate termin = docelowy.atDay(dzien);

                if (termin.isBefore(aktualnaData)) {
                    docelowy = docelowy.plusYears(1);

                    dzien = Math.min(
                            dataRozpoczecia.getDayOfMonth(),
                            docelowy.lengthOfMonth()
                    );

                    termin = docelowy.atDay(dzien);
                }

                yield termin;
            }
        };
    }
}
