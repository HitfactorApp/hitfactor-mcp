---
name: hitfactor-content-gap
description: Find high-demand, under-served YouTube developer video opportunities by crossing topic demand (Views Map) with what creators actually say in spoken YouTube transcripts, spoken brand share of voice, and breakout opening hooks. Use when a user asks what video to make next, how to differentiate on a topic, how their product is talked about vs. competitors on YouTube, or how top creators open videos in a niche.
---

# Hitfactor Content Gap & Views-Map Research

Combine macro YouTube developer demand (`research_demand`) with spoken transcript evidence (`search_youtube`, `research_mentions`, `get_youtube_excerpt`) to surface white-space video angles grounded in live creator data.

## Workflow

Run these steps in order (total cost: 2–5 credits depending on depth):

### 1. Check rising demand on the Views Map (`research_demand`, 1 credit)

Call `research_demand` with `{ "window": "d90", "onlyChannelNiche": true }` (or pass `query` if the user brought a specific technology).
- Identify 2–3 topics with strong `d30` / `d90` views and positive momentum (`changePts > 0`).

### 2. Inspect what creators already say & where they disagree (`search_youtube`, 1 credit)

Call `search_youtube` with `{ "query": "<target topic>", "mode": "compare", "maxAgeDays": 180, "limit": 10 }`.
- Read `analysis.consensus`, `analysis.disagreements`, and `analysis.gotchas`.
- Inspect `citations` for `outlierRatio` and `performanceTier` (`breakout` >= 3x channel median, `strong` >= 1.5x).
- Note which angles every creator repeats verbatim versus which real-world trade-offs or demos remain unexplored.

### 3. Optional deep dives (only when relevant to the user's question)

- **Winning hooks in the niche (1 credit):** Call `search_youtube` with `{ "query": "<target topic>", "mode": "evidence", "onlyHooks": true, "minOutlierRatio": 2.0, "limit": 8 }` to see how breakout videos open in the first 45 seconds.
- **Spoken Share of Voice vs. competitors (1 credit):** Call `research_mentions` with `{ "term": "<product>", "compareTerms": ["<competitor1>", "<competitor2>"], "maxAgeDays": 90 }` to measure exact spoken mention share and find breakout videos mentioning the product.
- **Verify exact wording or setup steps (1 credit):** Call `get_youtube_excerpt` with `{ "youtubeId": "<id>", "timestampSeconds": <sec>, "windowSeconds": 90 }` on 1–2 key quotes when you need fuller surrounding context.

### 4. Optional handoff to concept ideation

Once the user picks a white-space angle, ask 2–4 concise questions about their firsthand benchmark, demo, or take, then offer to call `ideate_concepts` (25 credits) or `generate_titles` (4 credits).

## Output Structure

Present a concise brief with:
1. **Demand Signal**: Views-Map volume and momentum for the target topic.
2. **What Creators Already Say**: Consensus, disagreements, and gotchas with clickable timestamped YouTube links.
3. **Breakout Patterns & Share of Voice** (when run): Which videos hit `breakout` / `strong` performance tiers, how they opened, or how often the product is mentioned vs. competitors.
4. **White-Space Video Angles**: 2–3 specific, differentiated angles existing YouTube coverage misses.
