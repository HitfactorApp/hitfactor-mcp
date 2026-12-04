---
name: hitfactor-video-postmortem
description: Analyze how a specific published YouTube video is performing via Hitfactor MCP — resolving natural-language requests like "the video I published on Monday", comparing same-age benchmarks, Day-30 projection, traffic sources, and retention drop-offs with spoken lines. Use when a user asks how a recent or specific YouTube video is doing or why it underperformed or broke out.
---

# Hitfactor Video Postmortem

Diagnose a single published YouTube video on the user's connected channel using live Hitfactor benchmarks, traffic source splits, Day-30 view projections, and transcript-linked retention drop-offs.

## Always Note the 48-Hour Analytics Delay

YouTube Analytics metrics (impressions, CTR, traffic sources, organic split, average view duration, and retention curves) are delayed by **up to 48 hours**. Public view counts update sooner. Always check `dataFreshness.isWithin48HourDelayWindow` and `dataFreshness.latestAnalyticsDate`, and lead with the 48-hour caveat whenever the video is fresh or analytics are partial.

## Postmortem Workflow

Run these steps in order:

### 1. Resolve the video (`list_channel_videos`, 0 credits)

When the user refers to a video by relative date or partial title (for example, *"the video I published on Monday"*, *"my Postgres video"*, or *"last week's launch"*):

- Call `list_channel_videos` with `publishedAfter` / `publishedBefore` (`YYYY-MM-DD`) and/or `query`.
- Set `includeShorts: true` only if the user asks about a YouTube Short.
- Inspect the returned `videos` list and confirm the exact `videoId`, `title`, `publishedAt`, `hoursSincePublish`, `isWithin48HourDelayWindow`, and `analyticsReady`.
- If the user simply asks about their latest upload with no ambiguity, you can skip `list_channel_videos` and call `analyze_video` with `{ "latest": true }`.

### 2. Run the video diagnostic (`analyze_video`, 1 credit — 0 credits if within 48h / no analytics)

Call `analyze_video` with `{ "videoId": "<resolved-videoId>", "scope": "organic" }` (or `youtubeId`, `query`, or `latest: true`).

Note: If YouTube Analytics benchmarks are not yet available (for instance, the video was published within the last 48 hours), Hitfactor returns public view counts and a `dataFreshness` warning and **charges 0 credits**.

### 3. Separate Packaging Signals from Content Signals

Diagnose the video along two distinct axes instead of blending them:

1. **Packaging & Distribution (Did people click, and where did traffic come from?)**
   - Compare `benchmarks.metrics.impressions` and `benchmarks.metrics.clickThroughRatePercent` against `previous5Median`, `previous10Median`, and `trailing6mMedian`.
   - Inspect `trafficSources` (`Browse`, `Suggested`, `Search`, `External`, `Ads`). Low Browse share or low CTR points to a title/thumbnail packaging bottleneck or narrow topic appeal.
2. **Content & Retention (Did viewers stay after clicking?)**
   - Compare `stillWatchingAt30SecondsPercent`, `averagePercentViewed`, `averageViewDuration`, and the `25% / 50% / 75%` quartile hold against `previous5Median` and `previous10Median`.
   - Inspect `retentionDrops` — quote the exact `timestamp`, `percentThrough`, `relativeRetentionChange`, `stillWatchingPercent`, and `spokenLine` where viewers left.
3. **Trajectory (`projection`)**
   - When `projection.state === "callable"`, report `day30ProjectedViews`, the 80% interval (`day30Low80` to `day30High80`), and `breakoutStatus`.

## Output Structure

Present a crisp postmortem with these five parts:

1. **Verdict & Data Freshness**
   - One-sentence verdict on how the video is tracking vs. the channel's recent median (`previous5Median` / `previous10Median`).
   - State `hoursSincePublish`, `dataFreshness.latestAnalyticsDate`, and the **up-to-48-hour YouTube Analytics delay** caveat. If `isWithin48HourDelayWindow` is `true`, explicitly tell the user that impressions, CTR, and retention are not settled yet and recommend re-checking after 48 hours.
2. **Scorecard vs. Recent Uploads**
   - Compact table comparing This Video vs. Last 5 Median vs. Last 10 Median for views, impressions, CTR, 30s hold, AVP, and Day-30 projection (when available).
3. **Packaging & Traffic Readout**
   - Summarize whether discovery is driven by Browse, Suggested, Search, or External, and whether CTR / impressions are helping or capping reach.
4. **Retention & Steepest Drop-Offs**
   - Highlight the 30-second hook hold and the top 2–3 `retentionDrops` with timestamps and spoken lines explaining *why* viewers dropped there.
5. **What to Do Next**
   - **If packaging is the bottleneck (low CTR, strong retention):** Suggest testing a new title/thumbnail angle (offer to run `generate_titles` or `generate_thumbnail`).
   - **If the hook or pacing is the bottleneck (solid CTR, weak 30s hold or sharp mid-video drop):** Point to the exact spoken lines to tighten on the next video (offer to run `generate_hooks` or `critique_retention` on the next draft).
   - **If the video is breaking out:** Explain what worked so the user can plan a follow-up in the same pillar.
