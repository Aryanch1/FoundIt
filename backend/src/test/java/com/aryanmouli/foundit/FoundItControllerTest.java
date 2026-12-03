package com.aryanmouli.foundit;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.fasterxml.jackson.databind.ObjectMapper;
import java.net.http.HttpClient;
import java.time.Duration;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;

class FoundItControllerTest {

  private FoundItController controller() {
    // No API key configured, so write must take the demo path.
    GeminiClient gemini = new GeminiClient("", "gemini-3.5-flash-lite",
        "https://generativelanguage.googleapis.com/v1beta/openai/",
        HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(5)).build(),
        new ObjectMapper());
    return new FoundItController(gemini, new MatchEngine());
  }

  private static FoundItDtos.ItemDto item(String id, String kind, String category, String colour,
      String place, String date) {
    return new FoundItDtos.ItemDto(id, kind, category, colour, "title " + id, place, date,
        "a description", "Reply on this board", "open");
  }

  @Test
  void healthReturnsOk() {
    Map<String, String> health = controller().health();
    assertEquals("ok", health.get("status"));
    assertEquals("foundit", health.get("app"));
  }

  @Test
  void matchEndpointScoresSeedPair() {
    FoundItDtos.MatchResponse res = controller().match(new FoundItDtos.MatchRequest(
        item("lost-1", "lost", "umbrella", "navy", "Glassboro Library", "2026-12-02"),
        List.of(item("found-1", "found", "umbrella", "navy", "Glassboro Library", "2026-12-03"))));
    assertEquals(1, res.matches().size());
    assertEquals(97, res.matches().get(0).score());
  }

  @Test
  void writeWithoutKeyReturnsDemoPost() {
    FoundItDtos.WriteResponse w = controller().write(
        item("x", "lost", "keys", "silver", "Main Street bus stop", "2026-12-01"));
    assertEquals("demo", w.source());
    assertTrue(w.text().contains("Lost: silver keys"));
  }

  @Test
  void matchWithNoCandidatesAnswersEmpty() {
    FoundItDtos.MatchResponse res = controller().match(new FoundItDtos.MatchRequest(
        item("a", "lost", "keys", "silver", "Park", "2026-12-02"), List.of()));
    assertEquals(0, res.matches().size());
    assertEquals("demo", res.source());
  }
}
