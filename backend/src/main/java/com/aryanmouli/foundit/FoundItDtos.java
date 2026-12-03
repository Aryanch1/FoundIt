package com.aryanmouli.foundit;

import java.util.List;

/** Request/response shapes for the FoundIt match and write service. */
public final class FoundItDtos {
  private FoundItDtos() {}

  /** One board item, as the app sends it. */
  public record ItemDto(
      String id,
      String kind,
      String category,
      String colour,
      String title,
      String place,
      String date,
      String description,
      String contactHint,
      String status) {}

  public record MatchRequest(ItemDto item, List<ItemDto> candidates) {}

  public record ScoredMatch(String itemId, int score, List<String> reasons) {}

  public record MatchResponse(List<ScoredMatch> matches, String source) {}

  public record WriteResponse(String text, String source) {}
}
