
package com.jobconnect.backend.controller;

import com.jobconnect.backend.service.JobRecommendationService;
import org.springframework.web.bind.annotation.*;

import org.springframework.security.core.Authentication;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/recommendations")
@CrossOrigin(origins = "http://localhost:5173")
public class JobRecommendationController {

    private final JobRecommendationService recommendationService;

    public JobRecommendationController(
            JobRecommendationService recommendationService) {
        this.recommendationService = recommendationService;
    }

    @GetMapping
    public List<Map<String, Object>> getRecommendations(
            Authentication authentication) {

        return recommendationService.getRecommendations(
                authentication.getName()
        );
    }
}
