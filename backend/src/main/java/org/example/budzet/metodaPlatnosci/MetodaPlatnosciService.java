package org.example.budzet.metodaPlatnosci;

import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class MetodaPlatnosciService {

    private final MetodaPlatnosciRepository metodaPlatnosciRepository;

    public MetodaPlatnosciService(
            MetodaPlatnosciRepository metodaPlatnosciRepository) {

        this.metodaPlatnosciRepository = metodaPlatnosciRepository;
    }

    public List<MetodaPlatnosci> pobierzMetodyPlatnosci() {
        return metodaPlatnosciRepository.findAll();
    }
}