package com.eprescription.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class MedicineRequest {

    @NotBlank
    private String name;

    private String dosage;
    private String frequency;
    private String duration;
}
