package com.eprescription.service.impl;

import com.eprescription.dto.MedicineRequest;
import com.eprescription.dto.PrescriptionCreateRequest;
import com.eprescription.entity.Appointment;
import com.eprescription.entity.MedicineLine;
import com.eprescription.entity.Prescription;
import com.eprescription.repository.AppointmentRepository;
import com.eprescription.repository.PrescriptionRepository;
import com.eprescription.service.PrescriptionService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class PrescriptionServiceImpl implements PrescriptionService {

    private final PrescriptionRepository prescriptionRepository;
    private final AppointmentRepository appointmentRepository;

    public PrescriptionServiceImpl(
            PrescriptionRepository prescriptionRepository,
            AppointmentRepository appointmentRepository) {
        this.prescriptionRepository = prescriptionRepository;
        this.appointmentRepository = appointmentRepository;
    }

    @Override
    @Transactional
    public Prescription create(PrescriptionCreateRequest request) {
        Appointment appt = appointmentRepository.findById(request.getAppointmentId())
                .orElseThrow(() -> new RuntimeException("Appointment not found"));

        if (!appt.getDoctor().getId().equals(request.getDoctorId())) {
            throw new RuntimeException("Doctor does not match this appointment");
        }

        if (prescriptionRepository.findByAppointment_Id(appt.getId()).isPresent()) {
            throw new RuntimeException("Prescription already exists for this appointment");
        }

        if (!"ACCEPTED".equalsIgnoreCase(appt.getStatus())) {
            throw new RuntimeException("Appointment must be accepted before writing a prescription");
        }

        Prescription p = new Prescription();
        p.setAppointment(appt);
        p.setDiagnosis(request.getDiagnosis());
        p.setSymptoms(request.getSymptoms());
        p.setNotes(request.getNotes() != null ? request.getNotes() : "");
        p.setPrescriptionDate(LocalDate.now());
        p.setMedicines(request.getMedicines().stream()
                .map(this::toLine)
                .collect(Collectors.toList()));

        Prescription saved = prescriptionRepository.save(p);

        appt.setStatus("COMPLETED");
        appointmentRepository.save(appt);

        return prescriptionRepository.findOneWithDetails(saved.getId()).orElse(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public List<Prescription> findByDoctorId(Long doctorId) {
        return prescriptionRepository.findByDoctorWithDetails(doctorId);
    }

    @Override
    @Transactional(readOnly = true)
    public List<Prescription> findByPatientId(Long patientId) {
        return prescriptionRepository.findByPatientWithDetails(patientId);
    }

    private MedicineLine toLine(MedicineRequest m) {
        return new MedicineLine(
                m.getName(),
                m.getDosage() != null ? m.getDosage() : "",
                m.getFrequency() != null ? m.getFrequency() : "",
                m.getDuration() != null ? m.getDuration() : ""
        );
    }
}
