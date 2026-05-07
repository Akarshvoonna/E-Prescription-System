package com.eprescription.service;

import com.eprescription.dto.PrescriptionCreateRequest;
import com.eprescription.entity.Prescription;

import java.util.List;

public interface PrescriptionService {

    Prescription create(PrescriptionCreateRequest request);

    List<Prescription> findByDoctorId(Long doctorId);

    List<Prescription> findByPatientId(Long patientId);
}
