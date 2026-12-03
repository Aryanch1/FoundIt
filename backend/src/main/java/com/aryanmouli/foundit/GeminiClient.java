package com.aryanmouli.foundit;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

/**
 * Calls Google Gemini (gemini-3.5-flash-lite) through the
 * OpenAI-compatible endpoint, asking for a clear, shareable
 * lost-and-found post as strict JSON.
 *
 * The API key comes from the GEMINI_API_KEY environment variable only —
 * it never appears in code, the repo, or the app. When no key is set, or
 * the call fails, the caller falls back to the rule-based demo engine
 * instead of failing the request.
 */
@Service
public class GeminiClient {

  private static final String SYSTEM_PROMPT =
      "You write short, clear lost-and-found posts for a community board. Reply with ONLY a JSON "
          + "object, no markdown fences, no extra text, with exactly this field: text (the full "
          + "shareable post: a Lost: or Found: headline line, a blank line, 2-3 short sentences, "
          + "a blank line, then the safety line). Use ONLY the details given: kind, category, "
          + "colour, title, place, date, description. Never invent a name, place, date, or "
          + "detail. End with exactly this safety line: \"Please meet in a public place to hand "
          + "it over. Never share a home address.\" Never ask for or include a home address.";

  private final String apiKey;
  private final String model;
  private final String baseUrl;
  private final HttpClient http;
  private final ObjectMapper mapper;

  // @Autowired is required: the class also has a package-private
  // 5-arg constructor (used by unit tests), so without it Spring
  // falls back to looking for a no-arg constructor and boot fails.
  @Autowired
  public GeminiClient(
      @Value("${foundit.gemini.api-key:}") String apiKey,
      @Value("${foundit.gemini.model:gemini-3.5-flash-lite}") String model,
      @Value("${foundit.gemini.base-url:https://generativelanguage.googleapis.com/v1beta/openai/}")
          String baseUrl) {
    this(apiKey, model, baseUrl, HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(10)).build(),
        new ObjectMapper());
  }

  GeminiClient(String apiKey, String model, String baseUrl, HttpClient http, ObjectMapper mapper) {
    this.apiKey = apiKey == null ? "" : apiKey.trim();
    this.model = model;
    this.baseUrl = baseUrl.endsWith("/") ? baseUrl : baseUrl + "/";
    this.http = http;
    this.mapper = mapper;
  }

  public boolean isConfigured() {
    return !apiKey.isBlank();
  }

  public FoundItDtos.WriteResponse write(FoundItDtos.ItemDto item) throws Exception {
    if (!isConfigured()) {
      throw new IllegalStateException("GEMINI_API_KEY is not set");
    }
    StringBuilder userText = new StringBuilder();
    userText.append("Kind: ").append(MatchEngine.clean(item.kind(), "lost")).append("\n");
    userText.append("Category: ").append(MatchEngine.categoryLabel(item.category())).append("\n");
    userText.append("Colour: ").append(MatchEngine.clean(item.colour(), "")).append("\n");
    userText.append("Title: ").append(MatchEngine.clean(item.title(), "")).append("\n");
    userText.append("Place: ").append(MatchEngine.clean(item.place(), "")).append("\n");
    userText.append("Date: ").append(MatchEngine.clean(item.date(), "")).append("\n");
    userText.append("Description: ").append(MatchEngine.clean(item.description(), "")).append("\n");
    String body = mapper.writeValueAsString(new ChatRequest(
        model,
        List.of(
            new ChatMessage("system", SYSTEM_PROMPT),
            new ChatMessage("user", userText.toString())),
        0.3));
    HttpRequest request = HttpRequest.newBuilder()
        .uri(URI.create(baseUrl + "chat/completions"))
        .header("Content-Type", "application/json")
        .header("Authorization", "Bearer " + apiKey)
        .timeout(Duration.ofSeconds(30))
        .POST(HttpRequest.BodyPublishers.ofString(body))
        .build();
    HttpResponse<String> response = http.send(request, HttpResponse.BodyHandlers.ofString());
    if (response.statusCode() < 200 || response.statusCode() >= 300) {
      throw new IllegalStateException("Gemini returned HTTP " + response.statusCode());
    }
    JsonNode root = mapper.readTree(response.body());
    JsonNode content = root.path("choices").path(0).path("message").path("content");
    if (!content.isTextual()) {
      throw new IllegalStateException("Gemini returned no text content");
    }
    String json = content.asText().trim();
    if (json.startsWith("```")) {
      json = json.replaceFirst("(?s)^```(?:json)?\\s*", "").replaceFirst("(?s)\\s*```$", "");
    }
    JsonNode data = mapper.readTree(json);
    String text = data.path("text").asText("");
    if (text.isBlank()) {
      throw new IllegalStateException("Gemini returned an empty post");
    }
    return new FoundItDtos.WriteResponse(text, "live");
  }

  private record ChatRequest(String model, List<ChatMessage> messages, double temperature) {}

  private record ChatMessage(String role, String content) {}
}
