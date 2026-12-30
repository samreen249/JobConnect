
package com.jobconnect.backend.repository;

import com.jobconnect.backend.model.SavedJob;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface SavedJobRepository
        extends JpaRepository<SavedJob, Integer> {

    List<SavedJob> findByUser_UserId(Integer userId);

    Optional<SavedJob> findByUser_UserIdAndJob_JobId(
            Integer userId,
            Integer jobId
    );

    boolean existsByUser_UserIdAndJob_JobId(
            Integer userId,
            Integer jobId
    );
}
