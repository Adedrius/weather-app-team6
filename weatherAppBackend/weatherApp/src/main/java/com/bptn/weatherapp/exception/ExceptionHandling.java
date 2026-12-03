package com.bptn.weatherapp.exception;

import static org.springframework.http.HttpStatus.BAD_REQUEST;
import static org.springframework.http.HttpStatus.FORBIDDEN;
import static org.springframework.http.HttpStatus.UNAUTHORIZED;
import static org.springframework.http.HttpStatus.METHOD_NOT_ALLOWED;
import static org.springframework.http.HttpStatus.INTERNAL_SERVER_ERROR;
import static org.springframework.http.HttpStatus.NOT_FOUND;

import java.util.Objects;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.webmvc.error.ErrorController;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.DisabledException;
import org.springframework.security.authentication.LockedException;
import org.springframework.security.core.AuthenticationException;
import org.springframework.web.HttpRequestMethodNotSupportedException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.reactive.function.client.WebClientResponseException;

import com.auth0.jwt.exceptions.JWTDecodeException;
import com.auth0.jwt.exceptions.TokenExpiredException;
import com.bptn.weatherapp.domain.HttpResponse;
import com.bptn.weatherapp.exception.domain.CityNotFoundException;
import com.bptn.weatherapp.exception.domain.EmailExistException;
import com.bptn.weatherapp.exception.domain.EmailNotFoundException;
import com.bptn.weatherapp.exception.domain.EmailNotVerifiedException;
import com.bptn.weatherapp.exception.domain.UserNotFoundException;
import com.bptn.weatherapp.exception.domain.UsernameExistException;

// Favourite city exceptions
import com.bptn.weatherapp.exception.domain.FavouriteCityExistsException;
import com.bptn.weatherapp.exception.domain.FavouriteCityMaxReachedException;
import com.bptn.weatherapp.exception.domain.FavouriteCityNotFoundException;
import com.bptn.weatherapp.exception.domain.FavouriteCityNotUserException;

import jakarta.persistence.NoResultException;

// Centralizes exception handling and returns standardized HTTP error responses.
@RestController
@RestControllerAdvice
public class ExceptionHandling implements ErrorController {

    // Logs application errors.
    final Logger logger = LoggerFactory.getLogger(this.getClass());

    // Predefined error messages and error endpoint.
    private static final String TOKEN_DECODE_ERROR = "Token Decode Error";
    private static final String TOKEN_EXPIRED_ERROR = "Token has Expired";
    private static final String ACCOUNT_LOCKED = "Your account has been locked. Please contact administration";
    private static final String METHOD_IS_NOT_ALLOWED = "This request method is not allowed on this endpoint. Please send a '%s' request";
    private static final String INTERNAL_SERVER_ERROR_MSG = "An error occurred while processing the request";
    private static final String INCORRECT_CREDENTIALS = "Username or Password is Incorrect. Please try again";
    private static final String ACCOUNT_DISABLED = "Your account has been disabled. If this is an error, please contact administration";
    private static final String NOT_ENOUGH_PERMISSION = "You do not have enough permission";
    private static final String NOT_AUTHENTICATED = "You need to log in to access this URL";
    private static final String NO_MAPPING_EXIST_URL = "There is no mapping for this URL";
    private static final String ERROR_PATH = "/error";

    // Creates a standardized HTTP error response.
    private ResponseEntity<HttpResponse> createHttpResponse(
            HttpStatus httpStatus, String message) {
        return new ResponseEntity<>(new HttpResponse(
                httpStatus.value(), httpStatus,
                httpStatus.getReasonPhrase().toUpperCase(),
                message), httpStatus);
    }

    // Masks the API key to prevent exposure in error responses.
    private String maskApiId(String str) {
        return str.replaceAll("appid=.*&?", "appid=****");
    }

    // Handles invalid JWT tokens.
    @ExceptionHandler(JWTDecodeException.class)
    public ResponseEntity<HttpResponse> tokenDecodeException() {
        return this.createHttpResponse(BAD_REQUEST, TOKEN_DECODE_ERROR);
    }

    // Handles disabled user accounts.
    @ExceptionHandler(DisabledException.class)
    public ResponseEntity<HttpResponse> accountDisabledException() {
        return this.createHttpResponse(BAD_REQUEST, ACCOUNT_DISABLED);
    }

    // Handles incorrect usernames or passwords.
    @ExceptionHandler(BadCredentialsException.class)
    public ResponseEntity<HttpResponse> badCredentialsException() {
        return this.createHttpResponse(BAD_REQUEST, INCORRECT_CREDENTIALS);
    }

    // Handles insufficient user permissions.
    @ExceptionHandler(AccessDeniedException.class)
    public ResponseEntity<HttpResponse> accessDeniedException() {
        return this.createHttpResponse(FORBIDDEN, NOT_ENOUGH_PERMISSION);
    }

    // Handles unauthenticated requests.
    @ExceptionHandler(AuthenticationException.class)
    public ResponseEntity<HttpResponse> authenticationException() {
        return this.createHttpResponse(FORBIDDEN, NOT_AUTHENTICATED);
    }

    // Handles locked user accounts.
    @ExceptionHandler(LockedException.class)
    public ResponseEntity<HttpResponse> lockedException() {
        return this.createHttpResponse(UNAUTHORIZED, ACCOUNT_LOCKED);
    }

    // Handles expired JWT tokens.
    @ExceptionHandler(TokenExpiredException.class)
    public ResponseEntity<HttpResponse> tokenExpiredException(
            TokenExpiredException ex) {
        return this.createHttpResponse(UNAUTHORIZED, TOKEN_EXPIRED_ERROR);
    }

    // Handles duplicate email addresses.
    @ExceptionHandler(EmailExistException.class)
    public ResponseEntity<HttpResponse> emailExistException(
            EmailExistException ex) {
        return this.createHttpResponse(BAD_REQUEST, ex.getMessage());
    }

    // Handles duplicate usernames.
    @ExceptionHandler(UsernameExistException.class)
    public ResponseEntity<HttpResponse> usernameExistException(
            UsernameExistException ex) {
        return this.createHttpResponse(BAD_REQUEST, ex.getMessage());
    }

    // Handles email addresses that do not exist.
    @ExceptionHandler(EmailNotFoundException.class)
    public ResponseEntity<HttpResponse> emailNotFoundException(
            EmailNotFoundException ex) {
        return this.createHttpResponse(BAD_REQUEST, ex.getMessage());
    }

    // Handles unverified email addresses.
    @ExceptionHandler(EmailNotVerifiedException.class)
    public ResponseEntity<HttpResponse> emailNotVerifiedException(
            EmailNotVerifiedException ex) {
        return this.createHttpResponse(BAD_REQUEST, ex.getMessage());
    }

    // Handles users that cannot be found.
    @ExceptionHandler(UserNotFoundException.class)
    public ResponseEntity<HttpResponse> userNotFoundException(
            UserNotFoundException ex) {
        return this.createHttpResponse(BAD_REQUEST, ex.getMessage());
    }

    // Handles cities that cannot be found.
    @ExceptionHandler(CityNotFoundException.class)
    public ResponseEntity<HttpResponse> cityNotFoundException(
            CityNotFoundException ex) {
        return this.createHttpResponse(BAD_REQUEST, ex.getMessage());
    }

    // Handles duplicate favourite cities.
    @ExceptionHandler(FavouriteCityExistsException.class)
    public ResponseEntity<HttpResponse> favouriteCityExistsException(
            FavouriteCityExistsException ex) {
        return this.createHttpResponse(BAD_REQUEST, ex.getMessage());
    }

    // Handles users who have reached the favourite city limit.
    @ExceptionHandler(FavouriteCityMaxReachedException.class)
    public ResponseEntity<HttpResponse> favouriteCityMaxReachedException(
            FavouriteCityMaxReachedException ex) {
        return this.createHttpResponse(BAD_REQUEST, ex.getMessage());
    }

    // Handles favourite cities that cannot be found.
    @ExceptionHandler(FavouriteCityNotFoundException.class)
    public ResponseEntity<HttpResponse> favouriteCityNotFoundException(
            FavouriteCityNotFoundException ex) {
        return this.createHttpResponse(NOT_FOUND, ex.getMessage());
    }

    // Handles unauthorized deletion of another user's favourite city.
    @ExceptionHandler(FavouriteCityNotUserException.class)
    public ResponseEntity<HttpResponse> favouriteCityNotUserException(
            FavouriteCityNotUserException ex) {
        return this.createHttpResponse(FORBIDDEN, ex.getMessage());
    }

    // Handles external API errors while masking the API key.
    @ExceptionHandler(WebClientResponseException.class)
    public ResponseEntity<HttpResponse> webClientResponseException(
            WebClientResponseException ex) {
        return this.createHttpResponse(
                BAD_REQUEST, this.maskApiId(ex.getMessage()));
    }

    // Handles unsupported HTTP request methods.
    @ExceptionHandler(HttpRequestMethodNotSupportedException.class)
    public ResponseEntity<HttpResponse> methodNotSupportedException(
            HttpRequestMethodNotSupportedException ex) {
        HttpMethod supportedMethod = Objects.requireNonNull(
                ex.getSupportedHttpMethods()).iterator().next();

        return this.createHttpResponse(METHOD_NOT_ALLOWED,
                String.format(METHOD_IS_NOT_ALLOWED, supportedMethod));
    }

    // Logs unexpected exceptions and returns a generic error response.
    @ExceptionHandler(Exception.class)
    public ResponseEntity<HttpResponse> internalServerErrorException(
            Exception exception) {
        logger.error(exception.getMessage(), exception);
        return this.createHttpResponse(
                INTERNAL_SERVER_ERROR, INTERNAL_SERVER_ERROR_MSG);
    }

    // Handles database queries that return no results.
    @ExceptionHandler(NoResultException.class)
    public ResponseEntity<HttpResponse> notFoundException(
            NoResultException exception) {
        logger.error(exception.getMessage());
        return this.createHttpResponse(NOT_FOUND, exception.getMessage());
    }

    // Returns a 404 response for requests routed to the error endpoint.
    @GetMapping(ERROR_PATH)
    public ResponseEntity<HttpResponse> notFound404() throws Exception {
        return this.createHttpResponse(NOT_FOUND, NO_MAPPING_EXIST_URL);
    }
}