package org.example.budzet;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class BudzetApplication {

    public static void main(String[] args) {
        SpringApplication.run(BudzetApplication.class, args);
    }

}
