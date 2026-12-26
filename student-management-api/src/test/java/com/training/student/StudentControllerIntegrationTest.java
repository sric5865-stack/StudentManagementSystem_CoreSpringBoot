package com.training.student;

import static org.hamcrest.Matchers.containsString;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.training.student.repository.StudentRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

@SpringBootTest
@AutoConfigureMockMvc
class StudentControllerIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private StudentRepository studentRepository;

    @Test
    void crudAndSearchLifecycleWorksEndToEnd() throws Exception {
        String uniqueEmail = "integration.test." + System.nanoTime() + "@example.com";
        String createPayload = """
            {
              "fullName": "Integration Test Student",
              "email": "%s",
              "course": "Spring Boot",
              "age": 23
            }
            """.formatted(uniqueEmail);

        MvcResult createResult = mockMvc.perform(post("/api/students")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(createPayload))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").isNumber())
                .andExpect(jsonPath("$.fullName").value("Integration Test Student"))
                .andExpect(jsonPath("$.email").value(uniqueEmail))
                .andReturn();

        JsonNode created = objectMapper.readTree(createResult.getResponse().getContentAsString());
        long studentId = created.get("id").asLong();

        try {
            // Read all
            mockMvc.perform(get("/api/students"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$[?(@.id == " + studentId + ")].fullName")
                            .value("Integration Test Student"));

            // Read by ID
            mockMvc.perform(get("/api/students/{id}", studentId))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.course").value("Spring Boot"));

            // Search
            mockMvc.perform(get("/api/students/search").param("query", "Spring Boot"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$[?(@.id == " + studentId + ")].email")
                            .value(uniqueEmail));

            // Duplicate email conflict (case-insensitive)
            String duplicatePayload = """
                {
                  "fullName": "Duplicate Email User",
                  "email": "%s",
                  "course": "Java",
                  "age": 24
                }
                """.formatted(uniqueEmail.toUpperCase());

            mockMvc.perform(post("/api/students")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(duplicatePayload))
                    .andExpect(status().isConflict())
                    .andExpect(jsonPath("$.fieldErrors.email").exists());

            // Update
            String updatePayload = """
                {
                  "fullName": "Updated Test Student",
                  "email": "%s",
                  "course": "Angular",
                  "age": 25
                }
                """.formatted(uniqueEmail);

            mockMvc.perform(put("/api/students/{id}", studentId)
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(updatePayload))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.fullName").value("Updated Test Student"))
                    .andExpect(jsonPath("$.course").value("Angular"))
                    .andExpect(jsonPath("$.age").value(25));

            // Delete
            mockMvc.perform(delete("/api/students/{id}", studentId))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.message", containsString("deleted")));

            // Confirm gone
            mockMvc.perform(get("/api/students/{id}", studentId))
                    .andExpect(status().isNotFound());
        } finally {
            if (studentRepository.existsById(studentId)) {
                studentRepository.deleteById(studentId);
            }
        }
    }

    @Test
    void validationAndErrorHandlingReturnProperStatuses() throws Exception {
        String invalidPayload = """
            {
              "fullName": "A",
              "email": "not-an-email",
              "course": "",
              "age": 12
            }
            """;

        mockMvc.perform(post("/api/students")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(invalidPayload))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.fullName").exists())
                .andExpect(jsonPath("$.fieldErrors.email").exists())
                .andExpect(jsonPath("$.fieldErrors.course").exists())
                .andExpect(jsonPath("$.fieldErrors.age").exists());

        mockMvc.perform(post("/api/students")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{ malformed json"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").exists());

        mockMvc.perform(get("/api/students/{id}", 999999L))
                .andExpect(status().isNotFound());

        mockMvc.perform(get("/api/students/notanid"))
                .andExpect(status().isBadRequest());
    }
}
