package com.aryanmouli.foundit;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import org.springframework.stereotype.Service;

/**
 * Rule-based matcher and post writer: scores a lost item against found
 * items (and vice versa) on exactly four signals — same category (40),
 * same colour (25), same or nearby place (20), close date (up to 15) —
 * and writes a clear, shareable post from exactly the details given.
 * Used as the honest demo fallback when no Gemini key is set
 * (source "demo"), and as the safety net when the live call fails.
 * The rules mirror the app's on-device matcher in lib/matching.ts.
 */
@Service
public class MatchEngine {

  static String clean(String value, String fallback) {
    return value == null || value.isBlank() ? fallback : value.trim();
  }

  static long dayDiff(String aIso, String bIso) {
    try {
      LocalDate a = LocalDate.parse(clean(aIso, ""));
      LocalDate b = LocalDate.parse(clean(bIso, ""));
      return Math.abs(ChronoUnit.DAYS.between(a, b));
    } catch (Exception e) {
      return 999;
    }
  }

  static String categoryLabel(String category) {
    if (category == null) return "Other";
    return switch (category.trim().toLowerCase()) {
      case "keys" -> "Keys";
      case "wallet" -> "Wallet";
      case "umbrella" -> "Umbrella";
      case "bottle" -> "Water bottle";
      case "earbuds" -> "Earbuds case";
      case "idcard" -> "ID card";
      default -> "Other";
    };
  }

  /** Score one pair; null when they cannot match or score zero. */
  public FoundItDtos.ScoredMatch score(FoundItDtos.ItemDto a, FoundItDtos.ItemDto b) {
    if (a == null || b == null) return null;
    if (clean(a.kind(), "").equalsIgnoreCase(clean(b.kind(), ""))) return null;
    if (clean(a.id(), "").equals(clean(b.id(), ""))) return null;
    if (!"open".equalsIgnoreCase(clean(a.status(), "open")) || !"open".equalsIgnoreCase(clean(b.status(), "open"))) return null;
    List<String> reasons = new ArrayList<>();
    int score = 0;
    if (clean(a.category(), "").equalsIgnoreCase(clean(b.category(), "")) && !clean(a.category(), "").isEmpty()) {
      score += 40;
      reasons.add("Same category: " + categoryLabel(a.category()));
    }
    if (clean(a.colour(), "").equalsIgnoreCase(clean(b.colour(), "")) && !clean(a.colour(), "").isEmpty()) {
      score += 25;
      reasons.add("Same colour: " + clean(a.colour(), ""));
    }
    String pa = clean(a.place(), "").toLowerCase();
    String pb = clean(b.place(), "").toLowerCase();
    if (!pa.isEmpty() && !pb.isEmpty() && (pa.equals(pb) || pa.contains(pb) || pb.contains(pa))) {
      score += 20;
      reasons.add("Same place: " + clean(a.place(), ""));
    } else if (!pa.isEmpty() && !pb.isEmpty()) {
      Set<String> words = new HashSet<>();
      for (String w : pa.split("[^a-z0-9]+")) if (w.length() > 3) words.add(w);
      boolean shared = false;
      for (String w : pb.split("[^a-z0-9]+")) if (words.contains(w)) { shared = true; break; }
      if (shared) { score += 10; reasons.add("Places share a word"); }
    }
    long days = dayDiff(a.date(), b.date());
    if (days == 0) { score += 15; reasons.add("Same day"); }
    else if (days <= 2) { score += 12; reasons.add(days + (days == 1 ? " day apart" : " days apart")); }
    else if (days <= 7) { score += 7; reasons.add(days + " days apart"); }
    if (score == 0) return null;
    return new FoundItDtos.ScoredMatch(clean(b.id(), ""), score, reasons);
  }

  /** All scored matches for the request, best first. */
  public FoundItDtos.MatchResponse match(FoundItDtos.MatchRequest request) {
    List<FoundItDtos.ScoredMatch> matches = new ArrayList<>();
    if (request != null && request.candidates() != null) {
      for (FoundItDtos.ItemDto candidate : request.candidates()) {
        FoundItDtos.ScoredMatch m = score(request.item(), candidate);
        if (m != null) matches.add(m);
      }
    }
    matches.sort(Comparator.comparingInt(FoundItDtos.ScoredMatch::score).reversed());
    return new FoundItDtos.MatchResponse(matches, "demo");
  }

  /** Write a clear, shareable post for an item from exactly its details. */
  public FoundItDtos.WriteResponse write(FoundItDtos.ItemDto item) {
    String kind = clean(item.kind(), "lost").toLowerCase();
    String what = clean(item.colour(), "") + " " + categoryLabel(item.category()).toLowerCase();
    what = what.trim();
    String head = ("lost".equals(kind) ? "Lost: " : "Found: ") + what;
    String place = clean(item.place(), "nearby");
    String date = clean(item.date(), "recently");
    String description = clean(item.description(), "");
    String body;
    if ("lost".equals(kind)) {
      body = "I lost my " + what + " near " + place + " on " + date + ". " + description;
    } else {
      body = "I found a " + what + " near " + place + " on " + date + ". " + description
          + " Tell me one detail only the owner would know and I will hand it over.";
    }
    String text = head + "\n\n" + body.trim()
        + "\n\nPlease meet in a public place to hand it over. Never share a home address.";
    return new FoundItDtos.WriteResponse(text, "demo");
  }
}
