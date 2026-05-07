package com.eprescription.entity;

import jakarta.persistence.*;
import lombok.*;
import java.util.List;

@Entity
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Patient extends User {

    @OneToMany(mappedBy = "patient")
    @com.fasterxml.jackson.annotation.JsonIgnore
    private List<Appointment> appointments;

    private Integer age;
    private String gender;
}