package com.eprescription.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
public class PrescriptionCreateRequest {

    @NotNull
    private Long appointmentId;

    @NotNull
    private Long doctorId;

    @NotBlank
    private String diagnosis;

    @NotBlank
    private String symptoms;

    private String notes;

    @NotNull
    @NotEmpty
    @Valid
    private List<MedicineRequest> medicines;
}
