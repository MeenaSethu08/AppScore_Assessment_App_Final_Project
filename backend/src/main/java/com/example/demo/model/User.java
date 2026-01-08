package com.example.demo.model;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

@Entity
@Getter
@Setter
@Table(name = "users")
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Email is used as the unique identifier for login
    @Column(unique = true, nullable = false)
    private String email; 
    
    // NOTE: In a simplified app, we skip password for now, 
    // but in a real app, this must be a hashed password string.
    private String password; 

    // Used for role-based access control (e.g., "Admin", "User")
    @Column(nullable = false)
    private String role; 

    
}