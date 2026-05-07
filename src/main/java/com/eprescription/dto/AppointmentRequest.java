package com.eprescription.dto;

import lombok.Getter;
import lombok.Setter;

import java.time.LocalDate;
import java.time.LocalTime;

@Getter
@Setter
public class AppointmentRequest {

    private LocalDate appointmentDate;
    private LocalTime appointmentTime;
    private Long doctorId;
    private Long patientId;

}