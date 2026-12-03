package com.aryanmouli.foundit;

import java.util.Map;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

/**
 * FoundIt endpoints. POST /api/match always answers with the rule-based
 * engine (honest, deterministic scoring). POST /api/write answers with
 * a live Gemini post when GEMINI_API_KEY is set, and with the honest
 * rule-based demo post otherwise — the app always says which mode
 * answered.
 */
@RestController
public class FoundItController {

  private final GeminiClient gemini;
  private final MatchEngine engine;

  public FoundItController(GeminiClient gemini, MatchEngine engine) {
    this.gemini = gemini;
    this.engine = engine;
  }

  @GetMapping("/api/health")
  public Map<String, String> health() {
    return Map.of("status", "ok", "app", "foundit");
  }

  @PostMapping(value = "/api/match", consumes = MediaType.APPLICATION_JSON_VALUE)
  public FoundItDtos.MatchResponse match(@RequestBody FoundItDtos.MatchRequest request) {
    return engine.match(request);
  }

  @PostMapping(value = "/api/write", consumes = MediaType.APPLICATION_JSON_VALUE)
  public FoundItDtos.WriteResponse write(@RequestBody FoundItDtos.ItemDto item) {
    if (gemini.isConfigured()) {
      try {
        return gemini.write(item);
      } catch (Exception e) {
        // Live failed — fall through to the demo writer, never fail the request.
      }
    }
    return engine.write(item);
  }
}
