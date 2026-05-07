package com.eprescription.config;

import com.eprescription.entity.Doctor;
import com.eprescription.entity.Patient;
import com.eprescription.repository.DoctorRepository;
import com.eprescription.repository.PatientRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class DataInitializer {

    @Bean
    CommandLineRunner seedDemoUsers(
            DoctorRepository doctorRepository,
            PatientRepository patientRepository,
            PasswordEncoder passwordEncoder) {
        return args -> {
            String hash = passwordEncoder.encode("password");

            if (doctorRepository.findByEmail("doctor@demo.com").isEmpty()) {
                Doctor d1 = new Doctor();
                d1.setName("Dr. Sarah Johnson");
                d1.setEmail("doctor@demo.com");
                d1.setPassword(hash);
                d1.setPhone("9876543210");
                d1.setSpecialization("General Medicine");
                d1.setExperience(10);
                d1.setConsultationFee(500);
                doctorRepository.save(d1);
            }

            if (doctorRepository.findByEmail("raj@demo.com").isEmpty()) {
                Doctor d2 = new Doctor();
                d2.setName("Dr. Raj Patel");
                d2.setEmail("raj@demo.com");
                d2.setPassword(hash);
                d2.setPhone("9876543211");
                d2.setSpecialization("Cardiology");
                d2.setExperience(15);
                d2.setConsultationFee(800);
                doctorRepository.save(d2);
            }

            if (patientRepository.findByEmail("patient@demo.com").isEmpty()) {
                Patient p = new Patient();
                p.setName("John Smith");
                p.setEmail("patient@demo.com");
                p.setPassword(hash);
                p.setPhone("9123456789");
                p.setAge(30);
                p.setGender("Male");
                patientRepository.save(p);
            }
        };
    }
}
