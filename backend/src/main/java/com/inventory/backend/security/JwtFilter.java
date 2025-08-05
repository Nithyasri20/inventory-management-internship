package com.inventory.backend.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;
import io.jsonwebtoken.Claims;

import java.io.IOException;
import java.util.ArrayList;
import java.util.List;

@Component
public class JwtFilter extends OncePerRequestFilter {

    @Autowired
    private JwtUtil jwtUtil;

    @Autowired
    private UserDetailsService userDetailsService;

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain filterChain)
            throws ServletException, IOException {
        String path = request.getRequestURI();
        String method = request.getMethod();
        
        System.out.println("\n=== Request Details ===");
        System.out.println("Request Method: " + method);
        System.out.println("Request Path: " + path);
        
        // Skip JWT validation for login, register, and test endpoints
        if (path.startsWith("/api/auth/")) {
            System.out.println("Skipping JWT validation for auth endpoint: " + path);
            filterChain.doFilter(request, response);
            return;
        }

        String authHeader = request.getHeader("Authorization");
        System.out.println("Authorization header: " + authHeader);
        
        if (authHeader == null) {
            System.out.println("No Authorization header found");
            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
            response.setContentType("application/json");
            response.getWriter().write("{\"error\":\"No JWT token found in Authorization header\"}");
            return;
        } else if (!authHeader.startsWith("Bearer ")) {
            System.out.println("Authorization header format incorrect - must start with 'Bearer '");
            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
            response.setContentType("application/json");
            response.getWriter().write("{\"error\":\"Authorization header must start with 'Bearer '\"}");
            return;
        }
        
        String token = null;
        String username = null;

        // Extract JWT token
        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            token = authHeader.substring(7);
            System.out.println("Extracted token: " + token);
            username = jwtUtil.extractUsername(token);
            System.out.println("Extracted username: " + username);
        } else {
            System.out.println("Authorization header format incorrect or missing");
            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
            response.setContentType("application/json");
            response.getWriter().write("{\"error\":\"Invalid Authorization header format\"}");
            return;
        }

        // Validate and set authentication
        if (username != null && SecurityContextHolder.getContext().getAuthentication() == null) {
            try {
                System.out.println("\n=== Authentication Details ===");
                System.out.println("Loading user details for: " + username);
                
                UserDetails userDetails = userDetailsService.loadUserByUsername(username);
                System.out.println("User details loaded: " + userDetails);
                System.out.println("User roles: " + userDetails.getAuthorities());
                
                if (jwtUtil.validateToken(token, userDetails)) {
                    System.out.println("\n=== Token Validation Success ===");
                    System.out.println("Token is valid for user: " + username);
                    
                    // Get role from token and convert to Spring Security authority
                    String role = jwtUtil.extractClaim(token, claims -> claims.get("role", String.class));
                    System.out.println("Role from token: " + role);
                    
                    // Create authorities based on role
                    List<SimpleGrantedAuthority> authorities = new ArrayList<>();
                    if (role != null) {
                        // Ensure role is uppercase and add ROLE_ prefix
                        authorities.add(new SimpleGrantedAuthority("ROLE_" + role.toUpperCase()));
                    }
                    
                    UsernamePasswordAuthenticationToken authToken = new UsernamePasswordAuthenticationToken(
                            userDetails,
                            token,
                            authorities
                    );
                    authToken.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
                    SecurityContextHolder.getContext().setAuthentication(authToken);
                    System.out.println("Authentication set successfully for user: " + username);
                    System.out.println("Authentication details: " + SecurityContextHolder.getContext().getAuthentication());
                    
                    // Continue with the filter chain
                    filterChain.doFilter(request, response);
                } else {
                    System.out.println("\n=== Token Validation Failed ===");
                    System.out.println("Token: " + token);
                    System.out.println("Extracted username from token: " + jwtUtil.extractUsername(token));
                    System.out.println("Extracted role from token: " + jwtUtil.extractClaim(token, claims -> claims.get("role", String.class)));
                    
                    response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
                    response.setContentType("application/json");
                    response.getWriter().write("{\"error\":\"Invalid JWT token\"}");
                }
            } catch (Exception e) {
                System.out.println("\n=== Error during authentication ===");
                e.printStackTrace();
                response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
                response.setContentType("application/json");
                response.getWriter().write("{\"error\":\"Authentication error: " + e.getMessage() + "\"}");
                return;
            }
        } else {
            System.out.println("\n=== Authentication Context ===");
            System.out.println("No valid token or username found");
            if (username == null) {
                System.out.println("Extracted username is null");
            } else {
                System.out.println("Authentication already exists in context");
                System.out.println("Current authentication: " + SecurityContextHolder.getContext().getAuthentication());
            }
            
            // Continue with the next filter
            System.out.println("\n=== Filter Chain ===");
            System.out.println("Continuing filter chain for path: " + path);
            System.out.println("Final authentication status: " + SecurityContextHolder.getContext().getAuthentication());
            
            filterChain.doFilter(request, response);
        }
    }
}
