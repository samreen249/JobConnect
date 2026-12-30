
package com.jobconnect.backend.repository;

import com.jobconnect.backend.model.Application;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ApplicationRepository
        extends JpaRepository<Application, Integer> {

    // Find applications submitted by a particular user
    List<Application> findByUserId(Integer userId);

    // Check duplicate applications
    boolean existsByUserIdAndJobId(
            Integer userId,
            Integer jobId
    );

    // Find application using its resume path
    Optional<Application> findByResumePath(String resumePath);
}
