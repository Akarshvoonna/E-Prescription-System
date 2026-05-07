package com.eprescription.service;

import com.eprescription.dto.AppointmentRequest;
import com.eprescription.entity.Appointment;

import java.util.List;

public interface AppointmentService {

    Appointment bookAppointment(AppointmentRequest request);

    List<Appointment> getAppointmentsByDoctor(Long doctorId);

    List<Appointment> getAppointmentsByPatient(Long patientId);

    Appointment updateStatus(Long appointmentId, String status);
}