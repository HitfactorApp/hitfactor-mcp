---
name: hitfactor-channel-audit
description: Audit a connected YouTube channel via Hitfactor MCP to identify where the channel is strong, where it is weak, which content pillars outperform or drag, and what to change next. Use when a user asks to analyze their channel, diagnose channel performance, review recent uploads, or plan what to do differently on YouTube.
---

# Hitfactor Channel Audit

Run a grounded executive audit of the user's connected YouTube channel using Hitfactor MCP tools. Every finding must come from live Hitfactor diagnostic data rather than generic YouTube advice.

## Always Note the 48-Hour Analytics Delay

YouTube serves Analytics metrics (impressions, CTR, traffic sources, organic split, average view duration, and retention curves) with a delay of **up to 48 hours**. Always state this caveat and include `dataFreshness.latestAnalyticsDate` near the top of your report so the user never misreads a brand-new upload as underperforming.

## Audit Workflow

Run these steps in order:

### 1. Run the free channel diagnostic (`analyze_channel`, 0 credits)

Call `analyze_channel` with `{ "recentVideosLimit": 10, "scope": "organic" }`.

Read these fields carefully:
- `dataFreshness`: `analyticsDelayHours` (48), `latestAnalyticsDate`, and `caveat`.
- `channel`: `title`, `videoCount`, `dataTier`, `profile`, and `profileReason`.
- `growth`: `classification`, `slope`, `era`, and `hiatus` (`classification`, `maxGapDays`, `medianGapDays`).
- `publishingCadence`: `last30Days`, `last90Days`, `last365Days`, `trend`, `medianDurationSeconds`, `durationCategory`, and `durationTrend`.
- `contentPillars`: `dominantPillar`, `bestPerformingPillar`, `dominantNotBest`, `deadWeightPillars`, and each pillar's `videoCount`, `pctOfChannel`, and `medianVpd`.
- `signals`: `strengths`, `weaknesses`, and `all` (with `classification`, `rho`, `quartileRatio`, `sampleSize`).
- `recommendations`: prioritized channel-level actions with `area`, `headline`, `detail`, and `evidence`.
- `retentionSummary`: `state`, `videosWithRetention`, and `topHookSignals`.
- `recentVideos`: same-age comparison (`views`, `baselineMedianViews`, `ratioToMedian`, `clickThroughRatePercent`, `stillWatchingAt30SecondsPercent`).

### 2. Optional deep-dive calls (only if the user wants deeper evidence or asks follow-ups)

- **Hook & drop-off deep dive:** Call `analyze_channel_retention` (1 credit) when `retentionSummary.state` is `ready` and the user wants specific mid-video drop-off patterns or hook examples.
- **Topic demand opportunities:** Call `research_demand` with `{ "onlyChannelNiche": true, "window": "d90" }` (1 credit) when the user wants concrete next-video topics backed by developer demand.
- **Spotlight a standout or underperforming recent upload:** Call `analyze_video` (1 credit; 0 if analytics are not yet available) on 1 specific video from `recentVideos` if the user wants to know *why* that upload broke out or stalled.

Check `credits_balance` (0 credits) before making extra billed calls if the user's budget is tight.

## Output Structure

Present a concise, actionable report with these five sections:

1. **Data Window & Snapshot**
   - State the channel profile, growth trend, recent upload cadence, and **explicitly note the up-to-48-hour YouTube Analytics delay** along with `dataFreshness.latestAnalyticsDate`.
2. **Where You Are Strong**
   - Cite concrete metrics from `signals.strengths`, top `contentPillars`, strong `topHookSignals`, and breakout `recentVideos` (`ratioToMedian > 1.2`).
3. **Where You Are Weak**
   - Cite concrete metrics from `signals.weaknesses`, `deadWeightPillars`, `dominantNotBest` mismatches, hiatus gaps, or weak recent CTR / 30-second hold.
4. **Content Pillar Allocation (Double Down vs. Cut)**
   - Compare share of uploads (`pctOfChannel`) against median views/day (`medianVpd`). Call out if the channel's most frequent topic is not its best performer.
5. **Top 3 Changes to Make Next**
   - Turn `recommendations` and `recentVideos` evidence into 3 specific, testable changes for the next 2 to 4 uploads (for example: shift pillar mix, tighten the first 30 seconds, or test sharper title/thumbnail packaging before filming with `generate_titles` or `generate_hooks`).

## Rules

- Keep recommendations concrete and tied to numbers returned by the tool.
- Never extrapolate missing metrics for videos published within the last 48 hours.
- If `channel.dataTier` or `retentionSummary.state` indicates limited history, say so plainly and focus on the signals with real sample size.
