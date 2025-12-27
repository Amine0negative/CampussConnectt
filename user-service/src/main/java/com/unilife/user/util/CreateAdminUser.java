package com.unilife.user.util;

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.LocalDateTime;

/**
 * Utility class to generate SQL for creating an admin user
 * Run this main method to get the BCrypt hash for the password
 */
public class CreateAdminUser {
    
    public static void main(String[] args) {
        PasswordEncoder passwordEncoder = new BCryptPasswordEncoder();
        
        // Password: admin
        String password = "admin";
        String hashedPassword = passwordEncoder.encode(password);
        
        System.out.println("-- BCrypt hash for password '" + password + "':");
        System.out.println(hashedPassword);
        System.out.println();
        System.out.println("-- SQL to create admin user:");
        System.out.println(generateAdminUserSQL(hashedPassword));
    }
    
    private static String generateAdminUserSQL(String hashedPassword) {
        LocalDateTime now = LocalDateTime.now();
        
        return String.format(
            "-- Create Test Admin User\n" +
            "-- Email: admin@unilife.com\n" +
            "-- Password: admin\n" +
            "-- Name: Admin Admin\n" +
            "-- Role: ADMIN\n\n" +
            "-- Check if admin already exists and delete if needed\n" +
            "DELETE FROM users WHERE email = 'admin@unilife.com';\n\n" +
            "-- Insert admin user\n" +
            "INSERT INTO users (\n" +
            "    email,\n" +
            "    nom,\n" +
            "    prenom,\n" +
            "    telephone,\n" +
            "    role,\n" +
            "    date_inscription,\n" +
            "    actif,\n" +
            "    password,\n" +
            "    university,\n" +
            "    location_sharing,\n" +
            "    profile_picture,\n" +
            "    latitude,\n" +
            "    longitude\n" +
            ") VALUES (\n" +
            "    'admin@unilife.com',\n" +
            "    'Admin',\n" +
            "    'Admin',\n" +
            "    '+1234567890',\n" +
            "    'ADMIN',\n" +
            "    '%s',\n" +
            "    true,\n" +
            "    '%s',\n" +
            "    'UniLife University',\n" +
            "    false,\n" +
            "    NULL,\n" +
            "    NULL,\n" +
            "    NULL\n" +
            ");\n\n" +
            "-- Verify the admin was created\n" +
            "SELECT id, email, nom, prenom, role, actif, date_inscription\n" +
            "FROM users\n" +
            "WHERE email = 'admin@unilife.com';\n\n" +
            "-- Login credentials:\n" +
            "-- Email: admin@unilife.com\n" +
            "-- Password: admin",
            now.toString(),
            hashedPassword
        );
    }
}

