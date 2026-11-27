package cl.duoc.limbus.product;

import java.math.BigDecimal;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record ProductRequest(
        @NotBlank(message = "El nombre es obligatorio.")
        @Size(max = 120, message = "El nombre admite hasta 120 caracteres.")
        String name,

        @NotNull(message = "El precio es obligatorio.")
        @DecimalMin(value = "0.01", message = "El precio debe ser mayor que cero.")
        @Digits(integer = 10, fraction = 2, message = "Usa hasta 10 enteros y 2 decimales.")
        BigDecimal price,

        @NotBlank(message = "La ruta de imagen es obligatoria.")
        @Size(max = 500, message = "La ruta admite hasta 500 caracteres.")
        String image
) {}
