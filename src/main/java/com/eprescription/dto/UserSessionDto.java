package com.eprescription.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class UserSessionDto {

    private Long id;
    private String name;
    private String email;
    private String phone;
    private String role;

    private String specialization;
    private Integer experience;
    private Double consultationFee;

    private Integer age;
    private String gender;
}
