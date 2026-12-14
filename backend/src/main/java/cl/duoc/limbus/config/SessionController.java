package cl.duoc.limbus.config;

import jakarta.servlet.http.HttpServletRequest;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.*;

@RestController
public class SessionController {
    public record SessionInfo(boolean admin, String csrf) {}

    @GetMapping("/api/session")
    public SessionInfo session(HttpServletRequest request, CsrfToken token) {
        return new SessionInfo(request.isUserInRole("ADMIN"), token.getToken());
    }
}
