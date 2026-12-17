package org.example.budzet.platnoscCykliczna;

import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
public class PlatnoscCyklicznaScheduler {

    private final RealizatorPlatnosciCyklicznych realizator;

    public PlatnoscCyklicznaScheduler(
            RealizatorPlatnosciCyklicznych realizator
    ) {
        this.realizator = realizator;
    }

    @Scheduled(
            cron = "0 0 0 * * *",
            zone = "Europe/Warsaw"
    )
    public void realizujPlatnosciCodziennie() {
        realizator.realizujPlatnosci();
    }
}
