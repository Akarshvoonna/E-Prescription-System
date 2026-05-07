package com.eprescription.service.impl;

import com.eprescription.dto.LoginRequest;
import com.eprescription.dto.LoginResponse;
import com.eprescription.dto.UserSessionDto;
import com.eprescription.entity.Doctor;
import com.eprescription.entity.Patient;
import com.eprescription.repository.DoctorRepository;
import com.eprescription.repository.PatientRepository;
import com.eprescription.service.AuthService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.nio.charset.StandardCharsets;
import java.util.Base64;

@Service
public class AuthServiceImpl implements AuthService {

    private final DoctorRepository doctorRepository;
    private final PatientRepository patientRepository;
    private final PasswordEncoder passwordEncoder;

    public AuthServiceImpl(
            DoctorRepository doctorRepository,
            PatientRepository patientRepository,
            PasswordEncoder passwordEncoder) {
        this.doctorRepository = doctorRepository;
        this.patientRepository = patientRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public LoginResponse login(LoginRequest request) {
        String role = request.getRole().toLowerCase();
        if ("doctor".equals(role)) {
            Doctor doctor = doctorRepository.findByEmail(request.getEmail())
                    .orElseThrow(() -> new RuntimeException("Invalid email or password"));
            if (!passwordEncoder.matches(request.getPassword(), doctor.getPassword())) {
                throw new RuntimeException("Invalid email or password");
            }
            UserSessionDto dto = toSession(doctor);
            return new LoginResponse(buildToken(dto.getId(), dto.getEmail(), "doctor"), dto);
        }
        if ("patient".equals(role)) {
            Patient patient = patientRepository.findByEmail(request.getEmail())
                    .orElseThrow(() -> new RuntimeException("Invalid email or password"));
            if (!passwordEncoder.matches(request.getPassword(), patient.getPassword())) {
                throw new RuntimeException("Invalid email or password");
            }
            UserSessionDto dto = toSession(patient);
            return new LoginResponse(buildToken(dto.getId(), dto.getEmail(), "patient"), dto);
        }
        throw new RuntimeException("Invalid role");
    }

    private UserSessionDto toSession(Doctor d) {
        UserSessionDto u = new UserSessionDto();
        u.setId(d.getId());
        u.setName(d.getName());
        u.setEmail(d.getEmail());
        u.setPhone(d.getPhone());
        u.setRole("doctor");
        u.setSpecialization(d.getSpecialization());
        u.setExperience(d.getExperience());
        u.setConsultationFee(d.getConsultationFee());
        return u;
    }

    private UserSessionDto toSession(Patient p) {
        UserSessionDto u = new UserSessionDto();
        u.setId(p.getId());
        u.setName(p.getName());
        u.setEmail(p.getEmail());
        u.setPhone(p.getPhone());
        u.setRole("patient");
        u.setAge(p.getAge());
        u.setGender(p.getGender());
        return u;
    }

    private String buildToken(Long id, String email, String role) {
        String json = String.format(
                "{\"id\":%d,\"email\":%s,\"role\":%s}",
                id,
                jsonString(email),
                jsonString(role));
        return Base64.getEncoder().encodeToString(json.getBytes(StandardCharsets.UTF_8));
    }

    private static String jsonString(String s) {
        if (s == null) {
            return "\"\"";
        }
        String escaped = s.replace("\\", "\\\\").replace("\"", "\\\"");
        return "\"" + escaped + "\"";
    }
}
