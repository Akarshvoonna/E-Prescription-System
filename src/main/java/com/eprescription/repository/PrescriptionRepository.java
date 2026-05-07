package com.eprescription.repository;

import com.eprescription.entity.Prescription;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface PrescriptionRepository extends JpaRepository<Prescription, Long> {

    @Query("""
            SELECT DISTINCT p FROM Prescription p
            JOIN FETCH p.appointment a
            JOIN FETCH a.doctor
            JOIN FETCH a.patient
            LEFT JOIN FETCH p.medicines
            WHERE p.id = :id
            """)
    Optional<Prescription> findOneWithDetails(@Param("id") Long id);

    Optional<Prescription> findByAppointment_Id(Long appointmentId);

    @Query("""
            SELECT DISTINCT p FROM Prescription p
            JOIN FETCH p.appointment a
            JOIN FETCH a.doctor
            JOIN FETCH a.patient
            LEFT JOIN FETCH p.medicines
            WHERE a.doctor.id = :doctorId
            """)
    List<Prescription> findByDoctorWithDetails(@Param("doctorId") Long doctorId);

    @Query("""
            SELECT DISTINCT p FROM Prescription p
            JOIN FETCH p.appointment a
            JOIN FETCH a.doctor
            JOIN FETCH a.patient
            LEFT JOIN FETCH p.medicines
            WHERE a.patient.id = :patientId
            """)
    List<Prescription> findByPatientWithDetails(@Param("patientId") Long patientId);
}
