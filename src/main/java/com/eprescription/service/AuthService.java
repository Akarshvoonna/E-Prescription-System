package com.eprescription.service;

import com.eprescription.dto.LoginRequest;
import com.eprescription.dto.LoginResponse;

public interface AuthService {

    LoginResponse login(LoginRequest request);
}
