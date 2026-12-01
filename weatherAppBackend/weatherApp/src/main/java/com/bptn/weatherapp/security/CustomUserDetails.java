package com.bptn.weatherapp.security;

import java.util.Collection;
import java.util.List;

import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import com.bptn.weatherapp.jpa.User;

/** Adapts the application user entity to Spring Security's user contract. */
public class CustomUserDetails implements UserDetails {

    private static final long serialVersionUID = 1L;

    private User user;

    /** Wraps the persisted user used during authentication. */
    public CustomUserDetails(User user) {
        super();
        this.user = user;
    }

    /** Returns the authorities granted to this account. */
    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        return List.of();
    }

    /** Returns the stored encoded password for credential verification. */
    @Override
    public String getPassword() {
        return this.user.getPassword();
    }

    /** Returns the account's username. */
    @Override
    public String getUsername() {
        return this.user.getUsername();
    }

    @Override
    public boolean isAccountNonExpired() {
        return true;
    }

    @Override
    public boolean isAccountNonLocked() {
        return true;
    }

    @Override
    public boolean isCredentialsNonExpired() {
        return true;
    }

    @Override
    public boolean isEnabled() {
        return true;
    }
}
