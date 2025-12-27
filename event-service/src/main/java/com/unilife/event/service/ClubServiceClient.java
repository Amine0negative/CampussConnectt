package com.unilife.event.service;

import com.unilife.event.model.Club;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

@FeignClient(name = "club-service")
public interface ClubServiceClient {
    @GetMapping("/api/clubs/{id}")
    Club getClubById(@PathVariable("id") Long id);
}

