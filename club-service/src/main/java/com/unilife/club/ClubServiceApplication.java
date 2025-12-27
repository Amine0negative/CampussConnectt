package com.unilife.club;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.data.rest.RepositoryRestMvcAutoConfiguration;
import org.springframework.cloud.client.discovery.EnableDiscoveryClient;

@SpringBootApplication(exclude = {RepositoryRestMvcAutoConfiguration.class})
@EnableDiscoveryClient
public class ClubServiceApplication {
    public static void main(String[] args) {
        SpringApplication.run(ClubServiceApplication.class, args);
    }
}

