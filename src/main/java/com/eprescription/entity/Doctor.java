package com.eprescription.entity;

import jakarta.persistence.*;
import lombok.*;
import java.util.List;

@Entity
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Doctor extends User {

    @OneToMany(mappedBy = "doctor")
    @com.fasterxml.jackson.annotation.JsonIgnore
    private List<Appointment> appointments;

    private String specialization;
    private Integer experience;
    private double consultationFee;
}