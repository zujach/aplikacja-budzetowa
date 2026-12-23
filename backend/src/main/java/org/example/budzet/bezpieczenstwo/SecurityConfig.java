package org.example.budzet.bezpieczenstwo;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;
import org.springframework.security.web.csrf.CookieCsrfTokenRepository;
import org.springframework.security.web.csrf.CsrfTokenRequestAttributeHandler;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;
import java.util.List;

@Configuration
public class SecurityConfig {

    private final boolean csrfWlaczony;
    private final String[] dozwoloneZrodla;

    public SecurityConfig(
            @Value("${app.security.csrf-enabled:true}") boolean csrfWlaczony,
            @Value("${app.cors.allowed-origins:http://localhost:5173}") String[] dozwoloneZrodla
    ) {
        this.csrfWlaczony = csrfWlaczony;
        this.dozwoloneZrodla = dozwoloneZrodla;
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http.cors(cors -> {});
        if (csrfWlaczony) {
            CsrfTokenRequestAttributeHandler obslugaTokenu =
                    new CsrfTokenRequestAttributeHandler();

            obslugaTokenu.setCsrfRequestAttributeName(null);
            http.csrf(csrf -> csrf
                            .csrfTokenRepository(CookieCsrfTokenRepository.withHttpOnlyFalse())
                            .csrfTokenRequestHandler(obslugaTokenu)
                            .ignoringRequestMatchers(
                                    "/api/uzytkownicy/logowanie",
                                    "/api/uzytkownicy/rejestracja"
                            )
            );
        } else {
            http.csrf(csrf -> csrf.disable());
        }

        http.authorizeHttpRequests(auth -> auth
                        .requestMatchers(
                                "/api/uzytkownicy/test",
                                "/api/uzytkownicy/rejestracja",
                                "/api/uzytkownicy/logowanie",
                                "/api/uzytkownicy/sprawdz-nazwe",
                                "/api/uzytkownicy/sprawdz-email"
                        ).permitAll()
                        .anyRequest().authenticated()
        );

        return http.build();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();

        configuration.setAllowedOrigins(List.of(dozwoloneZrodla));
        configuration.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "OPTIONS"));
        configuration.setAllowedHeaders(List.of("*"));
        configuration.setAllowCredentials(true);

        UrlBasedCorsConfigurationSource source =
                new UrlBasedCorsConfigurationSource();

        source.registerCorsConfiguration("/**", configuration);

        return source;
    }

    @Bean
    public HttpSessionSecurityContextRepository securityContextRepository() {
        return new HttpSessionSecurityContextRepository();
    }
}
