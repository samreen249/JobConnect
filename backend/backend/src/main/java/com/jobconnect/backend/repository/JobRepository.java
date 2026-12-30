
package com.jobconnect.backend.repository;

import com.jobconnect.backend.model.Job;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface JobRepository extends JpaRepository<Job, Integer> {

    // Find jobs based on preferred location
    List<Job> findByLocationContainingIgnoreCase(String location);

}
