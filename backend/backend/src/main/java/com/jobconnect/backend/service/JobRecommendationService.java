
package com.jobconnect.backend.service;

import com.jobconnect.backend.model.Job;
import com.jobconnect.backend.model.User;
import com.jobconnect.backend.repository.JobRepository;
import com.jobconnect.backend.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class JobRecommendationService {

    private final JobRepository jobRepository;
    private final UserRepository userRepository;

    public JobRecommendationService(
            JobRepository jobRepository,
            UserRepository userRepository) {

        this.jobRepository = jobRepository;
        this.userRepository = userRepository;
    }

    public List<Map<String, Object>> getRecommendations(String email) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        String skills = user.getSkills() == null
                ? "" : user.getSkills();

        String preferredLocation = user.getPreferredLocation() == null
                ? "" : user.getPreferredLocation();

        List<String> userSkills = Arrays.stream(skills.split(","))
                .map(String::trim)
                .filter(skill -> !skill.isEmpty())
                .map(String::toLowerCase)
                .collect(Collectors.toList());

        List<Job> jobs = jobRepository.findAll();

        List<Map<String, Object>> recommendations = new ArrayList<>();

        for (Job job : jobs) {

            String requiredSkills = job.getRequiredSkills() == null
                    ? "" : job.getRequiredSkills();

            String jobLocation = job.getLocation() == null
                    ? "" : job.getLocation();

            List<String> matchingSkills = userSkills.stream()
                    .filter(skill -> Arrays.stream(requiredSkills.split(","))
                            .map(String::trim)
                            .anyMatch(required ->
                                    required.equalsIgnoreCase(skill)))
                    .distinct()
                    .collect(Collectors.toList());

            int totalRequiredSkills = (int) Arrays.stream(requiredSkills.split(","))
                    .map(String::trim)
                    .filter(skill -> !skill.isEmpty())
                    .distinct()
                    .count();

            int skillPercentage = totalRequiredSkills == 0
                    ? 0
                    : matchingSkills.size() * 100 / totalRequiredSkills;

            String preferredCity = preferredLocation.split(",")[0].trim();

boolean locationMatch = !preferredCity.isBlank()
        && jobLocation.toLowerCase()
        .contains(preferredCity.toLowerCase());

            int locationPercentage = locationMatch ? 100 : 0;

            int matchPercentage = (int) Math.round(
                    (skillPercentage * 0.8) +
                    (locationPercentage * 0.2)
            );

            if (!matchingSkills.isEmpty() || locationMatch) {

                Map<String, Object> result = new LinkedHashMap<>();

                result.put("jobId", job.getJobId());
                result.put("jobTitle", job.getJobTitle());
                result.put("companyName", job.getCompanyName());
                result.put("location", job.getLocation());
                result.put("jobType", job.getJobType());
                result.put("salary", job.getSalary());
                result.put("description", job.getDescription());
                result.put("requiredSkills", requiredSkills);
                result.put("matchingSkills", matchingSkills);
                result.put("skillMatchPercentage", skillPercentage);
                result.put("locationMatch", locationMatch);
                result.put("matchPercentage", matchPercentage);

                recommendations.add(result);
            }
        }

        recommendations.sort((a, b) ->
                Integer.compare(
                        (Integer) b.get("matchPercentage"),
                        (Integer) a.get("matchPercentage")
                )
        );

        return recommendations;
    }
}
