package org.example.budzet.bezpieczenstwo;

import org.example.budzet.kategoria.Kategoria;
import org.example.budzet.kategoria.KategoriaRepository;
import org.example.budzet.metodaPlatnosci.MetodaPlatnosciRepository;
import org.example.budzet.platnoscCykliczna.PlatnoscCyklicznaRepository;
import org.springframework.stereotype.Component;

import java.util.Collection;
import java.util.Set;
import java.util.stream.Collectors;

/**
 * Sprawdza, czy identyfikatory przesłane w żądaniu wskazują na obiekty,
 * do których zalogowany użytkownik ma prawo (zapobiega odwoływaniu się
 * do cudzych kategorii lub płatności cyklicznych).
 */
@Component
public class WeryfikatorWlasnosci {

    private final KategoriaRepository kategoriaRepository;
    private final MetodaPlatnosciRepository metodaPlatnosciRepository;
    private final PlatnoscCyklicznaRepository platnoscCyklicznaRepository;

    public WeryfikatorWlasnosci(
            KategoriaRepository kategoriaRepository,
            MetodaPlatnosciRepository metodaPlatnosciRepository,
            PlatnoscCyklicznaRepository platnoscCyklicznaRepository
    ) {
        this.kategoriaRepository = kategoriaRepository;
        this.metodaPlatnosciRepository = metodaPlatnosciRepository;
        this.platnoscCyklicznaRepository = platnoscCyklicznaRepository;
    }

    public void sprawdzKategorie(Long idUzytkownika, Collection<Long> idKategorii) {
        if (idKategorii == null || idKategorii.isEmpty()) {
            return;
        }

        Set<Long> wlasne = kategoriaRepository
                .findByIdUzytkownika(idUzytkownika)
                .stream()
                .map(Kategoria::getId)
                .collect(Collectors.toSet());

        if (!wlasne.containsAll(idKategorii)) {
            throw new BladWalidacjiException("Wybrana kategoria nie istnieje.");
        }
    }

    public void sprawdzMetodePlatnosci(Long idMetody) {
        if (idMetody != null && !metodaPlatnosciRepository.existsById(idMetody)) {
            throw new BladWalidacjiException("Wybrana metoda płatności nie istnieje.");
        }
    }

    public void sprawdzPlatnoscCykliczna(Long idUzytkownika, Long idPlatnosci) {
        if (idPlatnosci != null
                && platnoscCyklicznaRepository
                .findByIdAndIdUzytkownika(idPlatnosci, idUzytkownika)
                .isEmpty()) {
            throw new BladWalidacjiException("Wybrana płatność cykliczna nie istnieje.");
        }
    }
}