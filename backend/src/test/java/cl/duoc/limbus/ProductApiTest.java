package cl.duoc.limbus;

import cl.duoc.limbus.product.ProductRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest(properties = {
    "spring.datasource.url=jdbc:sqlite::memory:",
    "spring.jpa.hibernate.ddl-auto=create-drop",
    "app.seed-demo=false"
})
@AutoConfigureMockMvc
class ProductApiTest {
    @Autowired MockMvc mvc;
    @Autowired ObjectMapper json;
    @Autowired ProductRepository repository;

    private static final String PRODUCT = """
        {"name":"Peluche de prueba","price":19990,"image":"/assets/plushies/faust.webp"}
        """;

    @BeforeEach
    void clearDatabase() {
        repository.deleteAll();
    }

    @Test
    void completeCrud() throws Exception {
        String body = mvc.perform(post("/api/products")
                .contentType(MediaType.APPLICATION_JSON).content(PRODUCT))
                .andExpect(status().isCreated())
                .andExpect(header().exists("Location"))
                .andReturn().getResponse().getContentAsString();
        String id = json.readTree(body).get("id").asText();

        mvc.perform(get("/api/products"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.length()").value(1));
        mvc.perform(get("/api/products/{id}", id))
                .andExpect(status().isOk()).andExpect(jsonPath("$.name").value("Peluche de prueba"));
        mvc.perform(put("/api/products/{id}", id)
                .contentType(MediaType.APPLICATION_JSON).content(PRODUCT.replace("19990", "20990")))
                .andExpect(status().isOk()).andExpect(jsonPath("$.price").value(20990));
        mvc.perform(delete("/api/products/{id}", id))
                .andExpect(status().isNoContent()).andExpect(content().string(""));
        mvc.perform(get("/api/products/{id}", id)).andExpect(status().isNotFound());
    }

    @Test
    void invalidPriceAndBlankNameReturn400() throws Exception {
        mvc.perform(post("/api/products").contentType(MediaType.APPLICATION_JSON)
                .content(PRODUCT.replace("19990", "-1").replace("Peluche de prueba", " ")))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.price").exists())
                .andExpect(jsonPath("$.errors.name").exists());
    }

    @Test
    void malformedJsonReturns400() throws Exception {
        mvc.perform(post("/api/products").contentType(MediaType.APPLICATION_JSON).content("{"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.detail").exists());
    }

    @Test
    void unknownUpdateAndDeleteReturn404() throws Exception {
        mvc.perform(put("/api/products/missing").contentType(MediaType.APPLICATION_JSON)
                .content(PRODUCT)).andExpect(status().isNotFound());
        mvc.perform(delete("/api/products/missing")).andExpect(status().isNotFound());
    }

    @Test
    void localReactOriginIsAllowed() throws Exception {
        mvc.perform(options("/api/products")
                .header("Origin", "http://localhost:3000")
                .header("Access-Control-Request-Method", "POST")
                .header("Access-Control-Request-Headers", "content-type"))
                .andExpect(status().isOk())
                .andExpect(header().string("Access-Control-Allow-Origin", "http://localhost:3000"));
    }

    @Test
    void otherOriginIsRejectedByCors() throws Exception {
        mvc.perform(get("/api/products").header("Origin", "https://other.example"))
                .andExpect(status().isForbidden());
    }
}
