package com.example.marketplace.service;

import com.example.marketplace.dto.RegisterRequest;
import com.example.marketplace.exception.BadRequestException;
import com.example.marketplace.exception.ResourceNotFoundException;
import com.example.marketplace.model.User;
import com.example.marketplace.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class UserService {

    @Autowired
    private UserRepository userRepository;

    // Register User
    public User registerUser(RegisterRequest request) {
        if (userRepository.existsByUsername(request.getUsername())) {
            throw new BadRequestException("Username '" + request.getUsername() + "' is already taken");
        }

        User user = new User();
        user.setUsername(request.getUsername());
        user.setEmail(request.getEmail());
        user.setPassword(request.getPassword());
        user.setRole(request.getRole() != null ? request.getRole().toUpperCase() : "BUYER");
        user.setPhone(request.getPhone());
        user.setAddress(request.getAddress());
        user.setActive(true);

        return userRepository.save(user);
    }

    // Login
    public User login(String username, String password) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with username: " + username));

        if (!user.getPassword().equals(password)) {
            throw new BadRequestException("Invalid password");
        }

        if (Boolean.FALSE.equals(user.getActive())) {
            throw new BadRequestException("Account is deactivated. Please contact support.");
        }

        return user;
    }

    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    public User getUserById(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with ID: " + id));
    }

    public User updateProfile(Long id, User updatedInfo) {
        User existing = getUserById(id);
        if (updatedInfo.getEmail() != null) existing.setEmail(updatedInfo.getEmail());
        if (updatedInfo.getPhone() != null) existing.setPhone(updatedInfo.getPhone());
        if (updatedInfo.getAddress() != null) existing.setAddress(updatedInfo.getAddress());
        if (updatedInfo.getBio() != null) existing.setBio(updatedInfo.getBio());
        return userRepository.save(existing);
    }

    public User changePassword(Long id, String oldPassword, String newPassword) {
        User existing = getUserById(id);
        if (!existing.getPassword().equals(oldPassword)) {
            throw new BadRequestException("Incorrect current password");
        }
        if (newPassword == null || newPassword.trim().length() < 6) {
            throw new BadRequestException("New password must be at least 6 characters long");
        }
        existing.setPassword(newPassword);
        return userRepository.save(existing);
    }

    public User toggleUserActive(Long id) {
        User existing = getUserById(id);
        existing.setActive(!Boolean.TRUE.equals(existing.getActive()));
        return userRepository.save(existing);
    }

    public void deleteUser(Long id) {
        if (!userRepository.existsById(id)) {
            throw new ResourceNotFoundException("User not found with ID: " + id);
        }
        userRepository.deleteById(id);
    }

    public List<User> getUsersByRole(String role) {
        return userRepository.findByRole(role.toUpperCase());
    }

    public List<User> searchUsers(String query) {
        if (query == null || query.trim().isEmpty()) {
            return getAllUsers();
        }
        return userRepository.findByUsernameContainingIgnoreCaseOrEmailContainingIgnoreCase(query, query);
    }
}