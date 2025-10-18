package com.email.email_writer_sb;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

// import javax.swing.*;

@Service
public class EmailGeneratorService {

    private final WebClient webClient;

    public EmailGeneratorService(WebClient.Builder webClientBuilder,
                                 @Value("${gemini.api.url}") String baseUrl,
                                 @Value("${gemini.api.key}") String geminiApiKey) {
        this.webClient = webClientBuilder.baseUrl(baseUrl).build();
        this.apiKey = geminiApiKey;
    }

    private final String apiKey;

    public String generateEmailReply(EmailRequestEntity emailRequestEntity) {



        //Build prompt
        String prompt = buildPrompt(emailRequestEntity);
        //Prepare raw JSON body
        String requestBody = String.format("""
                {
                    "contents": [
                      {
                        "parts": [
                          {
                            "text": "%s"
                          }
                        ]
                      }
                    ]
                  }""",prompt);
        //Send Request
        String response = webClient.post()
                .uri(uriBuilder -> uriBuilder.path("/v1beta/models/gemini-2.5-flash:generateContent").build())
                .header("x-goog-api-key", apiKey)
                .header("Content-Type: application/json")
                .bodyValue(requestBody)
                .retrieve()
                .bodyToMono(String.class)
                .block();

        //Extract Response
        return extractResponseContent(response);
    }

    private String extractResponseContent(String response) {
        try {
            ObjectMapper mapper = new ObjectMapper();
            JsonNode root = mapper.readTree(response);
            return root.path("candidates")
                    .get(0)
                    .path("content")
                    .path("parts")
                    .get(0)
                    .path("text")
                    .asText();
        } catch (JsonProcessingException e) {
            throw new RuntimeException(e);
        }
    }

    private String buildPrompt(EmailRequestEntity emailRequestEntity) {
        String tone = (emailRequestEntity.getTone() != null && !emailRequestEntity.getTone().isEmpty())
                ? emailRequestEntity.getTone().toLowerCase()
                : "professional";

        StringBuilder prompt = new StringBuilder();
        prompt.append("You are an expert email writing assistant. ")
                .append("Write a well-structured, natural, and thoughtful reply to the email below. ")
                .append("The reply should be clear, concise, polite, and in a ")
                .append(tone)
                .append(" tone. ")
                .append("Include a warm greeting, a main body addressing the content, and a polite closing. ")
                .append("If the message includes a question or request, address it helpfully and professionally. ")
                .append("Do not include unnecessary disclaimers. Just output the reply text.\n\n")
                .append("----- ORIGINAL EMAIL START -----\n")
                .append(emailRequestEntity.getEmailContent())
                .append("\n----- ORIGINAL EMAIL END -----\n\n")
                .append("Your reply:");
        return prompt.toString();
    }

}
