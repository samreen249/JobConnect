
package com.jobconnect.backend.config;

import com.jobconnect.backend.security.JwtAuthenticationFilter;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.List;

@Configuration
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthenticationFilter;

    public SecurityConfig(
            JwtAuthenticationFilter jwtAuthenticationFilter) {
        this.jwtAuthenticationFilter = jwtAuthenticationFilter;
    }

    @Bean
    public SecurityFilterChain securityFilterChain(
            HttpSecurity http) throws Exception {

        http
            .csrf(csrf -> csrf.disable())

            .cors(cors -> cors.configurationSource(
                    corsConfigurationSource()))

            .sessionManagement(session -> session
                    .sessionCreationPolicy(
                            SessionCreationPolicy.STATELESS))

            .authorizeHttpRequests(auth -> auth

                    // Login, registration and email verification
                    .requestMatchers(
                            "/api/auth/login",
                            "/api/auth/register",
                            "/api/auth/resend-registration-otp",
                            "/api/auth/verify-registration-otp"
                    ).permitAll()

                    // Forgot Password APIs
                    .requestMatchers(
                            "/api/auth/password/forgot",
                            "/api/auth/password/verify-otp",
                            "/api/auth/password/reset"
                    ).permitAll()

                    // Admin APIs
                    .requestMatchers("/api/admin/**")
                    .hasRole("ADMIN")

                    .requestMatchers("/api/users/**")
                    .hasRole("ADMIN")

                    // Only Admin can update application status
                    .requestMatchers(
                            HttpMethod.PUT,
                            "/api/applications/*/status"
                    ).hasRole("ADMIN")

                    // Application APIs
                    .requestMatchers("/api/applications/**")
                    .authenticated()

                    // Profile APIs
                    .requestMatchers("/api/profile/**")
                    .authenticated()

                    // Notification APIs
                    .requestMatchers("/api/notifications/**")
                    .authenticated()

                    // Recommendations, Saved Jobs and Job Alerts APIs
                    .requestMatchers(
                            "/api/recommendations/**",
                            "/api/saved-jobs/**",
                            "/api/job-alerts/**"
                    ).authenticated()

                    // Resume upload
                    .requestMatchers(
                            HttpMethod.POST,
                            "/api/resumes/upload"
                    ).hasAnyRole("JOB_SEEKER", "ADMIN")

                    // Resume view and download
                    .requestMatchers(
                            HttpMethod.GET,
                            "/api/resumes/view/**",
                            "/api/resumes/download/**"
                    ).authenticated()

                    // Only Admin can add jobs
                    .requestMatchers(
                            HttpMethod.POST,
                            "/api/jobs",
                            "/api/jobs/**"
                    ).hasRole("ADMIN")

                    // Only Admin can update jobs
                    .requestMatchers(
                            HttpMethod.PUT,
                            "/api/jobs/**"
                    ).hasRole("ADMIN")

                    // Only Admin can delete jobs
                    .requestMatchers(
                            HttpMethod.DELETE,
                            "/api/jobs/**"
                    ).hasRole("ADMIN")

                    .anyRequest().permitAll()
            )

            .addFilterBefore(
                    jwtAuthenticationFilter,
                    UsernamePasswordAuthenticationFilter.class
            );

        return http.build();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {

        CorsConfiguration configuration = new CorsConfiguration();

        configuration.setAllowedOrigins(
                List.of(
                        "http://localhost:5173",
                        "https://job-connect-beta-ivory.vercel.app"
                )
        );

        configuration.setAllowedMethods(
                List.of(
                        "GET",
                        "POST",
                        "PUT",
                        "DELETE",
                        "OPTIONS"
                )
        );

        configuration.setAllowedHeaders(List.of("*"));

        configuration.setAllowCredentials(true);

        UrlBasedCorsConfigurationSource source =
                new UrlBasedCorsConfigurationSource();

        source.registerCorsConfiguration("/**", configuration);

        return source;
    }
}
