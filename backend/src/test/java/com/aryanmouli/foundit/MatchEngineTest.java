package com.aryanmouli.foundit;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.List;
import org.junit.jupiter.api.Test;

class MatchEngineTest {

  private final MatchEngine engine = new MatchEngine();

  private static FoundItDtos.ItemDto item(String id, String kind, String category, String colour,
      String place, String date) {
    return new FoundItDtos.ItemDto(id, kind, category, colour, "title " + id, place, date,
        "a description", "Reply on this board", "open");
  }

  @Test
  void perfectMatchScoresOneHundred() {
    FoundItDtos.ScoredMatch m = engine.score(
        item("a", "lost", "umbrella", "navy", "Glassboro Library", "2026-12-02"),
        item("b", "found", "umbrella", "navy", "Glassboro Library", "2026-12-02"));
    assertEquals(100, m.score());
    assertEquals("b", m.itemId());
    assertEquals(4, m.reasons().size());
  }

  @Test
  void sameKindNeverMatches() {
    assertNull(engine.score(
        item("a", "lost", "keys", "silver", "Park", "2026-12-02"),
        item("b", "lost", "keys", "silver", "Park", "2026-12-02")));
  }

  @Test
  void categoryOnlyScoresFortyPlusDate() {
    FoundItDtos.ScoredMatch m = engine.score(
        item("a", "lost", "wallet", "black", "Park", "2026-12-01"),
        item("b", "found", "wallet", "brown", "Library", "2026-12-03"));
    assertEquals(52, m.score());
  }

  @Test
  void zeroScoreReturnsNull() {
    assertNull(engine.score(
        item("a", "lost", "wallet", "black", "Park", "2026-11-01"),
        item("b", "found", "bottle", "green", "Gym", "2026-12-02")));
  }

  @Test
  void reunitedItemsNeverMatch() {
    FoundItDtos.ItemDto closed = new FoundItDtos.ItemDto("b", "found", "keys", "silver",
        "t", "Park", "2026-12-02", "d", "c", "reunited");
    assertNull(engine.score(item("a", "lost", "keys", "silver", "Park", "2026-12-02"), closed));
  }

  @Test
  void matchResponseSortsBestFirstAndLabelsDemo() {
    FoundItDtos.MatchRequest req = new FoundItDtos.MatchRequest(
        item("a", "lost", "umbrella", "navy", "Glassboro Library", "2026-12-02"),
        List.of(
            item("weak", "found", "umbrella", "red", "Gym", "2026-12-02"),
            item("best", "found", "umbrella", "navy", "Glassboro Library", "2026-12-02")));
    FoundItDtos.MatchResponse res = engine.match(req);
    assertEquals("demo", res.source());
    assertEquals(2, res.matches().size());
    assertEquals("best", res.matches().get(0).itemId());
  }

  @Test
  void writePostUsesOnlyGivenDetailsAndSafetyLine() {
    FoundItDtos.WriteResponse w = engine.write(new FoundItDtos.ItemDto(
        "x", "found", "wallet", "black", "Black wallet, cards inside", "Rowan Park entrance",
        "2026-12-03", "Cards are still inside.", "Reply on this board", "open"));
    assertEquals("demo", w.source());
    assertTrue(w.text().startsWith("Found: black wallet"));
    assertTrue(w.text().contains("Rowan Park entrance"));
    assertTrue(w.text().contains("2026-12-03"));
    assertTrue(w.text().contains("meet in a public place"));
    assertTrue(w.text().contains("Never share a home address"));
  }

  @Test
  void dayDiffHandlesBadDates() {
    assertEquals(999, MatchEngine.dayDiff("not-a-date", "2026-12-02"));
    assertEquals(2, MatchEngine.dayDiff("2026-12-01", "2026-12-03"));
  }
}
