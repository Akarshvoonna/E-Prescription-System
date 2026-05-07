package com.eprescription.repository;

import com.eprescription.entity.Appointment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface AppointmentRepository extends JpaRepository<Appointment, Long> {

    @Query("""
            SELECT DISTINCT a FROM Appointment a
            JOIN FETCH a.doctor
            JOIN FETCH a.patient
            WHERE a.id = :id
            """)
    Optional<Appointment> findWithDetails(@Param("id") Long id);

    @Query("""
            SELECT DISTINCT a FROM Appointment a
            JOIN FETCH a.doctor
            JOIN FETCH a.patient
            WHERE a.doctor.id = :doctorId
            """)
    List<Appointment> findByDoctorWithDetails(@Param("doctorId") Long doctorId);

    @Query("""
            SELECT DISTINCT a FROM Appointment a
            JOIN FETCH a.doctor
            JOIN FETCH a.patient
            WHERE a.patient.id = :patientId
            """)
    List<Appointment> findByPatientWithDetails(@Param("patientId") Long patientId);
}