package cl.duoc.limbus.config;

import java.math.BigDecimal;
import java.util.List;
import cl.duoc.limbus.product.Product;
import cl.duoc.limbus.product.ProductRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.transaction.support.TransactionTemplate;

@Configuration
@ConditionalOnProperty(name = "app.seed-demo", havingValue = "true")
public class DemoData {
    @Bean
    CommandLineRunner seedProducts(ProductRepository repository, TransactionTemplate transaction) {
        return args -> transaction.executeWithoutResult(status -> {
            // Solo carga el catálogo al crear una base vacía.
            if (repository.count() == 0) {
                repository.saveAll(List.of(
                    new Product("faust", "Peluche de Faust", new BigDecimal("16990"),
                            "/assets/plushies/faust.webp"),
                    new Product("don-quixote", "Peluche de Don Quixote", new BigDecimal("15990"),
                            "/assets/plushies/don-quixote.webp"),
                    new Product("ishmael", "Peluche de Ishmael", new BigDecimal("17990"),
                            "/assets/plushies/ishmael.webp")
                ));
            }
        });
    }
}
