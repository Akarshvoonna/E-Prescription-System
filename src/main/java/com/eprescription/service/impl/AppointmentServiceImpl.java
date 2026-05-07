package com.eprescription.service.impl;

import com.eprescription.dto.AppointmentRequest;
import com.eprescription.entity.Appointment;
import com.eprescription.entity.Doctor;
import com.eprescription.entity.Patient;
import com.eprescription.repository.AppointmentRepository;
import com.eprescription.repository.DoctorRepository;
import com.eprescription.repository.PatientRepository;
import com.eprescription.service.AppointmentService;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class AppointmentServiceImpl implements AppointmentService {

    private final AppointmentRepository appointmentRepository;
    private final DoctorRepository doctorRepository;
    private final PatientRepository patientRepository;

    public AppointmentServiceImpl(
            AppointmentRepository appointmentRepository,
            DoctorRepository doctorRepository,
            PatientRepository patientRepository) {

        this.appointmentRepository = appointmentRepository;
        this.doctorRepository = doctorRepository;
        this.patientRepository = patientRepository;
    }

    @Override
    public Appointment bookAppointment(AppointmentRequest request) {

        Doctor doctor = doctorRepository.findById(request.getDoctorId())
                .orElseThrow(() -> new RuntimeException("Doctor not found"));

        Patient patient = patientRepository.findById(request.getPatientId())
                .orElseThrow(() -> new RuntimeException("Patient not found"));

        Appointment appointment = new Appointment();
        appointment.setAppointmentDate(request.getAppointmentDate());
        appointment.setAppointmentTime(request.getAppointmentTime());
        appointment.setDoctor(doctor);
        appointment.setPatient(patient);
        appointment.setStatus("PENDING");

        Appointment saved = appointmentRepository.save(appointment);
        return appointmentRepository.findWithDetails(saved.getId()).orElse(saved);
    }

    @Override
    public List<Appointment> getAppointmentsByDoctor(Long doctorId) {
        return appointmentRepository.findByDoctorWithDetails(doctorId);
    }

    @Override
    public List<Appointment> getAppointmentsByPatient(Long patientId) {
        return appointmentRepository.findByPatientWithDetails(patientId);
    }

    @Override
    public Appointment updateStatus(Long appointmentId, String status) {
        Appointment a = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new RuntimeException("Appointment not found"));
        String normalized = status.toUpperCase();
        if (!normalized.matches("PENDING|ACCEPTED|REJECTED|COMPLETED")) {
            throw new RuntimeException("Invalid status");
        }
        a.setStatus(normalized);
        appointmentRepository.save(a);
        return appointmentRepository.findWithDetails(appointmentId)
                .orElse(a);
    }
}