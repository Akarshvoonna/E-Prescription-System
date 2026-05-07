package com.eprescription.service;

import com.eprescription.entity.Doctor;

import java.util.List;

public interface DoctorService {

    Doctor saveDoctor(Doctor doctor);

    List<Doctor> findAllDoctors();
}