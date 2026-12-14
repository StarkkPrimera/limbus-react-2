package cl.duoc.limbus;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.*;
import org.springframework.security.test.context.support.WithMockUser;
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
    "LIMBUS_ADMIN_PASSWORD=only-for-testing",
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
    @WithMockUser(roles = "ADMIN")
    void completeCrud() throws Exception {
        String body = mvc.perform(post("/api/products").with(csrf())
                .contentType(MediaType.APPLICATION_JSON).content(PRODUCT))
                .andExpect(status().isCreated())
                .andExpect(header().exists("Location"))
                .andReturn().getResponse().getContentAsString();
        String id = json.readTree(body).get("id").asText();

        mvc.perform(get("/api/products"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.length()").value(1));
        mvc.perform(get("/api/products/{id}", id))
                .andExpect(status().isOk()).andExpect(jsonPath("$.name").value("Peluche de prueba"));
        mvc.perform(put("/api/products/{id}", id).with(csrf())
                .contentType(MediaType.APPLICATION_JSON).content(PRODUCT.replace("19990", "20990")))
                .andExpect(status().isOk()).andExpect(jsonPath("$.price").value(20990));
        mvc.perform(delete("/api/products/{id}", id).with(csrf()))
                .andExpect(status().isNoContent()).andExpect(content().string(""));
        mvc.perform(get("/api/products/{id}", id)).andExpect(status().isNotFound());
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    void invalidPriceAndBlankNameReturn400() throws Exception {
        mvc.perform(post("/api/products").with(csrf()).contentType(MediaType.APPLICATION_JSON)
                .content(PRODUCT.replace("19990", "-1").replace("Peluche de prueba", " ")))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.price").exists())
                .andExpect(jsonPath("$.errors.name").exists());
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    void malformedJsonReturns400() throws Exception {
        mvc.perform(post("/api/products").with(csrf()).contentType(MediaType.APPLICATION_JSON).content("{"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.detail").exists());
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    void unknownUpdateAndDeleteReturn404() throws Exception {
        mvc.perform(put("/api/products/missing").with(csrf()).contentType(MediaType.APPLICATION_JSON)
                .content(PRODUCT)).andExpect(status().isNotFound());
        mvc.perform(delete("/api/products/missing").with(csrf())).andExpect(status().isNotFound());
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

    @Test
    void anonymousCannotWrite() throws Exception {
        mvc.perform(post("/api/products").with(csrf()).contentType(MediaType.APPLICATION_JSON)
                .content(PRODUCT)).andExpect(status().isUnauthorized());
        org.junit.jupiter.api.Assertions.assertEquals(0, repository.count());
    }

    @Test
    @WithMockUser
    void nonAdminCannotDelete() throws Exception {
        mvc.perform(delete("/api/products/faust").with(csrf())).andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    void missingCsrfIsForbidden() throws Exception {
        mvc.perform(delete("/api/products/faust")).andExpect(status().isForbidden());
    }

    @Test
    void badPasswordIsRejected() throws Exception {
        mvc.perform(post("/api/login").with(csrf()).param("username", "admin")
                .param("password", "incorrecta")).andExpect(status().isUnauthorized());
    }

    @Test
    void loginAndLogout() throws Exception {
        var session = (org.springframework.mock.web.MockHttpSession) mvc.perform(post("/api/login")
                .with(csrf()).param("username", "admin").param("password", "only-for-testing"))
                .andExpect(status().isNoContent()).andReturn().getRequest().getSession();
        mvc.perform(get("/api/session").session(session)).andExpect(jsonPath("$.admin").value(true));
        mvc.perform(post("/api/logout").session(session).with(csrf())).andExpect(status().isNoContent());
        org.junit.jupiter.api.Assertions.assertTrue(session.isInvalid());
    }
}
