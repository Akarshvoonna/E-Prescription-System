package com.eprescription.controller;

import com.eprescription.dto.PrescriptionCreateRequest;
import com.eprescription.entity.Prescription;
import com.eprescription.service.PrescriptionService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/prescriptions")
@CrossOrigin(origins = "*")
public class PrescriptionController {

    private final PrescriptionService prescriptionService;

    public PrescriptionController(PrescriptionService prescriptionService) {
        this.prescriptionService = prescriptionService;
    }

    @PostMapping
    public Prescription create(@Valid @RequestBody PrescriptionCreateRequest request) {
        return prescriptionService.create(request);
    }

    @GetMapping("/doctor/{doctorId}")
    public List<Prescription> byDoctor(@PathVariable Long doctorId) {
        return prescriptionService.findByDoctorId(doctorId);
    }

    @GetMapping("/patient/{patientId}")
    public List<Prescription> byPatient(@PathVariable Long patientId) {
        return prescriptionService.findByPatientId(patientId);
    }
}
