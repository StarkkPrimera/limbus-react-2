package cl.duoc.limbus.product;

import java.util.List;
import java.util.UUID;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@Transactional
public class ProductService {
    private final ProductRepository repository;

    public ProductService(ProductRepository repository) {
        this.repository = repository;
    }

    @Transactional(readOnly = true)
    public List<Product> findAll() {
        return repository.findAll(Sort.by("name"));
    }

    @Transactional(readOnly = true)
    public Product findById(String id) {
        return repository.findById(id).orElseThrow(() ->
                new ResponseStatusException(HttpStatus.NOT_FOUND, "Producto no encontrado."));
    }

    public Product create(ProductRequest request) {
        Product product = new Product(UUID.randomUUID().toString(),
                request.name().trim(), request.price(), request.image().trim());
        return repository.save(product);
    }

    public Product update(String id, ProductRequest request) {
        Product product = findById(id);
        product.update(request);
        return repository.save(product);
    }

    public void delete(String id) {
        repository.delete(findById(id));
    }
}
