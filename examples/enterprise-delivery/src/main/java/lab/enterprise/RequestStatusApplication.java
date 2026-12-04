package lab.enterprise;

import java.util.Map;

import io.micrometer.core.instrument.Counter;
import io.micrometer.core.instrument.MeterRegistry;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.health.contributor.Health;
import org.springframework.boot.health.contributor.HealthIndicator;
import org.springframework.context.annotation.Bean;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@SpringBootApplication
public class RequestStatusApplication {
    public static void main(String[] args) {
        SpringApplication.run(RequestStatusApplication.class, args);
    }

    @Bean
    HealthIndicator releaseHealthIndicator(@Value("${lab.release-ready:true}") boolean ready) {
        return () -> ready ? Health.up().build() : Health.down().build();
    }
}

@RestController
class RequestStatusController {
    private static final Logger LOG = LoggerFactory.getLogger(RequestStatusController.class);
    private static final Map<String, String> FIXTURES = Map.of(
            "R-1001", "RECEIVED", "R-1002", "IN_REVIEW");

    private final Counter found;

    RequestStatusController(MeterRegistry metrics) {
        found = metrics.counter("requests.status.lookups", "outcome", "found");
    }

    @GetMapping("/v1/requests/{id}")
    RequestStatus status(@PathVariable String id) {
        String state = FIXTURES.get(id);
        if (state == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND);
        }
        found.increment();
        LOG.atInfo().addKeyValue("outcome", "found").log("request_status_lookup");
        return new RequestStatus(id, state);
    }

    record RequestStatus(String id, String status) {}
}
