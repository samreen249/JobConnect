
package com.jobconnect.backend.repository;

import com.jobconnect.backend.model.RegistrationOtp;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface RegistrationOtpRepository
        extends JpaRepository<RegistrationOtp, Integer> {

    Optional<RegistrationOtp>
    findTopByEmailOrderByCreatedAtDesc(String email);

    void deleteByEmail(String email);
}
