package com.eprescription.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class AppointmentStatusRequest {

    /** PENDING, ACCEPTED, REJECTED, COMPLETED */
    @NotBlank
    private String status;
}
