
package com.jobconnect.backend.repository;

import com.jobconnect.backend.model.JobAlert;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface JobAlertRepository extends JpaRepository<JobAlert, Long> {

    List<JobAlert> findByUserUserId(Integer userId);
}
