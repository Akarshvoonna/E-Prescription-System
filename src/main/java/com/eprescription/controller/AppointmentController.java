package com.eprescription.controller;

import com.eprescription.dto.AppointmentRequest;
import com.eprescription.dto.AppointmentStatusRequest;
import com.eprescription.entity.Appointment;
import com.eprescription.service.AppointmentService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/appointments")
@CrossOrigin(origins = "*")
public class AppointmentController {

    private final AppointmentService appointmentService;

    public AppointmentController(AppointmentService appointmentService) {
        this.appointmentService = appointmentService;
    }

    @PostMapping("/book")
    public ResponseEntity<Appointment> bookAppointment(@RequestBody AppointmentRequest request) {
        Appointment saved = appointmentService.bookAppointment(request);
        return ResponseEntity.ok(saved);
    }

    @PatchMapping("/{id}/status")
    public Appointment updateStatus(
            @PathVariable Long id,
            @Valid @RequestBody AppointmentStatusRequest body) {
        return appointmentService.updateStatus(id, body.getStatus());
    }

    @GetMapping("/doctor/{doctorId}")
    public List<Appointment> getDoctorAppointments(@PathVariable Long doctorId) {
        return appointmentService.getAppointmentsByDoctor(doctorId);
    }

    @GetMapping("/patient/{patientId}")
    public List<Appointment> getPatientAppointments(@PathVariable Long patientId) {
        return appointmentService.getAppointmentsByPatient(patientId);
    }
}