package com.bptn.weatherapp.security;

import java.util.Date;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import com.auth0.jwt.JWT;
import com.auth0.jwt.algorithms.Algorithm;
import com.auth0.jwt.interfaces.DecodedJWT;
import com.bptn.weatherapp.provider.ResourceProvider;

/** Creates and validates JWTs using the configured signing key and claims. */
@Component
public class JwtService {

final Logger logger = LoggerFactory.getLogger(this.getClass());

@Autowired
ResourceProvider provider;

/** Creates a signed JWT for a username with the requested lifetime. */
public String generateJwtToken(String username, long expiration) {
// Include issuer, audience, subject, and expiration claims in the signed token.
return JWT.create()
.withIssuer(this.provider.getJwtIssuer())
.withAudience(this.provider.getJwtAudience())
.withIssuedAt(new Date())
.withSubject(username)
.withExpiresAt(new Date(System.currentTimeMillis() + expiration))
.sign(Algorithm.HMAC512(this.provider.getJwtSecret()));
}

/** Validates a JWT signature and issuer, returning its decoded claims. */
public DecodedJWT verifyJwtToken(String token) {
return JWT.require(Algorithm.HMAC512(this.provider.getJwtSecret()))
.withIssuer(this.provider.getJwtIssuer())
.build()
.verify(token);
}

/** Validates a JWT and returns the username stored in its subject claim. */
public String getSubject(String token) {
return JWT.require(Algorithm.HMAC512(this.provider.getJwtSecret()))
.withIssuer(this.provider.getJwtIssuer())
.build()
.verify(token)
.getSubject();
}
}
