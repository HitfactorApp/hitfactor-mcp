/**
 * Tool definitions for the Hitfactor REST API (https://hitfactorapp.com/api/v1).
 * Each entry binds an MCP tool name, JSON Schema input/output definitions, and
 * safety annotations to its Hitfactor REST endpoint.
 */

export type ToolCategory = "credits" | "research" | "analytics" | "packaging" | "retention" | "scripts" | "editor";

export interface ToolAnnotations {
  title: string;
  readOnlyHint: boolean;
  destructiveHint: boolean;
  idempotentHint: boolean;
  openWorldHint: boolean;
}

export interface ToolJsonSchema {
  type: "object";
  properties: Record<string, unknown>;
  required?: string[];
  additionalProperties?: boolean;
}

export interface HitfactorToolSpec {
  name: string;
  category: ToolCategory;
  restMethod: "GET" | "POST";
  restPath: string;
  scope: string | null;
  mode: "sync" | "async";
  description: string;
  inputSchema: ToolJsonSchema;
  outputSchema: ToolJsonSchema;
  annotations: ToolAnnotations;
}

export const HITFACTOR_TOOLS: readonly HitfactorToolSpec[] = [
  {
    "name": "credits_balance",
    "category": "credits",
    "restMethod": "GET",
    "restPath": "/credits/balance",
    "scope": null,
    "mode": "sync",
    "description": "Read the organization credit balance (availableCredits) and per-grant expiration dates. Call before expensive generation or export tools to check budget; read-only and costs 0 credits.",
    "inputSchema": {
      "type": "object",
      "properties": {}
    },
    "outputSchema": {
      "type": "object",
      "required": [
        "data",
        "meta"
      ],
      "properties": {
        "data": {
          "type": "object",
          "properties": {
            "availableCredits": {
              "type": "integer",
              "minimum": -9007199254740991,
              "maximum": 9007199254740991
            },
            "grants": {
              "type": "array",
              "items": {
                "type": "object",
                "properties": {
                  "creditsRemaining": {
                    "type": "integer",
                    "minimum": -9007199254740991,
                    "maximum": 9007199254740991
                  },
                  "expiresAt": {
                    "type": "string"
                  }
                },
                "required": [
                  "creditsRemaining",
                  "expiresAt"
                ],
                "additionalProperties": false
              }
            }
          },
          "required": [
            "availableCredits",
            "grants"
          ],
          "additionalProperties": false
        },
        "meta": {
          "type": "object",
          "description": "Request tracking and credit billing metadata.",
          "required": [
            "requestId",
            "creditsCharged",
            "creditsRemaining"
          ],
          "properties": {
            "requestId": {
              "type": "string",
              "description": "Unique server request ID for tracing."
            },
            "creditsCharged": {
              "type": "integer",
              "description": "Credits deducted by this call (0 on free or waived calls)."
            },
            "creditsRemaining": {
              "type": [
                "integer",
                "null"
              ],
              "description": "Organization credits remaining after this call."
            },
            "replayed": {
              "type": "boolean",
              "description": "True when served from an idempotent replay cache."
            }
          }
        }
      }
    },
    "annotations": {
      "title": "Credits Balance",
      "readOnlyHint": true,
      "destructiveHint": false,
      "idempotentHint": true,
      "openWorldHint": true
    }
  },
  {
    "name": "operation_get",
    "category": "credits",
    "restMethod": "GET",
    "restPath": "/operations/{operationId}",
    "scope": null,
    "mode": "sync",
    "description": "Poll an asynchronous Hitfactor operation by operationId returned from generate_script, ideate_concepts, generate_thumbnail, critique_retention, editor_upload_complete (video), or editor_export. Returns status (queued, running, succeeded, failed, canceled), result payload on success, or error details on failure; read-only and costs 0 credits.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "operationId": {
          "type": "string",
          "minLength": 1,
          "description": "Async operation ID (apiop_...) returned by a 202/async tool call."
        }
      },
      "required": [
        "operationId"
      ]
    },
    "outputSchema": {
      "type": "object",
      "required": [
        "data",
        "meta"
      ],
      "properties": {
        "data": {
          "type": "object",
          "properties": {
            "operationId": {
              "type": "string"
            },
            "toolName": {
              "type": "string"
            },
            "status": {
              "type": "string",
              "enum": [
                "queued",
                "running",
                "succeeded",
                "failed",
                "canceled"
              ]
            },
            "result": {
              "anyOf": [
                {},
                {
                  "type": "null"
                }
              ]
            },
            "error": {
              "anyOf": [
                {
                  "type": "object",
                  "properties": {
                    "code": {
                      "type": "string"
                    },
                    "message": {
                      "type": "string"
                    }
                  },
                  "required": [
                    "code",
                    "message"
                  ],
                  "additionalProperties": false
                },
                {
                  "type": "null"
                }
              ]
            },
            "createdAt": {
              "type": "string"
            },
            "startedAt": {
              "type": [
                "string",
                "null"
              ]
            },
            "completedAt": {
              "type": [
                "string",
                "null"
              ]
            },
            "expiresAt": {
              "type": [
                "string",
                "null"
              ]
            }
          },
          "required": [
            "operationId",
            "toolName",
            "status",
            "result",
            "error",
            "createdAt",
            "startedAt",
            "completedAt",
            "expiresAt"
          ],
          "additionalProperties": false
        },
        "meta": {
          "type": "object",
          "description": "Request tracking and credit billing metadata.",
          "required": [
            "requestId",
            "creditsCharged",
            "creditsRemaining"
          ],
          "properties": {
            "requestId": {
              "type": "string",
              "description": "Unique server request ID for tracing."
            },
            "creditsCharged": {
              "type": "integer",
              "description": "Credits deducted by this call (0 on free or waived calls)."
            },
            "creditsRemaining": {
              "type": [
                "integer",
                "null"
              ],
              "description": "Organization credits remaining after this call."
            },
            "replayed": {
              "type": "boolean",
              "description": "True when served from an idempotent replay cache."
            }
          }
        }
      }
    },
    "annotations": {
      "title": "Operation Get",
      "readOnlyHint": true,
      "destructiveHint": false,
      "idempotentHint": true,
      "openWorldHint": true
    }
  },
  {
    "name": "research_demand",
    "category": "research",
    "restMethod": "POST",
    "restPath": "/research/demand",
    "scope": "research:read",
    "mode": "sync",
    "description": "Query ranked YouTube developer topic demand (views, share of tech attention, period-over-period delta, and channel breadth) over d30, d90, or d365 windows. Use research_demand for sustained YouTube search/viewer demand, research_radar for breaking developer news, and ideate_concepts to turn topics into channel-specific video briefs. Read-only; returns snapshotDate, totalTopics, and topics sorted by views. Costs 1 credit.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "query": {
          "description": "Optional case-insensitive keyword filter; all whitespace-separated tokens must match the topic label. Omit to browse top topics by views.",
          "type": "string",
          "maxLength": 200
        },
        "window": {
          "default": "d30",
          "description": "Trailing YouTube demand aggregation window: d30 (30 days, default), d90 (90 days), or d365 (365 days).",
          "type": "string",
          "enum": [
            "d30",
            "d90",
            "d365"
          ]
        },
        "stability": {
          "default": "all",
          "description": "Filter by audience breadth: all (default), distributed (3+ channels driving views), or fragile (1-2 channels).",
          "type": "string",
          "enum": [
            "all",
            "distributed",
            "fragile"
          ]
        },
        "limit": {
          "default": 20,
          "description": "Maximum number of ranked topics to return (1-50, default 20).",
          "type": "integer",
          "minimum": 1,
          "maximum": 50
        },
        "onlyChannelNiche": {
          "default": false,
          "description": "When true, restrict results to topics matching the connected channel content territory nodes (default false).",
          "type": "boolean"
        }
      }
    },
    "outputSchema": {
      "type": "object",
      "required": [
        "data",
        "meta"
      ],
      "properties": {
        "data": {
          "type": "object",
          "properties": {
            "snapshotDate": {
              "type": [
                "string",
                "null"
              ]
            },
            "window": {
              "type": "string",
              "enum": [
                "d30",
                "d90",
                "d365"
              ]
            },
            "totalTopics": {
              "type": "integer",
              "minimum": -9007199254740991,
              "maximum": 9007199254740991
            },
            "topics": {
              "type": "array",
              "items": {
                "type": "object",
                "properties": {
                  "topicId": {
                    "type": "string"
                  },
                  "label": {
                    "type": "string"
                  },
                  "kind": {
                    "type": "string",
                    "enum": [
                      "core",
                      "adjacent",
                      "excluded",
                      "non_tech"
                    ]
                  },
                  "shareOfCore": {
                    "type": [
                      "number",
                      "null"
                    ]
                  },
                  "delta": {
                    "type": [
                      "number",
                      "null"
                    ]
                  },
                  "views": {
                    "type": "integer",
                    "minimum": -9007199254740991,
                    "maximum": 9007199254740991
                  },
                  "stability": {
                    "type": "string",
                    "enum": [
                      "distributed",
                      "fragile"
                    ]
                  },
                  "channelCount": {
                    "type": "integer",
                    "minimum": -9007199254740991,
                    "maximum": 9007199254740991
                  },
                  "nicheMatch": {
                    "type": "boolean"
                  },
                  "matchedTerritoryNodes": {
                    "type": "array",
                    "items": {
                      "type": "string"
                    }
                  },
                  "topChannels": {
                    "type": "array",
                    "items": {
                      "type": "object",
                      "properties": {
                        "channelId": {
                          "type": "string"
                        },
                        "title": {
                          "type": "string"
                        },
                        "views": {
                          "type": "number"
                        }
                      },
                      "required": [
                        "channelId"
                      ],
                      "additionalProperties": false
                    }
                  }
                },
                "required": [
                  "topicId",
                  "label",
                  "kind",
                  "shareOfCore",
                  "delta",
                  "views",
                  "stability",
                  "channelCount"
                ],
                "additionalProperties": false
              }
            }
          },
          "required": [
            "snapshotDate",
            "window",
            "totalTopics",
            "topics"
          ],
          "additionalProperties": false
        },
        "meta": {
          "type": "object",
          "description": "Request tracking and credit billing metadata.",
          "required": [
            "requestId",
            "creditsCharged",
            "creditsRemaining"
          ],
          "properties": {
            "requestId": {
              "type": "string",
              "description": "Unique server request ID for tracing."
            },
            "creditsCharged": {
              "type": "integer",
              "description": "Credits deducted by this call (0 on free or waived calls)."
            },
            "creditsRemaining": {
              "type": [
                "integer",
                "null"
              ],
              "description": "Organization credits remaining after this call."
            },
            "replayed": {
              "type": "boolean",
              "description": "True when served from an idempotent replay cache."
            }
          }
        }
      }
    },
    "annotations": {
      "title": "Research Demand",
      "readOnlyHint": true,
      "destructiveHint": false,
      "idempotentHint": true,
      "openWorldHint": true
    }
  },
  {
    "name": "research_radar",
    "category": "research",
    "restMethod": "POST",
    "restPath": "/research/radar",
    "scope": "research:read",
    "mode": "sync",
    "description": "Read the latest cached Hitfactor Tech Radar snapshot of breaking developer stories from GitHub, Hacker News, Reddit, X, Hugging Face, and RSS with existing YouTube video coverage counts. Use research_radar for timely news gaps and research_demand for sustained 30/90/365-day YouTube topic demand. Read-only snapshot query; returns capturedAt, storyCount, and stories. Costs 1 credit.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "query": {
          "description": "Optional keyword filter matching story title, summary, or topics. Omit to return top breakout stories.",
          "type": "string",
          "maxLength": 200
        },
        "source": {
          "default": "all",
          "description": "Feed source filter: all (default), github, hn, reddit, x, hf, or rss.",
          "type": "string",
          "enum": [
            "all",
            "github",
            "hn",
            "reddit",
            "x",
            "hf",
            "rss"
          ]
        },
        "limit": {
          "default": 20,
          "description": "Maximum number of stories to return (1-50, default 20).",
          "type": "integer",
          "minimum": 1,
          "maximum": 50
        },
        "maxYoutubeCoverage": {
          "description": "Optional upper bound on existing YouTube videos covering the story (e.g. 2 to find under-covered stories).",
          "type": "integer",
          "minimum": 0,
          "maximum": 9007199254740991
        },
        "onlyOrgTerritory": {
          "default": false,
          "description": "When true, return only stories matching the connected channel content territory terms (default false).",
          "type": "boolean"
        }
      }
    },
    "outputSchema": {
      "type": "object",
      "required": [
        "data",
        "meta"
      ],
      "properties": {
        "data": {
          "type": "object",
          "properties": {
            "capturedAt": {
              "type": [
                "string",
                "null"
              ]
            },
            "storyCount": {
              "type": "integer",
              "minimum": -9007199254740991,
              "maximum": 9007199254740991
            },
            "stories": {
              "type": "array",
              "items": {
                "type": "object",
                "properties": {
                  "title": {
                    "type": "string"
                  },
                  "url": {
                    "type": "string"
                  },
                  "sources": {
                    "type": "array",
                    "items": {
                      "type": "string"
                    }
                  },
                  "attentionScore": {
                    "type": "number"
                  },
                  "youtubeCoverage": {
                    "type": "integer",
                    "minimum": -9007199254740991,
                    "maximum": 9007199254740991
                  },
                  "summary": {
                    "type": "string"
                  },
                  "topics": {
                    "type": "array",
                    "items": {
                      "type": "string"
                    }
                  },
                  "territoryMatch": {
                    "type": "boolean"
                  }
                },
                "required": [
                  "title",
                  "url",
                  "sources",
                  "attentionScore",
                  "youtubeCoverage"
                ],
                "additionalProperties": false
              }
            }
          },
          "required": [
            "capturedAt",
            "storyCount",
            "stories"
          ],
          "additionalProperties": false
        },
        "meta": {
          "type": "object",
          "description": "Request tracking and credit billing metadata.",
          "required": [
            "requestId",
            "creditsCharged",
            "creditsRemaining"
          ],
          "properties": {
            "requestId": {
              "type": "string",
              "description": "Unique server request ID for tracing."
            },
            "creditsCharged": {
              "type": "integer",
              "description": "Credits deducted by this call (0 on free or waived calls)."
            },
            "creditsRemaining": {
              "type": [
                "integer",
                "null"
              ],
              "description": "Organization credits remaining after this call."
            },
            "replayed": {
              "type": "boolean",
              "description": "True when served from an idempotent replay cache."
            }
          }
        }
      }
    },
    "annotations": {
      "title": "Research Radar",
      "readOnlyHint": true,
      "destructiveHint": false,
      "idempotentHint": true,
      "openWorldHint": true
    }
  },
  {
    "name": "search_youtube",
    "category": "research",
    "restMethod": "POST",
    "restPath": "/research/search",
    "scope": "research:read",
    "mode": "sync",
    "description": "Search spoken transcripts across developer YouTube videos to find what creators actually said, returning clickable timestamped video quotes, performance tiers, and an optional synthesized answer or creator comparison. Use search_youtube to find exact creator quotes, hooks (onlyHooks: true), or trade-offs (mode: \"compare\"), get_youtube_excerpt to read a 30-180s surrounding window around a specific timestamp, research_mentions to measure spoken share of voice across brands or tools, research_demand for sustained 30/90/365-day YouTube topic view trends, and research_radar for breaking developer stories. Read-only; costs 1 credit (0 credits if unavailable or rate-limited).",
    "inputSchema": {
      "type": "object",
      "properties": {
        "query": {
          "type": "string",
          "minLength": 2,
          "maxLength": 500,
          "description": "Natural-language search query over full spoken YouTube developer transcripts (2-500 characters). Supports exact product/version terms, creator quotes, and technical questions."
        },
        "mode": {
          "default": "answer",
          "description": "Output mode: \"answer\" (default) returns a concise synthesized answer grounded in inline [N] references plus clickable timestamped video quotes; \"compare\" returns structured creator consensus, disagreements, and gotchas; \"evidence\" returns ranked timestamped video transcript quotes without an AI summary. All modes cost 1 credit.",
          "type": "string",
          "enum": [
            "answer",
            "evidence",
            "compare"
          ]
        },
        "limit": {
          "default": 8,
          "description": "Maximum number of timestamped video citations to return across distinct videos (1-15, default 8).",
          "type": "integer",
          "minimum": 1,
          "maximum": 15
        },
        "maxAgeDays": {
          "description": "Optional maximum video age in days (1-3650). Omit to use an automatic recency window suited to the query.",
          "type": "integer",
          "minimum": 1,
          "maximum": 3650
        },
        "minViews": {
          "description": "Optional inclusive minimum YouTube view count filter (>= 0).",
          "type": "integer",
          "minimum": 0,
          "maximum": 9007199254740991
        },
        "channelIds": {
          "description": "Optional list of up to 20 Hitfactor channel IDs to restrict search to specific creators.",
          "maxItems": 20,
          "type": "array",
          "items": {
            "type": "string",
            "minLength": 1,
            "maxLength": 128
          }
        },
        "maxQuotesPerVideo": {
          "default": 2,
          "description": "Maximum transcript quotes returned per video to preserve multi-creator diversity (1-3, default 2).",
          "type": "integer",
          "minimum": 1,
          "maximum": 3
        },
        "onlyHooks": {
          "description": "When true, restricts search to video opening hooks (first 45 seconds) so you can study how top creators open videos on a topic.",
          "type": "boolean"
        },
        "minOutlierRatio": {
          "description": "Optional minimum channel-relative view multiple (for example, 2.0 for 2x strong performers or 3.0 for 3x+ breakout hits).",
          "type": "number",
          "minimum": 1,
          "maximum": 100
        }
      },
      "required": [
        "query"
      ]
    },
    "outputSchema": {
      "type": "object",
      "required": [
        "data",
        "meta"
      ],
      "properties": {
        "data": {
          "type": "object",
          "properties": {
            "query": {
              "type": "string",
              "description": "Normalized search query executed."
            },
            "mode": {
              "type": "string",
              "enum": [
                "answer",
                "evidence",
                "compare"
              ],
              "description": "Executed output mode: \"answer\", \"compare\", or \"evidence\"."
            },
            "answer": {
              "description": "Concise grounded synthesis with inline [N] citations (present when mode is \"answer\" or \"compare\").",
              "type": "string"
            },
            "analysis": {
              "description": "Structured consensus, disagreements, and gotchas across creators (present only when mode is \"compare\").",
              "type": "object",
              "properties": {
                "consensus": {
                  "type": "array",
                  "items": {
                    "type": "string"
                  },
                  "description": "Points where multiple creators agree, with inline timestamped links."
                },
                "disagreements": {
                  "type": "array",
                  "items": {
                    "type": "string"
                  },
                  "description": "Points where creators disagree or highlight trade-offs."
                },
                "gotchas": {
                  "type": "array",
                  "items": {
                    "type": "string"
                  },
                  "description": "Concrete pitfalls, edge cases, or caveats raised in the clips."
                }
              },
              "required": [
                "consensus",
                "disagreements",
                "gotchas"
              ],
              "additionalProperties": false
            },
            "resultCount": {
              "type": "integer",
              "minimum": -9007199254740991,
              "maximum": 9007199254740991,
              "description": "Number of timestamped video citations returned."
            },
            "citations": {
              "type": "array",
              "items": {
                "type": "object",
                "properties": {
                  "index": {
                    "type": "integer",
                    "minimum": -9007199254740991,
                    "maximum": 9007199254740991,
                    "description": "1-based citation index matching inline [N] references in answer."
                  },
                  "youtubeId": {
                    "type": "string",
                    "description": "Public 11-character YouTube watch ID."
                  },
                  "videoTitle": {
                    "type": "string",
                    "description": "Published video title."
                  },
                  "channelTitle": {
                    "type": "string",
                    "description": "YouTube channel display name."
                  },
                  "publishedAt": {
                    "type": "string",
                    "description": "ISO-8601 publish timestamp of the video."
                  },
                  "latestViews": {
                    "type": "integer",
                    "minimum": -9007199254740991,
                    "maximum": 9007199254740991,
                    "description": "Latest known YouTube view count."
                  },
                  "durationSeconds": {
                    "type": "integer",
                    "minimum": -9007199254740991,
                    "maximum": 9007199254740991,
                    "description": "Total video duration in seconds."
                  },
                  "timestampSeconds": {
                    "type": "integer",
                    "minimum": -9007199254740991,
                    "maximum": 9007199254740991,
                    "description": "Start timestamp in seconds for the cited quote."
                  },
                  "url": {
                    "type": "string",
                    "description": "Clickable YouTube watch URL anchored at timestampSeconds (https://youtu.be/<youtubeId>?t=<seconds>)."
                  },
                  "excerpt": {
                    "type": "string",
                    "description": "Verbatim spoken transcript quote supporting the citation."
                  },
                  "outlierRatio": {
                    "description": "Video views divided by the channel median views (for example, 4.2 means 4.2x typical channel views).",
                    "type": "number"
                  },
                  "performanceTier": {
                    "type": "string",
                    "enum": [
                      "breakout",
                      "strong",
                      "typical"
                    ],
                    "description": "Channel-relative performance tier: \"breakout\" (>=3x channel median), \"strong\" (>=1.5x), or \"typical\"."
                  }
                },
                "required": [
                  "index",
                  "youtubeId",
                  "videoTitle",
                  "channelTitle",
                  "publishedAt",
                  "latestViews",
                  "durationSeconds",
                  "timestampSeconds",
                  "url",
                  "excerpt"
                ],
                "additionalProperties": false
              },
              "description": "Ranked timestamped video transcript quotes across creators."
            }
          },
          "required": [
            "query",
            "mode",
            "resultCount",
            "citations"
          ],
          "additionalProperties": false
        },
        "meta": {
          "type": "object",
          "description": "Request tracking and credit billing metadata.",
          "required": [
            "requestId",
            "creditsCharged",
            "creditsRemaining"
          ],
          "properties": {
            "requestId": {
              "type": "string",
              "description": "Unique server request ID for tracing."
            },
            "creditsCharged": {
              "type": "integer",
              "description": "Credits deducted by this call (0 on free or waived calls)."
            },
            "creditsRemaining": {
              "type": [
                "integer",
                "null"
              ],
              "description": "Organization credits remaining after this call."
            },
            "replayed": {
              "type": "boolean",
              "description": "True when served from an idempotent replay cache."
            }
          }
        }
      }
    },
    "annotations": {
      "title": "Search YouTube",
      "readOnlyHint": true,
      "destructiveHint": false,
      "idempotentHint": true,
      "openWorldHint": true
    }
  },
  {
    "name": "get_youtube_excerpt",
    "category": "research",
    "restMethod": "POST",
    "restPath": "/research/excerpt",
    "scope": "research:read",
    "mode": "sync",
    "description": "Read a bounded 30-180 second spoken transcript window around a specific timestamp in a YouTube video found via search_youtube or research_mentions. Useful for verifying exact phrasing, code steps, or fuller context around a quote without pulling an entire video. Rate-limited to 3 excerpts per video per day and 150 excerpts per organization per day. Read-only; costs 1 credit (0 credits if not found, unavailable, or rate-limited).",
    "inputSchema": {
      "type": "object",
      "properties": {
        "youtubeId": {
          "type": "string",
          "pattern": "^[A-Za-z0-9_-]{6,32}$",
          "description": "Public YouTube watch ID (for example, from a search_youtube citation)."
        },
        "timestampSeconds": {
          "type": "integer",
          "minimum": 0,
          "maximum": 43200,
          "description": "Center timestamp in seconds to read around (0-43200)."
        },
        "windowSeconds": {
          "default": 90,
          "description": "Total transcript span in seconds centered on timestampSeconds (30-180, default 90).",
          "type": "integer",
          "minimum": 30,
          "maximum": 180
        }
      },
      "required": [
        "youtubeId",
        "timestampSeconds"
      ]
    },
    "outputSchema": {
      "type": "object",
      "required": [
        "data",
        "meta"
      ],
      "properties": {
        "data": {
          "type": "object",
          "properties": {
            "youtubeId": {
              "type": "string",
              "description": "Public YouTube watch ID."
            },
            "videoTitle": {
              "type": "string",
              "description": "Published video title."
            },
            "channelTitle": {
              "type": "string",
              "description": "YouTube channel display name."
            },
            "publishedAt": {
              "type": "string",
              "description": "ISO-8601 publish timestamp of the video."
            },
            "latestViews": {
              "type": "integer",
              "minimum": -9007199254740991,
              "maximum": 9007199254740991,
              "description": "Latest known YouTube view count."
            },
            "startSeconds": {
              "type": "integer",
              "minimum": -9007199254740991,
              "maximum": 9007199254740991,
              "description": "Actual start timestamp in seconds of the returned excerpt."
            },
            "endSeconds": {
              "type": "integer",
              "minimum": -9007199254740991,
              "maximum": 9007199254740991,
              "description": "Actual end timestamp in seconds of the returned excerpt."
            },
            "url": {
              "type": "string",
              "description": "Clickable YouTube watch URL anchored at startSeconds."
            },
            "text": {
              "type": "string",
              "description": "Normalized spoken transcript text for the requested window (capped at 2,800 characters)."
            },
            "truncated": {
              "type": "boolean",
              "description": "True if the transcript text in the window exceeded the 2,800-character limit."
            }
          },
          "required": [
            "youtubeId",
            "videoTitle",
            "channelTitle",
            "publishedAt",
            "latestViews",
            "startSeconds",
            "endSeconds",
            "url",
            "text",
            "truncated"
          ],
          "additionalProperties": false
        },
        "meta": {
          "type": "object",
          "description": "Request tracking and credit billing metadata.",
          "required": [
            "requestId",
            "creditsCharged",
            "creditsRemaining"
          ],
          "properties": {
            "requestId": {
              "type": "string",
              "description": "Unique server request ID for tracing."
            },
            "creditsCharged": {
              "type": "integer",
              "description": "Credits deducted by this call (0 on free or waived calls)."
            },
            "creditsRemaining": {
              "type": [
                "integer",
                "null"
              ],
              "description": "Organization credits remaining after this call."
            },
            "replayed": {
              "type": "boolean",
              "description": "True when served from an idempotent replay cache."
            }
          }
        }
      }
    },
    "annotations": {
      "title": "Get YouTube Excerpt",
      "readOnlyHint": true,
      "destructiveHint": false,
      "idempotentHint": true,
      "openWorldHint": true
    }
  },
  {
    "name": "research_mentions",
    "category": "research",
    "restMethod": "POST",
    "restPath": "/research/mentions",
    "scope": "research:read",
    "mode": "sync",
    "description": "Measure spoken share of voice for a brand, tool, or framework across developer YouTube transcripts and compare it against up to 4 competitors. Returns exact matching segment counts, share-of-voice percentages, distinct video/channel reach in the relevance sample, and top clickable timestamped mentions with performance tiers. Read-only; costs 1 credit (0 credits if unavailable or rate-limited).",
    "inputSchema": {
      "type": "object",
      "properties": {
        "term": {
          "type": "string",
          "minLength": 2,
          "maxLength": 100,
          "description": "Primary brand, product, framework, or technical term to track across spoken YouTube transcripts (2-100 chars)."
        },
        "compareTerms": {
          "description": "Optional list of up to 4 competitor or alternative terms to measure spoken share of voice side-by-side.",
          "maxItems": 4,
          "type": "array",
          "items": {
            "type": "string",
            "minLength": 2,
            "maxLength": 100
          }
        },
        "maxAgeDays": {
          "default": 90,
          "description": "Lookback window in days (1-365, default 90).",
          "type": "integer",
          "minimum": 1,
          "maximum": 365
        },
        "minViews": {
          "default": 500,
          "description": "Minimum video view count filter (>= 0, default 500).",
          "type": "integer",
          "minimum": 0,
          "maximum": 9007199254740991
        },
        "limit": {
          "default": 8,
          "description": "Maximum top timestamped mentions returned for the primary term (1-15, default 8).",
          "type": "integer",
          "minimum": 1,
          "maximum": 15
        }
      },
      "required": [
        "term"
      ]
    },
    "outputSchema": {
      "type": "object",
      "required": [
        "data",
        "meta"
      ],
      "properties": {
        "data": {
          "type": "object",
          "properties": {
            "term": {
              "type": "string",
              "description": "Primary tracked term."
            },
            "windowDays": {
              "type": "integer",
              "minimum": -9007199254740991,
              "maximum": 9007199254740991,
              "description": "Applied lookback window in days."
            },
            "minViews": {
              "type": "integer",
              "minimum": -9007199254740991,
              "maximum": 9007199254740991,
              "description": "Applied minimum view count filter."
            },
            "totalMatchingSegments": {
              "type": "integer",
              "minimum": -9007199254740991,
              "maximum": 9007199254740991,
              "description": "Sum of matching spoken segments across all compared terms."
            },
            "shareOfVoice": {
              "type": "array",
              "items": {
                "type": "object",
                "properties": {
                  "term": {
                    "type": "string",
                    "description": "Tracked brand, product, or technical term."
                  },
                  "matchingSegments": {
                    "type": "integer",
                    "minimum": -9007199254740991,
                    "maximum": 9007199254740991,
                    "description": "Exact count of matching spoken transcript segments in the window."
                  },
                  "sharePercent": {
                    "type": "number",
                    "description": "Percentage share of matching segments across the compared terms (0-100)."
                  },
                  "sampledDistinctVideos": {
                    "type": "integer",
                    "minimum": -9007199254740991,
                    "maximum": 9007199254740991,
                    "description": "Distinct videos observed in the top relevance sample for this term."
                  },
                  "sampledDistinctChannels": {
                    "type": "integer",
                    "minimum": -9007199254740991,
                    "maximum": 9007199254740991,
                    "description": "Distinct channels observed in the top relevance sample for this term."
                  },
                  "sampledTotalViews": {
                    "type": "integer",
                    "minimum": -9007199254740991,
                    "maximum": 9007199254740991,
                    "description": "Sum of latest views across distinct sampled videos mentioning this term."
                  }
                },
                "required": [
                  "term",
                  "matchingSegments",
                  "sharePercent",
                  "sampledDistinctVideos",
                  "sampledDistinctChannels",
                  "sampledTotalViews"
                ],
                "additionalProperties": false
              },
              "description": "Spoken share-of-voice comparison sorted by matchingSegments descending."
            },
            "topMentions": {
              "type": "array",
              "items": {
                "type": "object",
                "properties": {
                  "index": {
                    "type": "integer",
                    "minimum": -9007199254740991,
                    "maximum": 9007199254740991,
                    "description": "1-based citation index matching inline [N] references in answer."
                  },
                  "youtubeId": {
                    "type": "string",
                    "description": "Public 11-character YouTube watch ID."
                  },
                  "videoTitle": {
                    "type": "string",
                    "description": "Published video title."
                  },
                  "channelTitle": {
                    "type": "string",
                    "description": "YouTube channel display name."
                  },
                  "publishedAt": {
                    "type": "string",
                    "description": "ISO-8601 publish timestamp of the video."
                  },
                  "latestViews": {
                    "type": "integer",
                    "minimum": -9007199254740991,
                    "maximum": 9007199254740991,
                    "description": "Latest known YouTube view count."
                  },
                  "durationSeconds": {
                    "type": "integer",
                    "minimum": -9007199254740991,
                    "maximum": 9007199254740991,
                    "description": "Total video duration in seconds."
                  },
                  "timestampSeconds": {
                    "type": "integer",
                    "minimum": -9007199254740991,
                    "maximum": 9007199254740991,
                    "description": "Start timestamp in seconds for the cited quote."
                  },
                  "url": {
                    "type": "string",
                    "description": "Clickable YouTube watch URL anchored at timestampSeconds (https://youtu.be/<youtubeId>?t=<seconds>)."
                  },
                  "excerpt": {
                    "type": "string",
                    "description": "Verbatim spoken transcript quote supporting the citation."
                  },
                  "outlierRatio": {
                    "description": "Video views divided by the channel median views (for example, 4.2 means 4.2x typical channel views).",
                    "type": "number"
                  },
                  "performanceTier": {
                    "type": "string",
                    "enum": [
                      "breakout",
                      "strong",
                      "typical"
                    ],
                    "description": "Channel-relative performance tier: \"breakout\" (>=3x channel median), \"strong\" (>=1.5x), or \"typical\"."
                  }
                },
                "required": [
                  "index",
                  "youtubeId",
                  "videoTitle",
                  "channelTitle",
                  "publishedAt",
                  "latestViews",
                  "durationSeconds",
                  "timestampSeconds",
                  "url",
                  "excerpt"
                ],
                "additionalProperties": false
              },
              "description": "Top timestamped spoken mentions of the primary term across distinct videos."
            }
          },
          "required": [
            "term",
            "windowDays",
            "minViews",
            "totalMatchingSegments",
            "shareOfVoice",
            "topMentions"
          ],
          "additionalProperties": false
        },
        "meta": {
          "type": "object",
          "description": "Request tracking and credit billing metadata.",
          "required": [
            "requestId",
            "creditsCharged",
            "creditsRemaining"
          ],
          "properties": {
            "requestId": {
              "type": "string",
              "description": "Unique server request ID for tracing."
            },
            "creditsCharged": {
              "type": "integer",
              "description": "Credits deducted by this call (0 on free or waived calls)."
            },
            "creditsRemaining": {
              "type": [
                "integer",
                "null"
              ],
              "description": "Organization credits remaining after this call."
            },
            "replayed": {
              "type": "boolean",
              "description": "True when served from an idempotent replay cache."
            }
          }
        }
      }
    },
    "annotations": {
      "title": "Research Mentions",
      "readOnlyHint": true,
      "destructiveHint": false,
      "idempotentHint": true,
      "openWorldHint": true
    }
  },
  {
    "name": "list_channel_videos",
    "category": "analytics",
    "restMethod": "GET",
    "restPath": "/analytics/videos",
    "scope": "analytics:read",
    "mode": "sync",
    "description": "List published public videos on your connected YouTube channel, ordered newest first, with optional title search and publish-date filters. Use this to resolve requests like \"the video I published on Monday\" to a videoId or youtubeId before calling analyze_video. Note: YouTube Analytics data is delayed by up to 48 hours; each row flags whether analytics are ready. Costs 0 credits.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "query": {
          "description": "Optional case-insensitive substring matched against video titles.",
          "type": "string",
          "minLength": 1,
          "maxLength": 200
        },
        "publishedAfter": {
          "description": "Inclusive lower publish-date filter in YYYY-MM-DD or ISO-8601 format (UTC).",
          "type": "string",
          "minLength": 4,
          "maxLength": 64
        },
        "publishedBefore": {
          "description": "Inclusive upper publish-date filter in YYYY-MM-DD or ISO-8601 format (UTC).",
          "type": "string",
          "minLength": 4,
          "maxLength": 64
        },
        "includeShorts": {
          "default": false,
          "description": "When false (default), excludes videos 90 seconds or shorter; set true to include YouTube Shorts.",
          "type": "boolean"
        },
        "limit": {
          "default": 15,
          "description": "Maximum number of videos to return, ordered newest first (1-50, default 15).",
          "type": "integer",
          "minimum": 1,
          "maximum": 50
        }
      }
    },
    "outputSchema": {
      "type": "object",
      "required": [
        "data",
        "meta"
      ],
      "properties": {
        "data": {
          "type": "object",
          "properties": {
            "dataFreshness": {
              "type": "object",
              "properties": {
                "analyticsDelayHours": {
                  "type": "number",
                  "const": 48
                },
                "latestAnalyticsDate": {
                  "type": [
                    "string",
                    "null"
                  ]
                },
                "caveat": {
                  "type": "string"
                }
              },
              "required": [
                "analyticsDelayHours",
                "latestAnalyticsDate",
                "caveat"
              ],
              "additionalProperties": false
            },
            "totalReturned": {
              "type": "integer",
              "minimum": -9007199254740991,
              "maximum": 9007199254740991
            },
            "videos": {
              "type": "array",
              "items": {
                "type": "object",
                "properties": {
                  "videoId": {
                    "type": "string"
                  },
                  "youtubeId": {
                    "type": "string"
                  },
                  "title": {
                    "type": "string"
                  },
                  "url": {
                    "type": "string"
                  },
                  "publishedAt": {
                    "type": "string"
                  },
                  "durationSeconds": {
                    "anyOf": [
                      {
                        "type": "integer",
                        "minimum": -9007199254740991,
                        "maximum": 9007199254740991
                      },
                      {
                        "type": "null"
                      }
                    ]
                  },
                  "totalViews": {
                    "anyOf": [
                      {
                        "type": "integer",
                        "minimum": -9007199254740991,
                        "maximum": 9007199254740991
                      },
                      {
                        "type": "null"
                      }
                    ]
                  },
                  "hoursSincePublish": {
                    "type": [
                      "number",
                      "null"
                    ]
                  },
                  "isWithin48HourDelayWindow": {
                    "type": "boolean"
                  },
                  "analyticsReady": {
                    "type": "boolean"
                  }
                },
                "required": [
                  "videoId",
                  "youtubeId",
                  "title",
                  "url",
                  "publishedAt",
                  "durationSeconds",
                  "totalViews",
                  "hoursSincePublish",
                  "isWithin48HourDelayWindow",
                  "analyticsReady"
                ],
                "additionalProperties": false
              }
            }
          },
          "required": [
            "dataFreshness",
            "totalReturned",
            "videos"
          ],
          "additionalProperties": false
        },
        "meta": {
          "type": "object",
          "description": "Request tracking and credit billing metadata.",
          "required": [
            "requestId",
            "creditsCharged",
            "creditsRemaining"
          ],
          "properties": {
            "requestId": {
              "type": "string",
              "description": "Unique server request ID for tracing."
            },
            "creditsCharged": {
              "type": "integer",
              "description": "Credits deducted by this call (0 on free or waived calls)."
            },
            "creditsRemaining": {
              "type": [
                "integer",
                "null"
              ],
              "description": "Organization credits remaining after this call."
            },
            "replayed": {
              "type": "boolean",
              "description": "True when served from an idempotent replay cache."
            }
          }
        }
      }
    },
    "annotations": {
      "title": "List Channel Videos",
      "readOnlyHint": true,
      "destructiveHint": false,
      "idempotentHint": true,
      "openWorldHint": true
    }
  },
  {
    "name": "analyze_channel",
    "category": "analytics",
    "restMethod": "POST",
    "restPath": "/analytics/channel",
    "scope": "analytics:read",
    "mode": "sync",
    "description": "Run a comprehensive channel diagnostic for the connected YouTube channel: growth trajectory, upload cadence, hiatus detection, strongest and weakest content pillars, statistical performance drivers, retention summary, recent same-age videos, and prioritized next steps. Use analyze_channel for channel-wide audits, analyze_video for one specific upload, and analyze_channel_retention for detailed hook/drop-off transcript examples. Note: YouTube Analytics data is delayed by up to 48 hours. Read-only; costs 0 credits.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "recentVideosLimit": {
          "default": 10,
          "description": "Number of recent published videos to include in the same-age performance comparison table (1-20, default 10).",
          "type": "integer",
          "minimum": 1,
          "maximum": 20
        },
        "scope": {
          "default": "organic",
          "description": "Traffic slice for same-age recent video views: organic (default, excludes paid ads), all, or ads.",
          "type": "string",
          "enum": [
            "organic",
            "all",
            "ads"
          ]
        }
      }
    },
    "outputSchema": {
      "type": "object",
      "required": [
        "data",
        "meta"
      ],
      "properties": {
        "data": {
          "type": "object",
          "properties": {
            "dataFreshness": {
              "type": "object",
              "properties": {
                "analyticsDelayHours": {
                  "type": "number",
                  "const": 48
                },
                "latestAnalyticsDate": {
                  "type": [
                    "string",
                    "null"
                  ]
                },
                "caveat": {
                  "type": "string"
                }
              },
              "required": [
                "analyticsDelayHours",
                "latestAnalyticsDate",
                "caveat"
              ],
              "additionalProperties": false
            },
            "channel": {
              "type": "object",
              "properties": {
                "channelId": {
                  "type": "string"
                },
                "title": {
                  "type": "string"
                },
                "videoCount": {
                  "type": "integer",
                  "minimum": -9007199254740991,
                  "maximum": 9007199254740991
                },
                "dataTier": {
                  "type": "string"
                },
                "profile": {
                  "type": "string"
                },
                "profileReason": {
                  "type": "string"
                }
              },
              "required": [
                "channelId",
                "title",
                "videoCount",
                "dataTier",
                "profile",
                "profileReason"
              ],
              "additionalProperties": false
            },
            "growth": {
              "type": "object",
              "properties": {
                "classification": {
                  "type": "string"
                },
                "slope": {
                  "type": [
                    "number",
                    "null"
                  ]
                },
                "pValue": {
                  "type": [
                    "number",
                    "null"
                  ]
                },
                "era": {
                  "type": "string"
                },
                "hiatus": {
                  "type": "object",
                  "properties": {
                    "classification": {
                      "type": "string"
                    },
                    "maxGapDays": {
                      "type": "number"
                    },
                    "medianGapDays": {
                      "type": "number"
                    }
                  },
                  "required": [
                    "classification",
                    "maxGapDays",
                    "medianGapDays"
                  ],
                  "additionalProperties": false
                }
              },
              "required": [
                "classification",
                "slope",
                "pValue",
                "era",
                "hiatus"
              ],
              "additionalProperties": false
            },
            "publishingCadence": {
              "type": "object",
              "properties": {
                "last30Days": {
                  "type": "integer",
                  "minimum": -9007199254740991,
                  "maximum": 9007199254740991
                },
                "last90Days": {
                  "type": "integer",
                  "minimum": -9007199254740991,
                  "maximum": 9007199254740991
                },
                "last180Days": {
                  "type": "integer",
                  "minimum": -9007199254740991,
                  "maximum": 9007199254740991
                },
                "last365Days": {
                  "type": "integer",
                  "minimum": -9007199254740991,
                  "maximum": 9007199254740991
                },
                "trend": {
                  "type": "string"
                },
                "medianDurationSeconds": {
                  "type": "number"
                },
                "durationCategory": {
                  "type": "string"
                },
                "durationTrend": {
                  "type": "string"
                }
              },
              "required": [
                "last30Days",
                "last90Days",
                "last180Days",
                "last365Days",
                "trend",
                "medianDurationSeconds",
                "durationCategory",
                "durationTrend"
              ],
              "additionalProperties": false
            },
            "contentPillars": {
              "anyOf": [
                {
                  "type": "object",
                  "properties": {
                    "dominantPillar": {
                      "type": "string"
                    },
                    "bestPerformingPillar": {
                      "type": [
                        "string",
                        "null"
                      ]
                    },
                    "dominantNotBest": {
                      "type": "boolean"
                    },
                    "deadWeightPillars": {
                      "type": "array",
                      "items": {
                        "type": "string"
                      }
                    },
                    "pillars": {
                      "type": "array",
                      "items": {
                        "type": "object",
                        "properties": {
                          "label": {
                            "type": "string"
                          },
                          "videoCount": {
                            "type": "integer",
                            "minimum": -9007199254740991,
                            "maximum": 9007199254740991
                          },
                          "pctOfChannel": {
                            "type": "number"
                          },
                          "medianVpd": {
                            "type": "number"
                          },
                          "meanVpd": {
                            "type": "number"
                          }
                        },
                        "required": [
                          "label",
                          "videoCount",
                          "pctOfChannel",
                          "medianVpd",
                          "meanVpd"
                        ],
                        "additionalProperties": false
                      }
                    }
                  },
                  "required": [
                    "dominantPillar",
                    "bestPerformingPillar",
                    "dominantNotBest",
                    "deadWeightPillars",
                    "pillars"
                  ],
                  "additionalProperties": false
                },
                {
                  "type": "null"
                }
              ]
            },
            "signals": {
              "type": "object",
              "properties": {
                "strengths": {
                  "type": "array",
                  "items": {
                    "type": "object",
                    "properties": {
                      "name": {
                        "type": "string"
                      },
                      "classification": {
                        "type": "string"
                      },
                      "rho": {
                        "type": [
                          "number",
                          "null"
                        ]
                      },
                      "pValue": {
                        "type": [
                          "number",
                          "null"
                        ]
                      },
                      "quartileRatio": {
                        "type": [
                          "number",
                          "null"
                        ]
                      },
                      "dominancePercent": {
                        "type": [
                          "number",
                          "null"
                        ]
                      },
                      "robustness": {
                        "type": [
                          "string",
                          "null"
                        ]
                      },
                      "sampleSize": {
                        "type": "integer",
                        "minimum": -9007199254740991,
                        "maximum": 9007199254740991
                      }
                    },
                    "required": [
                      "name",
                      "classification",
                      "rho",
                      "pValue",
                      "quartileRatio",
                      "dominancePercent",
                      "robustness",
                      "sampleSize"
                    ],
                    "additionalProperties": false
                  }
                },
                "weaknesses": {
                  "type": "array",
                  "items": {
                    "type": "object",
                    "properties": {
                      "name": {
                        "type": "string"
                      },
                      "classification": {
                        "type": "string"
                      },
                      "rho": {
                        "type": [
                          "number",
                          "null"
                        ]
                      },
                      "pValue": {
                        "type": [
                          "number",
                          "null"
                        ]
                      },
                      "quartileRatio": {
                        "type": [
                          "number",
                          "null"
                        ]
                      },
                      "dominancePercent": {
                        "type": [
                          "number",
                          "null"
                        ]
                      },
                      "robustness": {
                        "type": [
                          "string",
                          "null"
                        ]
                      },
                      "sampleSize": {
                        "type": "integer",
                        "minimum": -9007199254740991,
                        "maximum": 9007199254740991
                      }
                    },
                    "required": [
                      "name",
                      "classification",
                      "rho",
                      "pValue",
                      "quartileRatio",
                      "dominancePercent",
                      "robustness",
                      "sampleSize"
                    ],
                    "additionalProperties": false
                  }
                },
                "all": {
                  "type": "array",
                  "items": {
                    "type": "object",
                    "properties": {
                      "name": {
                        "type": "string"
                      },
                      "classification": {
                        "type": "string"
                      },
                      "rho": {
                        "type": [
                          "number",
                          "null"
                        ]
                      },
                      "pValue": {
                        "type": [
                          "number",
                          "null"
                        ]
                      },
                      "quartileRatio": {
                        "type": [
                          "number",
                          "null"
                        ]
                      },
                      "dominancePercent": {
                        "type": [
                          "number",
                          "null"
                        ]
                      },
                      "robustness": {
                        "type": [
                          "string",
                          "null"
                        ]
                      },
                      "sampleSize": {
                        "type": "integer",
                        "minimum": -9007199254740991,
                        "maximum": 9007199254740991
                      }
                    },
                    "required": [
                      "name",
                      "classification",
                      "rho",
                      "pValue",
                      "quartileRatio",
                      "dominancePercent",
                      "robustness",
                      "sampleSize"
                    ],
                    "additionalProperties": false
                  }
                }
              },
              "required": [
                "strengths",
                "weaknesses",
                "all"
              ],
              "additionalProperties": false
            },
            "recommendations": {
              "type": "array",
              "items": {
                "type": "object",
                "properties": {
                  "priority": {
                    "type": "integer",
                    "minimum": -9007199254740991,
                    "maximum": 9007199254740991
                  },
                  "area": {
                    "type": "string"
                  },
                  "headline": {
                    "type": "string"
                  },
                  "detail": {
                    "type": "string"
                  },
                  "evidence": {
                    "type": "object",
                    "properties": {
                      "metric": {
                        "type": "string"
                      },
                      "value": {
                        "type": [
                          "number",
                          "string"
                        ]
                      },
                      "comparison": {
                        "type": "string"
                      }
                    },
                    "required": [
                      "metric",
                      "value"
                    ],
                    "additionalProperties": false
                  }
                },
                "required": [
                  "priority",
                  "area",
                  "headline",
                  "detail"
                ],
                "additionalProperties": false
              }
            },
            "retentionSummary": {
              "type": "object",
              "properties": {
                "state": {
                  "type": "string",
                  "enum": [
                    "ready",
                    "insufficient_data"
                  ]
                },
                "videosWithRetention": {
                  "type": "integer",
                  "minimum": -9007199254740991,
                  "maximum": 9007199254740991
                },
                "topHookSignals": {
                  "type": "array",
                  "items": {
                    "type": "object",
                    "properties": {
                      "label": {
                        "type": "string"
                      },
                      "direction": {
                        "type": "string"
                      },
                      "indicates": {
                        "type": "string"
                      }
                    },
                    "required": [
                      "label",
                      "direction",
                      "indicates"
                    ],
                    "additionalProperties": false
                  }
                }
              },
              "required": [
                "state",
                "videosWithRetention",
                "topHookSignals"
              ],
              "additionalProperties": false
            },
            "recentVideos": {
              "type": "array",
              "items": {
                "type": "object",
                "properties": {
                  "youtubeId": {
                    "type": "string"
                  },
                  "title": {
                    "type": "string"
                  },
                  "url": {
                    "type": "string"
                  },
                  "publishedAt": {
                    "type": "string"
                  },
                  "ageDays": {
                    "anyOf": [
                      {
                        "type": "integer",
                        "minimum": -9007199254740991,
                        "maximum": 9007199254740991
                      },
                      {
                        "type": "null"
                      }
                    ]
                  },
                  "views": {
                    "type": [
                      "number",
                      "null"
                    ]
                  },
                  "baselineMedianViews": {
                    "type": [
                      "number",
                      "null"
                    ]
                  },
                  "ratioToMedian": {
                    "type": [
                      "number",
                      "null"
                    ]
                  },
                  "clickThroughRatePercent": {
                    "type": [
                      "number",
                      "null"
                    ]
                  },
                  "stillWatchingAt30SecondsPercent": {
                    "type": [
                      "number",
                      "null"
                    ]
                  }
                },
                "required": [
                  "youtubeId",
                  "title",
                  "url",
                  "publishedAt",
                  "ageDays",
                  "views",
                  "baselineMedianViews",
                  "ratioToMedian",
                  "clickThroughRatePercent",
                  "stillWatchingAt30SecondsPercent"
                ],
                "additionalProperties": false
              }
            }
          },
          "required": [
            "dataFreshness",
            "channel",
            "growth",
            "publishingCadence",
            "contentPillars",
            "signals",
            "recommendations",
            "retentionSummary",
            "recentVideos"
          ],
          "additionalProperties": false
        },
        "meta": {
          "type": "object",
          "description": "Request tracking and credit billing metadata.",
          "required": [
            "requestId",
            "creditsCharged",
            "creditsRemaining"
          ],
          "properties": {
            "requestId": {
              "type": "string",
              "description": "Unique server request ID for tracing."
            },
            "creditsCharged": {
              "type": "integer",
              "description": "Credits deducted by this call (0 on free or waived calls)."
            },
            "creditsRemaining": {
              "type": [
                "integer",
                "null"
              ],
              "description": "Organization credits remaining after this call."
            },
            "replayed": {
              "type": "boolean",
              "description": "True when served from an idempotent replay cache."
            }
          }
        }
      }
    },
    "annotations": {
      "title": "Analyze Channel",
      "readOnlyHint": true,
      "destructiveHint": false,
      "idempotentHint": true,
      "openWorldHint": true
    }
  },
  {
    "name": "analyze_video",
    "category": "analytics",
    "restMethod": "POST",
    "restPath": "/analytics/video",
    "scope": "analytics:read",
    "mode": "sync",
    "description": "Diagnose one published video on the connected YouTube channel: same-age benchmarks (views, impressions, CTR, AVD, APV, 30s and quartile retention vs. previous 5/10 uploads and trailing 6/12 months), Day-30 view projection, traffic source split, and steepest retention drop-offs with spoken lines. Call list_channel_videos first to resolve a relative publish date, or pass videoId, youtubeId, query, or latest=true; use analyze_channel for channel-wide diagnostics. Note: YouTube Analytics data is delayed by up to 48 hours; fresh or no-data videos return public views and a delay warning with 0 credits charged. Read-only; costs 1 credit when benchmarks are available.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "videoId": {
          "description": "Internal Hitfactor videoId from list_channel_videos. Precedence order if multiple selectors are given: videoId > youtubeId > query > latest.",
          "type": "string",
          "minLength": 1,
          "maxLength": 128
        },
        "youtubeId": {
          "description": "11-character YouTube watch ID (e.g. dQw4w9WgXcQ) for a video on the connected channel.",
          "type": "string",
          "minLength": 6,
          "maxLength": 32
        },
        "query": {
          "description": "Case-insensitive title substring; matches the newest public video whose title contains query.",
          "type": "string",
          "minLength": 1,
          "maxLength": 200
        },
        "latest": {
          "description": "When true (or when no selector is passed), analyzes the newest published long-form video on the channel.",
          "type": "boolean"
        },
        "scope": {
          "default": "organic",
          "description": "Traffic slice for same-age benchmarks and traffic source breakdown: organic (default, excludes paid ads), all, or ads.",
          "type": "string",
          "enum": [
            "organic",
            "all",
            "ads"
          ]
        }
      }
    },
    "outputSchema": {
      "type": "object",
      "required": [
        "data",
        "meta"
      ],
      "properties": {
        "data": {
          "type": "object",
          "properties": {
            "dataFreshness": {
              "type": "object",
              "properties": {
                "analyticsDelayHours": {
                  "type": "number",
                  "const": 48
                },
                "latestAnalyticsDate": {
                  "type": [
                    "string",
                    "null"
                  ]
                },
                "caveat": {
                  "type": "string"
                },
                "hoursSincePublish": {
                  "type": [
                    "number",
                    "null"
                  ]
                },
                "isWithin48HourDelayWindow": {
                  "type": "boolean"
                }
              },
              "required": [
                "analyticsDelayHours",
                "latestAnalyticsDate",
                "caveat",
                "hoursSincePublish",
                "isWithin48HourDelayWindow"
              ],
              "additionalProperties": false
            },
            "video": {
              "type": "object",
              "properties": {
                "videoId": {
                  "type": "string"
                },
                "youtubeId": {
                  "type": "string"
                },
                "title": {
                  "type": "string"
                },
                "url": {
                  "type": "string"
                },
                "publishedAt": {
                  "type": "string"
                },
                "durationSeconds": {
                  "anyOf": [
                    {
                      "type": "integer",
                      "minimum": -9007199254740991,
                      "maximum": 9007199254740991
                    },
                    {
                      "type": "null"
                    }
                  ]
                },
                "totalViews": {
                  "anyOf": [
                    {
                      "type": "integer",
                      "minimum": -9007199254740991,
                      "maximum": 9007199254740991
                    },
                    {
                      "type": "null"
                    }
                  ]
                }
              },
              "required": [
                "videoId",
                "youtubeId",
                "title",
                "url",
                "publishedAt",
                "durationSeconds",
                "totalViews"
              ],
              "additionalProperties": false
            },
            "benchmarks": {
              "type": "object",
              "properties": {
                "window": {
                  "type": "string"
                },
                "scope": {
                  "type": "string",
                  "enum": [
                    "organic",
                    "all",
                    "ads"
                  ]
                },
                "state": {
                  "type": "string"
                },
                "reason": {
                  "type": [
                    "string",
                    "null"
                  ]
                },
                "asOfDate": {
                  "type": [
                    "string",
                    "null"
                  ]
                },
                "retentionScope": {
                  "type": "string"
                },
                "comparedWith": {
                  "type": "object",
                  "properties": {
                    "previous5": {
                      "type": "integer",
                      "minimum": -9007199254740991,
                      "maximum": 9007199254740991
                    },
                    "previous10": {
                      "type": "integer",
                      "minimum": -9007199254740991,
                      "maximum": 9007199254740991
                    },
                    "trailing6m": {
                      "type": "integer",
                      "minimum": -9007199254740991,
                      "maximum": 9007199254740991
                    },
                    "trailing12m": {
                      "type": "integer",
                      "minimum": -9007199254740991,
                      "maximum": 9007199254740991
                    }
                  },
                  "required": [
                    "previous5",
                    "previous10",
                    "trailing6m",
                    "trailing12m"
                  ],
                  "additionalProperties": false
                },
                "metrics": {
                  "type": "object",
                  "properties": {
                    "views": {
                      "type": "object",
                      "properties": {
                        "thisVideo": {
                          "type": [
                            "number",
                            "null"
                          ]
                        },
                        "previous5Median": {
                          "type": [
                            "number",
                            "null"
                          ]
                        },
                        "previous10Median": {
                          "type": [
                            "number",
                            "null"
                          ]
                        },
                        "trailing6mMedian": {
                          "type": [
                            "number",
                            "null"
                          ]
                        },
                        "trailing12mMedian": {
                          "type": [
                            "number",
                            "null"
                          ]
                        }
                      },
                      "required": [
                        "thisVideo",
                        "previous5Median",
                        "previous10Median",
                        "trailing6mMedian",
                        "trailing12mMedian"
                      ],
                      "additionalProperties": false
                    },
                    "impressions": {
                      "type": "object",
                      "properties": {
                        "thisVideo": {
                          "type": [
                            "number",
                            "null"
                          ]
                        },
                        "previous5Median": {
                          "type": [
                            "number",
                            "null"
                          ]
                        },
                        "previous10Median": {
                          "type": [
                            "number",
                            "null"
                          ]
                        },
                        "trailing6mMedian": {
                          "type": [
                            "number",
                            "null"
                          ]
                        },
                        "trailing12mMedian": {
                          "type": [
                            "number",
                            "null"
                          ]
                        }
                      },
                      "required": [
                        "thisVideo",
                        "previous5Median",
                        "previous10Median",
                        "trailing6mMedian",
                        "trailing12mMedian"
                      ],
                      "additionalProperties": false
                    },
                    "clickThroughRatePercent": {
                      "type": "object",
                      "properties": {
                        "thisVideo": {
                          "type": [
                            "number",
                            "null"
                          ]
                        },
                        "previous5Median": {
                          "type": [
                            "number",
                            "null"
                          ]
                        },
                        "previous10Median": {
                          "type": [
                            "number",
                            "null"
                          ]
                        },
                        "trailing6mMedian": {
                          "type": [
                            "number",
                            "null"
                          ]
                        },
                        "trailing12mMedian": {
                          "type": [
                            "number",
                            "null"
                          ]
                        }
                      },
                      "required": [
                        "thisVideo",
                        "previous5Median",
                        "previous10Median",
                        "trailing6mMedian",
                        "trailing12mMedian"
                      ],
                      "additionalProperties": false
                    },
                    "averageViewDuration": {
                      "type": "object",
                      "properties": {
                        "thisVideo": {
                          "type": [
                            "string",
                            "null"
                          ]
                        },
                        "previous5Median": {
                          "type": [
                            "string",
                            "null"
                          ]
                        },
                        "previous10Median": {
                          "type": [
                            "string",
                            "null"
                          ]
                        },
                        "trailing6mMedian": {
                          "type": [
                            "string",
                            "null"
                          ]
                        },
                        "trailing12mMedian": {
                          "type": [
                            "string",
                            "null"
                          ]
                        }
                      },
                      "required": [
                        "thisVideo",
                        "previous5Median",
                        "previous10Median",
                        "trailing6mMedian",
                        "trailing12mMedian"
                      ],
                      "additionalProperties": false
                    },
                    "averagePercentViewed": {
                      "type": "object",
                      "properties": {
                        "thisVideo": {
                          "type": [
                            "number",
                            "null"
                          ]
                        },
                        "previous5Median": {
                          "type": [
                            "number",
                            "null"
                          ]
                        },
                        "previous10Median": {
                          "type": [
                            "number",
                            "null"
                          ]
                        },
                        "trailing6mMedian": {
                          "type": [
                            "number",
                            "null"
                          ]
                        },
                        "trailing12mMedian": {
                          "type": [
                            "number",
                            "null"
                          ]
                        }
                      },
                      "required": [
                        "thisVideo",
                        "previous5Median",
                        "previous10Median",
                        "trailing6mMedian",
                        "trailing12mMedian"
                      ],
                      "additionalProperties": false
                    },
                    "stillWatchingAt30SecondsPercent": {
                      "type": "object",
                      "properties": {
                        "thisVideo": {
                          "type": [
                            "number",
                            "null"
                          ]
                        },
                        "previous5Median": {
                          "type": [
                            "number",
                            "null"
                          ]
                        },
                        "previous10Median": {
                          "type": [
                            "number",
                            "null"
                          ]
                        },
                        "trailing6mMedian": {
                          "type": [
                            "number",
                            "null"
                          ]
                        },
                        "trailing12mMedian": {
                          "type": [
                            "number",
                            "null"
                          ]
                        }
                      },
                      "required": [
                        "thisVideo",
                        "previous5Median",
                        "previous10Median",
                        "trailing6mMedian",
                        "trailing12mMedian"
                      ],
                      "additionalProperties": false
                    },
                    "stillWatchingAt25PercentPercent": {
                      "type": "object",
                      "properties": {
                        "thisVideo": {
                          "type": [
                            "number",
                            "null"
                          ]
                        },
                        "previous5Median": {
                          "type": [
                            "number",
                            "null"
                          ]
                        },
                        "previous10Median": {
                          "type": [
                            "number",
                            "null"
                          ]
                        },
                        "trailing6mMedian": {
                          "type": [
                            "number",
                            "null"
                          ]
                        },
                        "trailing12mMedian": {
                          "type": [
                            "number",
                            "null"
                          ]
                        }
                      },
                      "required": [
                        "thisVideo",
                        "previous5Median",
                        "previous10Median",
                        "trailing6mMedian",
                        "trailing12mMedian"
                      ],
                      "additionalProperties": false
                    },
                    "stillWatchingAt50PercentPercent": {
                      "type": "object",
                      "properties": {
                        "thisVideo": {
                          "type": [
                            "number",
                            "null"
                          ]
                        },
                        "previous5Median": {
                          "type": [
                            "number",
                            "null"
                          ]
                        },
                        "previous10Median": {
                          "type": [
                            "number",
                            "null"
                          ]
                        },
                        "trailing6mMedian": {
                          "type": [
                            "number",
                            "null"
                          ]
                        },
                        "trailing12mMedian": {
                          "type": [
                            "number",
                            "null"
                          ]
                        }
                      },
                      "required": [
                        "thisVideo",
                        "previous5Median",
                        "previous10Median",
                        "trailing6mMedian",
                        "trailing12mMedian"
                      ],
                      "additionalProperties": false
                    },
                    "stillWatchingAt75PercentPercent": {
                      "type": "object",
                      "properties": {
                        "thisVideo": {
                          "type": [
                            "number",
                            "null"
                          ]
                        },
                        "previous5Median": {
                          "type": [
                            "number",
                            "null"
                          ]
                        },
                        "previous10Median": {
                          "type": [
                            "number",
                            "null"
                          ]
                        },
                        "trailing6mMedian": {
                          "type": [
                            "number",
                            "null"
                          ]
                        },
                        "trailing12mMedian": {
                          "type": [
                            "number",
                            "null"
                          ]
                        }
                      },
                      "required": [
                        "thisVideo",
                        "previous5Median",
                        "previous10Median",
                        "trailing6mMedian",
                        "trailing12mMedian"
                      ],
                      "additionalProperties": false
                    }
                  },
                  "required": [
                    "views",
                    "impressions",
                    "clickThroughRatePercent",
                    "averageViewDuration",
                    "averagePercentViewed",
                    "stillWatchingAt30SecondsPercent",
                    "stillWatchingAt25PercentPercent",
                    "stillWatchingAt50PercentPercent",
                    "stillWatchingAt75PercentPercent"
                  ],
                  "additionalProperties": false
                }
              },
              "required": [
                "window",
                "scope",
                "state",
                "reason",
                "asOfDate",
                "retentionScope",
                "comparedWith",
                "metrics"
              ],
              "additionalProperties": false
            },
            "projection": {
              "anyOf": [
                {
                  "type": "object",
                  "properties": {
                    "state": {
                      "type": "string",
                      "enum": [
                        "callable",
                        "not_callable"
                      ]
                    },
                    "reason": {
                      "type": [
                        "string",
                        "null"
                      ]
                    },
                    "lastObservedDay": {
                      "anyOf": [
                        {
                          "type": "integer",
                          "minimum": -9007199254740991,
                          "maximum": 9007199254740991
                        },
                        {
                          "type": "null"
                        }
                      ]
                    },
                    "day30ProjectedViews": {
                      "type": [
                        "number",
                        "null"
                      ]
                    },
                    "day30Low80": {
                      "type": [
                        "number",
                        "null"
                      ]
                    },
                    "day30High80": {
                      "type": [
                        "number",
                        "null"
                      ]
                    },
                    "realizedDay30Views": {
                      "type": [
                        "number",
                        "null"
                      ]
                    },
                    "breakoutStatus": {
                      "type": "string"
                    }
                  },
                  "required": [
                    "state",
                    "reason",
                    "lastObservedDay",
                    "day30ProjectedViews",
                    "day30Low80",
                    "day30High80",
                    "realizedDay30Views",
                    "breakoutStatus"
                  ],
                  "additionalProperties": false
                },
                {
                  "type": "null"
                }
              ]
            },
            "trafficSources": {
              "type": "array",
              "items": {
                "type": "object",
                "properties": {
                  "source": {
                    "type": "string"
                  },
                  "label": {
                    "type": "string"
                  },
                  "views": {
                    "type": [
                      "number",
                      "null"
                    ]
                  },
                  "sharePercent": {
                    "type": [
                      "number",
                      "null"
                    ]
                  },
                  "avdSeconds": {
                    "type": [
                      "number",
                      "null"
                    ]
                  },
                  "avpPercent": {
                    "type": [
                      "number",
                      "null"
                    ]
                  },
                  "impressions": {
                    "type": [
                      "number",
                      "null"
                    ]
                  },
                  "ctrPercent": {
                    "type": [
                      "number",
                      "null"
                    ]
                  }
                },
                "required": [
                  "source",
                  "label",
                  "views",
                  "sharePercent",
                  "avdSeconds",
                  "avpPercent",
                  "impressions",
                  "ctrPercent"
                ],
                "additionalProperties": false
              }
            },
            "retentionDrops": {
              "type": "array",
              "items": {
                "type": "object",
                "properties": {
                  "timestamp": {
                    "type": "string"
                  },
                  "percentThrough": {
                    "type": "string"
                  },
                  "relativeRetentionChange": {
                    "type": "number"
                  },
                  "stillWatchingPercent": {
                    "type": [
                      "number",
                      "null"
                    ]
                  },
                  "spokenLine": {
                    "type": [
                      "string",
                      "null"
                    ]
                  }
                },
                "required": [
                  "timestamp",
                  "percentThrough",
                  "relativeRetentionChange",
                  "stillWatchingPercent",
                  "spokenLine"
                ],
                "additionalProperties": false
              }
            }
          },
          "required": [
            "dataFreshness",
            "video",
            "benchmarks",
            "projection",
            "trafficSources",
            "retentionDrops"
          ],
          "additionalProperties": false
        },
        "meta": {
          "type": "object",
          "description": "Request tracking and credit billing metadata.",
          "required": [
            "requestId",
            "creditsCharged",
            "creditsRemaining"
          ],
          "properties": {
            "requestId": {
              "type": "string",
              "description": "Unique server request ID for tracing."
            },
            "creditsCharged": {
              "type": "integer",
              "description": "Credits deducted by this call (0 on free or waived calls)."
            },
            "creditsRemaining": {
              "type": [
                "integer",
                "null"
              ],
              "description": "Organization credits remaining after this call."
            },
            "replayed": {
              "type": "boolean",
              "description": "True when served from an idempotent replay cache."
            }
          }
        }
      }
    },
    "annotations": {
      "title": "Analyze Video",
      "readOnlyHint": true,
      "destructiveHint": false,
      "idempotentHint": true,
      "openWorldHint": true
    }
  },
  {
    "name": "generate_titles",
    "category": "packaging",
    "restMethod": "POST",
    "restPath": "/titles/generate",
    "scope": "packaging:write",
    "mode": "sync",
    "description": "Generate grounded YouTube title candidates for a video concept conditioned on the connected channel personas, Titlegen v4.1-DPO, and structural levers. Use generate_titles once you have a concept, ideate_concepts to invent new concepts first, and generate_thumbnail or generate_hooks for the rest of the package. Returns titles (each with title, angle, and structural levers) plus groundingRejected count. Sync; costs 4 credits.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "concept": {
          "type": "string",
          "minLength": 1,
          "maxLength": 2000,
          "description": "Core video idea or controlling premise the generated titles must accurately reflect."
        },
        "workingTitle": {
          "description": "Optional draft title to refine or beat; omit to generate fresh angles from scratch.",
          "type": "string",
          "maxLength": 300
        },
        "targetAudience": {
          "description": "Optional audience override (e.g. \"senior Postgres engineers\"); defaults to connected channel personas.",
          "type": "string",
          "maxLength": 500
        },
        "count": {
          "default": 8,
          "description": "Number of title candidates to generate (1-15, default 8).",
          "type": "integer",
          "minimum": 1,
          "maximum": 15
        },
        "notes": {
          "description": "Optional extra constraints, proof points, product facts, or framing instructions.",
          "type": "string",
          "maxLength": 2000
        }
      },
      "required": [
        "concept"
      ]
    },
    "outputSchema": {
      "type": "object",
      "required": [
        "data",
        "meta"
      ],
      "properties": {
        "data": {
          "type": "object",
          "properties": {
            "titles": {
              "type": "array",
              "items": {
                "type": "object",
                "properties": {
                  "title": {
                    "type": "string"
                  },
                  "angle": {
                    "type": "string"
                  },
                  "levers": {
                    "type": "array",
                    "items": {
                      "type": "object",
                      "properties": {
                        "feature": {
                          "type": "string"
                        },
                        "bloc": {
                          "type": [
                            "string",
                            "null"
                          ]
                        },
                        "direction": {
                          "type": "string",
                          "enum": [
                            "add",
                            "remove"
                          ]
                        },
                        "effectPctPerStep": {
                          "type": "number"
                        }
                      },
                      "required": [
                        "feature",
                        "bloc",
                        "direction",
                        "effectPctPerStep"
                      ],
                      "additionalProperties": false
                    }
                  }
                },
                "required": [
                  "title",
                  "angle",
                  "levers"
                ],
                "additionalProperties": false
              }
            },
            "groundingRejected": {
              "type": "integer",
              "minimum": -9007199254740991,
              "maximum": 9007199254740991
            }
          },
          "required": [
            "titles",
            "groundingRejected"
          ],
          "additionalProperties": false
        },
        "meta": {
          "type": "object",
          "description": "Request tracking and credit billing metadata.",
          "required": [
            "requestId",
            "creditsCharged",
            "creditsRemaining"
          ],
          "properties": {
            "requestId": {
              "type": "string",
              "description": "Unique server request ID for tracing."
            },
            "creditsCharged": {
              "type": "integer",
              "description": "Credits deducted by this call (0 on free or waived calls)."
            },
            "creditsRemaining": {
              "type": [
                "integer",
                "null"
              ],
              "description": "Organization credits remaining after this call."
            },
            "replayed": {
              "type": "boolean",
              "description": "True when served from an idempotent replay cache."
            }
          }
        }
      }
    },
    "annotations": {
      "title": "Generate Titles",
      "readOnlyHint": false,
      "destructiveHint": false,
      "idempotentHint": false,
      "openWorldHint": true
    }
  },
  {
    "name": "generate_hooks",
    "category": "packaging",
    "restMethod": "POST",
    "restPath": "/hooks/generate",
    "scope": "hooks:write",
    "mode": "sync",
    "description": "Generate 30-second-capped spoken YouTube opening hooks across requested formats using channel WPM and voice defaults. Use generate_hooks to draft new openings, critique_retention to audit an existing draft, and generate_script for a full video script. Returns hooks (format, text, wordCount, estimatedSeconds, passedChecks, failures) and optional exemplars. Sync; costs 3 credits.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "title": {
          "type": "string",
          "minLength": 1,
          "maxLength": 300,
          "description": "Working or final YouTube video title that the spoken hook must immediately pay off."
        },
        "mainIdea": {
          "type": "string",
          "minLength": 1,
          "maxLength": 1500,
          "description": "Core thesis or angle of the video in 1-3 sentences."
        },
        "problem": {
          "description": "Optional concrete developer pain point or tension the video resolves.",
          "type": "string",
          "maxLength": 1500
        },
        "payoff": {
          "description": "Optional outcome, benchmark, or result viewers get by watching.",
          "type": "string",
          "maxLength": 1500
        },
        "proof": {
          "description": "Optional newline-separated factual proof points, numbers, or demos allowed in the hook.",
          "type": "string",
          "maxLength": 2000
        },
        "sections": {
          "description": "Optional ordered list of planned video section headings (up to 20) to preview without spoiling.",
          "maxItems": 20,
          "type": "array",
          "items": {
            "type": "string",
            "minLength": 1,
            "maxLength": 400
          }
        },
        "presenter": {
          "description": "Optional presenter name or persona label to align speaking tone.",
          "type": "string",
          "maxLength": 200
        },
        "formats": {
          "description": "Optional subset of 1-3 hook formats to generate; defaults to all supported formats.",
          "minItems": 1,
          "maxItems": 3,
          "type": "array",
          "items": {
            "type": "string",
            "enum": [
              "reframe-intro",
              "four-p",
              "if-then"
            ]
          }
        },
        "targetWpm": {
          "description": "Optional speaking pace in words per minute (60-300) used to enforce the 30-second cap; defaults to channel measured WPM.",
          "type": "integer",
          "minimum": 60,
          "maximum": 300
        },
        "direction": {
          "description": "Optional custom stylistic direction overriding the default format prompt.",
          "type": "string",
          "maxLength": 200
        },
        "includeExemplars": {
          "default": false,
          "description": "When true, also returns up to 5 similar high-retention opening exemplars from the channel/corpus (default false).",
          "type": "boolean"
        }
      },
      "required": [
        "title",
        "mainIdea"
      ]
    },
    "outputSchema": {
      "type": "object",
      "required": [
        "data",
        "meta"
      ],
      "properties": {
        "data": {
          "type": "object",
          "properties": {
            "hooks": {
              "type": "array",
              "items": {
                "type": "object",
                "properties": {
                  "format": {
                    "type": "string",
                    "enum": [
                      "reframe-intro",
                      "four-p",
                      "if-then"
                    ]
                  },
                  "text": {
                    "type": "string"
                  },
                  "wordCount": {
                    "type": "integer",
                    "minimum": -9007199254740991,
                    "maximum": 9007199254740991
                  },
                  "estimatedSeconds": {
                    "type": "integer",
                    "minimum": -9007199254740991,
                    "maximum": 9007199254740991
                  },
                  "passedChecks": {
                    "type": "boolean"
                  },
                  "failures": {
                    "type": "array",
                    "items": {
                      "type": "string",
                      "enum": [
                        "opening",
                        "length",
                        "number",
                        "name"
                      ]
                    }
                  }
                },
                "required": [
                  "format",
                  "text",
                  "wordCount",
                  "estimatedSeconds",
                  "passedChecks",
                  "failures"
                ],
                "additionalProperties": false
              }
            },
            "exemplars": {
              "type": "array",
              "items": {
                "type": "object",
                "properties": {
                  "kind": {
                    "type": "string",
                    "enum": [
                      "published",
                      "reference"
                    ]
                  },
                  "channelHandle": {
                    "type": [
                      "string",
                      "null"
                    ]
                  },
                  "title": {
                    "type": [
                      "string",
                      "null"
                    ]
                  },
                  "text": {
                    "type": "string"
                  }
                },
                "required": [
                  "kind",
                  "channelHandle",
                  "title",
                  "text"
                ],
                "additionalProperties": false
              }
            }
          },
          "required": [
            "hooks",
            "exemplars"
          ],
          "additionalProperties": false
        },
        "meta": {
          "type": "object",
          "description": "Request tracking and credit billing metadata.",
          "required": [
            "requestId",
            "creditsCharged",
            "creditsRemaining"
          ],
          "properties": {
            "requestId": {
              "type": "string",
              "description": "Unique server request ID for tracing."
            },
            "creditsCharged": {
              "type": "integer",
              "description": "Credits deducted by this call (0 on free or waived calls)."
            },
            "creditsRemaining": {
              "type": [
                "integer",
                "null"
              ],
              "description": "Organization credits remaining after this call."
            },
            "replayed": {
              "type": "boolean",
              "description": "True when served from an idempotent replay cache."
            }
          }
        }
      }
    },
    "annotations": {
      "title": "Generate Hooks",
      "readOnlyHint": false,
      "destructiveHint": false,
      "idempotentHint": false,
      "openWorldHint": true
    }
  },
  {
    "name": "analyze_channel_retention",
    "category": "retention",
    "restMethod": "POST",
    "restPath": "/retention/channel",
    "scope": "retention:read",
    "mode": "sync",
    "description": "Analyze audience retention across the connected workspace channel: 30-second hook signals, top-holding opening transcripts, and steepest mid-video drop-offs with spoken lines. Use analyze_channel_retention to study past channel retention patterns, analyze_channel for an overall channel audit, and critique_retention to review a new draft hook or script. Needs retention curves on at least 5 videos (returns state insufficient_data for 0 credits if fewer). Read-only; costs 1 credit.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "maxVideos": {
          "description": "Maximum number of recent channel videos with retention curves to include in the cohort (1-25, defaults to server cohort limit).",
          "type": "integer",
          "minimum": 1,
          "maximum": 25
        }
      }
    },
    "outputSchema": {
      "type": "object",
      "required": [
        "data",
        "meta"
      ],
      "properties": {
        "data": {
          "oneOf": [
            {
              "type": "object",
              "properties": {
                "state": {
                  "type": "string",
                  "const": "insufficient_data"
                },
                "videosWithRetention": {
                  "type": "number"
                },
                "minimumRequired": {
                  "type": "number"
                }
              },
              "required": [
                "state",
                "videosWithRetention",
                "minimumRequired"
              ],
              "additionalProperties": false
            },
            {
              "type": "object",
              "properties": {
                "state": {
                  "type": "string",
                  "const": "ready"
                },
                "videosWithRetention": {
                  "type": "number"
                },
                "videosAnalyzed": {
                  "type": "number"
                },
                "signals": {
                  "type": "object",
                  "properties": {
                    "videosInCohort": {
                      "type": "number"
                    },
                    "underpowered": {
                      "type": "boolean"
                    },
                    "caveats": {
                      "type": "array",
                      "items": {
                        "type": "string"
                      }
                    },
                    "items": {
                      "type": "array",
                      "items": {
                        "type": "object",
                        "properties": {
                          "key": {
                            "type": "string"
                          },
                          "label": {
                            "type": "string"
                          },
                          "group": {
                            "type": "string"
                          },
                          "tier": {
                            "type": "string"
                          },
                          "bucket": {
                            "type": "string"
                          },
                          "direction": {
                            "type": "string"
                          },
                          "indicates": {
                            "type": "string"
                          }
                        },
                        "required": [
                          "key",
                          "label",
                          "group",
                          "tier",
                          "bucket",
                          "direction",
                          "indicates"
                        ],
                        "additionalProperties": false
                      }
                    }
                  },
                  "required": [
                    "videosInCohort",
                    "underpowered",
                    "caveats",
                    "items"
                  ],
                  "additionalProperties": false
                },
                "topOpenings": {
                  "type": "array",
                  "items": {
                    "type": "object",
                    "properties": {
                      "videoId": {
                        "type": "string"
                      },
                      "youtubeId": {
                        "type": "string"
                      },
                      "videoTitle": {
                        "type": "string"
                      },
                      "relativeRetention30s": {
                        "type": "number"
                      },
                      "openingText": {
                        "type": "string"
                      }
                    },
                    "required": [
                      "videoId",
                      "youtubeId",
                      "videoTitle",
                      "relativeRetention30s",
                      "openingText"
                    ],
                    "additionalProperties": false
                  }
                },
                "steepDrops": {
                  "type": "array",
                  "items": {
                    "type": "object",
                    "properties": {
                      "videoId": {
                        "type": "string"
                      },
                      "youtubeId": {
                        "type": "string"
                      },
                      "videoTitle": {
                        "type": "string"
                      },
                      "second": {
                        "type": "number"
                      },
                      "timestamp": {
                        "type": "string"
                      },
                      "deepLink": {
                        "type": "string"
                      },
                      "relativeRetention": {
                        "type": "number"
                      },
                      "dropMagnitude": {
                        "type": "number"
                      },
                      "spokenLine": {
                        "type": [
                          "string",
                          "null"
                        ]
                      }
                    },
                    "required": [
                      "videoId",
                      "youtubeId",
                      "videoTitle",
                      "second",
                      "timestamp",
                      "deepLink",
                      "relativeRetention",
                      "dropMagnitude",
                      "spokenLine"
                    ],
                    "additionalProperties": false
                  }
                },
                "dips": {
                  "type": "array",
                  "items": {
                    "type": "object",
                    "properties": {
                      "videoId": {
                        "type": "string"
                      },
                      "youtubeId": {
                        "type": "string"
                      },
                      "videoTitle": {
                        "type": "string"
                      },
                      "second": {
                        "type": "number"
                      },
                      "timestamp": {
                        "type": "string"
                      },
                      "deepLink": {
                        "type": "string"
                      },
                      "relativeRetention": {
                        "type": "number"
                      },
                      "dropMagnitude": {
                        "type": "number"
                      },
                      "spokenLine": {
                        "type": [
                          "string",
                          "null"
                        ]
                      }
                    },
                    "required": [
                      "videoId",
                      "youtubeId",
                      "videoTitle",
                      "second",
                      "timestamp",
                      "deepLink",
                      "relativeRetention",
                      "dropMagnitude",
                      "spokenLine"
                    ],
                    "additionalProperties": false
                  }
                }
              },
              "required": [
                "state",
                "videosWithRetention",
                "videosAnalyzed",
                "signals",
                "topOpenings",
                "steepDrops",
                "dips"
              ],
              "additionalProperties": false
            }
          ]
        },
        "meta": {
          "type": "object",
          "description": "Request tracking and credit billing metadata.",
          "required": [
            "requestId",
            "creditsCharged",
            "creditsRemaining"
          ],
          "properties": {
            "requestId": {
              "type": "string",
              "description": "Unique server request ID for tracing."
            },
            "creditsCharged": {
              "type": "integer",
              "description": "Credits deducted by this call (0 on free or waived calls)."
            },
            "creditsRemaining": {
              "type": [
                "integer",
                "null"
              ],
              "description": "Organization credits remaining after this call."
            },
            "replayed": {
              "type": "boolean",
              "description": "True when served from an idempotent replay cache."
            }
          }
        }
      }
    },
    "annotations": {
      "title": "Analyze Channel Retention",
      "readOnlyHint": true,
      "destructiveHint": false,
      "idempotentHint": true,
      "openWorldHint": true
    }
  },
  {
    "name": "critique_retention",
    "category": "retention",
    "restMethod": "POST",
    "restPath": "/retention/critique",
    "scope": "retention:read",
    "mode": "async",
    "description": "Critique a draft YouTube hook or full script against the connected workspace channel retention evidence. Use critique_retention to audit a draft before filming, analyze_channel_retention to inspect historical retention patterns, and generate_hooks to write new hooks from scratch. Async operation returning operationId (poll operation_get or pass webhookUrl) with overallRisk, issues, suggested rewrites, and rewrittenDraft. Costs 8 credits (released if fewer than 5 videos have retention curves).",
    "inputSchema": {
      "type": "object",
      "properties": {
        "draftType": {
          "type": "string",
          "enum": [
            "hook",
            "script"
          ],
          "description": "Whether the draft text is an opening hook (\"hook\") or a full video script (\"script\")."
        },
        "title": {
          "description": "Optional working video title so the critic can check title-to-hook alignment.",
          "type": "string",
          "maxLength": 300
        },
        "text": {
          "type": "string",
          "minLength": 1,
          "maxLength": 30000,
          "description": "Draft spoken hook or script text to evaluate against the channel retention signals."
        },
        "targetDurationSeconds": {
          "description": "Optional target runtime in seconds (5-7200) used to judge pacing and hook length.",
          "type": "integer",
          "minimum": 5,
          "maximum": 7200
        },
        "webhookUrl": {
          "description": "Optional public HTTPS URL to receive a POST callback when the async critique finishes; alternatively poll operation_get with the returned operationId.",
          "type": "string",
          "maxLength": 2000,
          "format": "uri"
        }
      },
      "required": [
        "draftType",
        "text"
      ]
    },
    "outputSchema": {
      "type": "object",
      "required": [
        "data",
        "meta"
      ],
      "properties": {
        "data": {
          "type": "object",
          "properties": {
            "operationId": {
              "type": "string"
            },
            "status": {
              "type": "string",
              "const": "queued"
            },
            "pollUrl": {
              "type": "string"
            }
          },
          "required": [
            "operationId",
            "status",
            "pollUrl"
          ],
          "additionalProperties": false
        },
        "meta": {
          "type": "object",
          "description": "Request tracking and credit billing metadata.",
          "required": [
            "requestId",
            "creditsCharged",
            "creditsRemaining"
          ],
          "properties": {
            "requestId": {
              "type": "string",
              "description": "Unique server request ID for tracing."
            },
            "creditsCharged": {
              "type": "integer",
              "description": "Credits deducted by this call (0 on free or waived calls)."
            },
            "creditsRemaining": {
              "type": [
                "integer",
                "null"
              ],
              "description": "Organization credits remaining after this call."
            },
            "replayed": {
              "type": "boolean",
              "description": "True when served from an idempotent replay cache."
            }
          }
        }
      }
    },
    "annotations": {
      "title": "Critique Retention",
      "readOnlyHint": true,
      "destructiveHint": false,
      "idempotentHint": true,
      "openWorldHint": true
    }
  },
  {
    "name": "generate_thumbnail",
    "category": "packaging",
    "restMethod": "POST",
    "restPath": "/thumbnails/generate",
    "scope": "packaging:write",
    "mode": "async",
    "description": "Generate a blueprint-backed YouTube thumbnail PNG using corpus winner layouts, channel brand context, and optional reference images or presenter headshot. Use generate_thumbnail for thumbnail artwork, generate_titles for title candidates, and generate_hooks for spoken openings. Async operation returning operationId (poll operation_get or pass webhookUrl) that yields a signed 24-hour PNG download url, headline, and verification status. Costs 15 credits.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "title": {
          "type": "string",
          "minLength": 1,
          "maxLength": 300,
          "description": "Working or final video title that pairs with the thumbnail."
        },
        "concept": {
          "type": "string",
          "minLength": 1,
          "maxLength": 2000,
          "description": "Visual concept and core hook of the video to translate into a thumbnail layout."
        },
        "style": {
          "description": "Optional visual style preference (e.g. \"minimal diagram\", \"dark terminal\", \"split comparison\").",
          "type": "string",
          "minLength": 1,
          "maxLength": 100
        },
        "blueprintId": {
          "description": "Optional specific Hitfactor corpus layout blueprint ID; omit to let the pipeline pick automatically.",
          "type": "string",
          "minLength": 1,
          "maxLength": 100
        },
        "referenceUrls": {
          "description": "Up to 3 public HTTPS image URLs for visual reference or product screenshots.",
          "maxItems": 3,
          "type": "array",
          "items": {
            "type": "string",
            "maxLength": 2048,
            "format": "uri"
          }
        },
        "headshotUrl": {
          "description": "Optional public HTTPS URL of a presenter headshot to composite into the thumbnail.",
          "type": "string",
          "maxLength": 2048,
          "format": "uri"
        },
        "notes": {
          "description": "Optional art-direction notes, text-overlay constraints, or elements to include/avoid.",
          "type": "string",
          "maxLength": 2000
        },
        "webhookUrl": {
          "description": "Optional public HTTPS URL for async completion POST callback; alternatively poll operation_get with operationId.",
          "type": "string",
          "maxLength": 2048,
          "format": "uri"
        }
      },
      "required": [
        "title",
        "concept"
      ]
    },
    "outputSchema": {
      "type": "object",
      "required": [
        "data",
        "meta"
      ],
      "properties": {
        "data": {
          "type": "object",
          "properties": {
            "operationId": {
              "type": "string"
            },
            "status": {
              "type": "string",
              "const": "queued"
            },
            "pollUrl": {
              "type": "string"
            }
          },
          "required": [
            "operationId",
            "status",
            "pollUrl"
          ],
          "additionalProperties": false
        },
        "meta": {
          "type": "object",
          "description": "Request tracking and credit billing metadata.",
          "required": [
            "requestId",
            "creditsCharged",
            "creditsRemaining"
          ],
          "properties": {
            "requestId": {
              "type": "string",
              "description": "Unique server request ID for tracing."
            },
            "creditsCharged": {
              "type": "integer",
              "description": "Credits deducted by this call (0 on free or waived calls)."
            },
            "creditsRemaining": {
              "type": [
                "integer",
                "null"
              ],
              "description": "Organization credits remaining after this call."
            },
            "replayed": {
              "type": "boolean",
              "description": "True when served from an idempotent replay cache."
            }
          }
        }
      }
    },
    "annotations": {
      "title": "Generate Thumbnail",
      "readOnlyHint": false,
      "destructiveHint": false,
      "idempotentHint": false,
      "openWorldHint": true
    }
  },
  {
    "name": "ideate_concepts",
    "category": "packaging",
    "restMethod": "POST",
    "restPath": "/concepts/ideate",
    "scope": "ideation:write",
    "mode": "async",
    "description": "Generate evidence-grounded YouTube video concepts for the connected channel combining workspace knowledge base facts, Tech Radar stories, TopicDemand trends, and outlier formats. Use ideate_concepts to invent new video ideas; use research_demand or research_radar for raw market data, then generate_titles, generate_hooks, and generate_script once a concept is chosen. Async operation returning operationId (poll operation_get or pass webhookUrl) that yields concepts with workingTitle, angle, productTieIn, titleSkeletons, and citations. Costs 25 credits.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "topicFocus": {
          "description": "Optional product area, technology, or theme to focus concept generation on; omit for channel-wide ideation.",
          "type": "string",
          "minLength": 1,
          "maxLength": 300
        },
        "count": {
          "default": 3,
          "description": "Number of video concepts to generate (1-5, default 3).",
          "type": "integer",
          "minimum": 1,
          "maximum": 5
        },
        "audienceNotes": {
          "description": "Optional campaign goals, target developer segment, or launch constraints.",
          "type": "string",
          "maxLength": 1500
        },
        "includeRadar": {
          "default": true,
          "description": "When true (default), blends breaking Tech Radar stories alongside topic demand and workspace docs.",
          "type": "boolean"
        },
        "webhookUrl": {
          "description": "Optional public HTTPS URL for async completion POST callback; alternatively poll operation_get with operationId.",
          "type": "string",
          "maxLength": 2048,
          "format": "uri"
        }
      }
    },
    "outputSchema": {
      "type": "object",
      "required": [
        "data",
        "meta"
      ],
      "properties": {
        "data": {
          "type": "object",
          "properties": {
            "operationId": {
              "type": "string"
            },
            "status": {
              "type": "string",
              "const": "queued"
            },
            "pollUrl": {
              "type": "string"
            }
          },
          "required": [
            "operationId",
            "status",
            "pollUrl"
          ],
          "additionalProperties": false
        },
        "meta": {
          "type": "object",
          "description": "Request tracking and credit billing metadata.",
          "required": [
            "requestId",
            "creditsCharged",
            "creditsRemaining"
          ],
          "properties": {
            "requestId": {
              "type": "string",
              "description": "Unique server request ID for tracing."
            },
            "creditsCharged": {
              "type": "integer",
              "description": "Credits deducted by this call (0 on free or waived calls)."
            },
            "creditsRemaining": {
              "type": [
                "integer",
                "null"
              ],
              "description": "Organization credits remaining after this call."
            },
            "replayed": {
              "type": "boolean",
              "description": "True when served from an idempotent replay cache."
            }
          }
        }
      }
    },
    "annotations": {
      "title": "Ideate Concepts",
      "readOnlyHint": false,
      "destructiveHint": false,
      "idempotentHint": false,
      "openWorldHint": true
    }
  },
  {
    "name": "generate_script",
    "category": "scripts",
    "restMethod": "POST",
    "restPath": "/scripts/generate",
    "scope": "scripts:write",
    "mode": "async",
    "description": "Generate a full technical YouTube script grounded in the connected channel voice, knowledge base, and exemplars (max 1 critic rewrite pass). Use generate_script after locking a title and concept; use generate_hooks for just the 30-second intro and critique_retention to audit an existing draft. Async operation returning operationId (poll operation_get or pass webhookUrl) that yields script, wordCount, estimatedDurationSeconds, and groundingNotes. Costs 100 credits.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "title": {
          "type": "string",
          "minLength": 1,
          "maxLength": 300,
          "description": "Final or working YouTube video title guiding the script promise and opening."
        },
        "concept": {
          "type": "string",
          "minLength": 1,
          "maxLength": 2000,
          "description": "Core premise, technical thesis, and target takeaway of the video."
        },
        "targetWordCount": {
          "description": "Target word count (300-5000). Takes precedence over targetDurationMinutes; defaults to 1500 words if both are omitted.",
          "type": "integer",
          "minimum": 300,
          "maximum": 5000
        },
        "targetDurationMinutes": {
          "description": "Target runtime in minutes (2-30), converted using channel speaking pace when targetWordCount is omitted.",
          "type": "number",
          "minimum": 2,
          "maximum": 30
        },
        "outline": {
          "description": "Optional section-by-section outline or beat sheet the script should follow.",
          "type": "string",
          "maxLength": 4000
        },
        "hook": {
          "description": "Optional pre-approved opening hook text (e.g. from generate_hooks) to anchor the intro.",
          "type": "string",
          "maxLength": 1500
        },
        "presenter": {
          "description": "Optional presenter name or persona to match channel voice and delivery.",
          "type": "string",
          "maxLength": 200
        },
        "notes": {
          "description": "Optional technical details, code snippets, or constraints not covered by outline.",
          "type": "string",
          "maxLength": 2000
        },
        "webhookUrl": {
          "description": "Optional public HTTPS URL for async completion POST callback; alternatively poll operation_get with operationId.",
          "type": "string",
          "maxLength": 2048
        }
      },
      "required": [
        "title",
        "concept"
      ]
    },
    "outputSchema": {
      "type": "object",
      "required": [
        "data",
        "meta"
      ],
      "properties": {
        "data": {
          "type": "object",
          "properties": {
            "operationId": {
              "type": "string"
            },
            "status": {
              "type": "string",
              "const": "queued"
            },
            "pollUrl": {
              "type": "string"
            }
          },
          "required": [
            "operationId",
            "status",
            "pollUrl"
          ],
          "additionalProperties": false
        },
        "meta": {
          "type": "object",
          "description": "Request tracking and credit billing metadata.",
          "required": [
            "requestId",
            "creditsCharged",
            "creditsRemaining"
          ],
          "properties": {
            "requestId": {
              "type": "string",
              "description": "Unique server request ID for tracing."
            },
            "creditsCharged": {
              "type": "integer",
              "description": "Credits deducted by this call (0 on free or waived calls)."
            },
            "creditsRemaining": {
              "type": [
                "integer",
                "null"
              ],
              "description": "Organization credits remaining after this call."
            },
            "replayed": {
              "type": "boolean",
              "description": "True when served from an idempotent replay cache."
            }
          }
        }
      }
    },
    "annotations": {
      "title": "Generate Script",
      "readOnlyHint": false,
      "destructiveHint": false,
      "idempotentHint": false,
      "openWorldHint": true
    }
  },
  {
    "name": "editor_list_projects",
    "category": "editor",
    "restMethod": "GET",
    "restPath": "/editor/projects",
    "scope": "editor:read",
    "mode": "sync",
    "description": "List recent non-archived video projects in the connected channel ordered newest-updated first, returning projectId, sessionId, sessionStatus, editVersion, and /edit deep link. Call editor_list_projects to find an existing project before editor_open_session or editor_get_timeline; use editor_create_project to start a new project. Read-only; costs 0 credits.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "limit": {
          "description": "Maximum number of recent projects to return, ordered by most recently updated (1-100, defaults to 25).",
          "type": "integer",
          "minimum": 1,
          "maximum": 100
        }
      }
    },
    "outputSchema": {
      "type": "object",
      "required": [
        "data",
        "meta"
      ],
      "properties": {
        "data": {
          "type": "object",
          "properties": {
            "projects": {
              "type": "array",
              "items": {
                "type": "object",
                "properties": {
                  "projectId": {
                    "type": "string"
                  },
                  "title": {
                    "type": "string"
                  },
                  "projectStage": {
                    "type": "string"
                  },
                  "projectStatus": {
                    "type": "string"
                  },
                  "sessionId": {
                    "type": [
                      "string",
                      "null"
                    ]
                  },
                  "sessionStatus": {
                    "anyOf": [
                      {
                        "type": "string",
                        "enum": [
                          "CREATED",
                          "TRANSCRIBING",
                          "READY",
                          "FAILED"
                        ]
                      },
                      {
                        "type": "null"
                      }
                    ]
                  },
                  "editVersion": {
                    "anyOf": [
                      {
                        "type": "integer",
                        "minimum": -9007199254740991,
                        "maximum": 9007199254740991
                      },
                      {
                        "type": "null"
                      }
                    ]
                  },
                  "editUrl": {
                    "type": "string",
                    "format": "uri"
                  },
                  "createdAt": {
                    "type": "string"
                  },
                  "updatedAt": {
                    "type": [
                      "string",
                      "null"
                    ]
                  }
                },
                "required": [
                  "projectId",
                  "title",
                  "projectStage",
                  "projectStatus",
                  "sessionId",
                  "sessionStatus",
                  "editVersion",
                  "editUrl",
                  "createdAt",
                  "updatedAt"
                ],
                "additionalProperties": false
              }
            }
          },
          "required": [
            "projects"
          ],
          "additionalProperties": false
        },
        "meta": {
          "type": "object",
          "description": "Request tracking and credit billing metadata.",
          "required": [
            "requestId",
            "creditsCharged",
            "creditsRemaining"
          ],
          "properties": {
            "requestId": {
              "type": "string",
              "description": "Unique server request ID for tracing."
            },
            "creditsCharged": {
              "type": "integer",
              "description": "Credits deducted by this call (0 on free or waived calls)."
            },
            "creditsRemaining": {
              "type": [
                "integer",
                "null"
              ],
              "description": "Organization credits remaining after this call."
            },
            "replayed": {
              "type": "boolean",
              "description": "True when served from an idempotent replay cache."
            }
          }
        }
      }
    },
    "annotations": {
      "title": "Editor List Projects",
      "readOnlyHint": true,
      "destructiveHint": false,
      "idempotentHint": true,
      "openWorldHint": true
    }
  },
  {
    "name": "editor_create_project",
    "category": "editor",
    "restMethod": "POST",
    "restPath": "/editor/projects",
    "scope": "editor:write",
    "mode": "sync",
    "description": "Create a new video project in the connected channel and return projectId, canonical /edit deep link, and (when editMode is passed) the opened sessionId and editVersion. Use editor_create_project for brand-new videos and editor_open_session to open or reuse a session on an existing projectId. Supports idempotent retries via requestId. Costs 0 credits.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "title": {
          "description": "Optional project title (1-240 chars); defaults to an untitled draft name if omitted.",
          "type": "string",
          "minLength": 1,
          "maxLength": 240
        },
        "editMode": {
          "description": "Optional editor mode to open a session immediately: \"auto\" (default smart assembly), \"scripted\" (aligned to a written script), or \"freestyle\" (open timeline for screen demos/B-roll without A-cam). Omit to create the project without opening a session.",
          "type": "string",
          "enum": [
            "auto",
            "scripted",
            "freestyle"
          ]
        }
      }
    },
    "outputSchema": {
      "type": "object",
      "required": [
        "data",
        "meta"
      ],
      "properties": {
        "data": {
          "type": "object",
          "properties": {
            "projectId": {
              "type": "string"
            },
            "title": {
              "type": "string"
            },
            "editUrl": {
              "type": "string",
              "format": "uri"
            },
            "replayed": {
              "type": "boolean"
            },
            "sessionId": {
              "type": [
                "string",
                "null"
              ]
            },
            "sessionStatus": {
              "anyOf": [
                {
                  "type": "string",
                  "enum": [
                    "CREATED",
                    "TRANSCRIBING",
                    "READY",
                    "FAILED"
                  ]
                },
                {
                  "type": "null"
                }
              ]
            },
            "editVersion": {
              "anyOf": [
                {
                  "type": "integer",
                  "minimum": -9007199254740991,
                  "maximum": 9007199254740991
                },
                {
                  "type": "null"
                }
              ]
            },
            "editMode": {
              "anyOf": [
                {
                  "type": "string",
                  "enum": [
                    "auto",
                    "scripted",
                    "freestyle"
                  ]
                },
                {
                  "type": "null"
                }
              ]
            }
          },
          "required": [
            "projectId",
            "title",
            "editUrl",
            "replayed"
          ],
          "additionalProperties": false
        },
        "meta": {
          "type": "object",
          "description": "Request tracking and credit billing metadata.",
          "required": [
            "requestId",
            "creditsCharged",
            "creditsRemaining"
          ],
          "properties": {
            "requestId": {
              "type": "string",
              "description": "Unique server request ID for tracing."
            },
            "creditsCharged": {
              "type": "integer",
              "description": "Credits deducted by this call (0 on free or waived calls)."
            },
            "creditsRemaining": {
              "type": [
                "integer",
                "null"
              ],
              "description": "Organization credits remaining after this call."
            },
            "replayed": {
              "type": "boolean",
              "description": "True when served from an idempotent replay cache."
            }
          }
        }
      }
    },
    "annotations": {
      "title": "Editor Create Project",
      "readOnlyHint": false,
      "destructiveHint": false,
      "idempotentHint": false,
      "openWorldHint": true
    }
  },
  {
    "name": "editor_open_session",
    "category": "editor",
    "restMethod": "POST",
    "restPath": "/editor/sessions/open",
    "scope": "editor:write",
    "mode": "sync",
    "description": "Get or create an editor session for an existing projectId (idempotent; reuses an active session if one exists) and return sessionId, status, editVersion, editMode, reused flag, and canonical /edit URL. Use editor_open_session on an existing projectId; use editor_create_project for a new project and editor_get_timeline to inspect the session contents. Costs 0 credits.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "projectId": {
          "type": "string",
          "minLength": 1,
          "maxLength": 120,
          "description": "Existing Hitfactor projectId from editor_list_projects or editor_create_project."
        },
        "editMode": {
          "description": "Session mode when creating a new session: \"auto\" (default), \"scripted\" (script-aligned cut), or \"freestyle\" (standalone screen/demo timeline with no A-cam or script required).",
          "type": "string",
          "enum": [
            "auto",
            "scripted",
            "freestyle"
          ]
        }
      },
      "required": [
        "projectId"
      ]
    },
    "outputSchema": {
      "type": "object",
      "required": [
        "data",
        "meta"
      ],
      "properties": {
        "data": {
          "type": "object",
          "properties": {
            "sessionId": {
              "type": "string"
            },
            "projectId": {
              "type": "string"
            },
            "status": {
              "type": "string",
              "enum": [
                "CREATED",
                "TRANSCRIBING",
                "READY",
                "FAILED"
              ]
            },
            "editVersion": {
              "type": "integer",
              "minimum": -9007199254740991,
              "maximum": 9007199254740991
            },
            "editMode": {
              "type": "string",
              "enum": [
                "auto",
                "scripted",
                "freestyle"
              ]
            },
            "editUrl": {
              "type": "string",
              "format": "uri"
            },
            "reused": {
              "type": "boolean"
            }
          },
          "required": [
            "sessionId",
            "projectId",
            "status",
            "editVersion",
            "editMode",
            "editUrl",
            "reused"
          ],
          "additionalProperties": false
        },
        "meta": {
          "type": "object",
          "description": "Request tracking and credit billing metadata.",
          "required": [
            "requestId",
            "creditsCharged",
            "creditsRemaining"
          ],
          "properties": {
            "requestId": {
              "type": "string",
              "description": "Unique server request ID for tracing."
            },
            "creditsCharged": {
              "type": "integer",
              "description": "Credits deducted by this call (0 on free or waived calls)."
            },
            "creditsRemaining": {
              "type": [
                "integer",
                "null"
              ],
              "description": "Organization credits remaining after this call."
            },
            "replayed": {
              "type": "boolean",
              "description": "True when served from an idempotent replay cache."
            }
          }
        }
      }
    },
    "annotations": {
      "title": "Editor Open Session",
      "readOnlyHint": false,
      "destructiveHint": false,
      "idempotentHint": true,
      "openWorldHint": true
    }
  },
  {
    "name": "editor_upload_start",
    "category": "editor",
    "restMethod": "POST",
    "restPath": "/editor/uploads/start",
    "scope": "editor:write",
    "mode": "sync",
    "description": "Start a direct-to-R2 multipart media upload: validates MIME type, size, and storage quota, creates a PENDING editor asset, and returns assetId, sessionId, uploadId, partSize, and presigned partUrls. Step 1 of 3: upload file bytes via HTTP PUT (or `npx @hitfactor/cli upload-parts`), then call editor_upload_complete with returned ETags (or editor_upload_abort if upload fails). Costs 0 credits.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "sessionId": {
          "description": "Target editor sessionId (provide either sessionId or projectId; if only projectId is given, opens or reuses its session).",
          "type": "string",
          "minLength": 1,
          "maxLength": 120
        },
        "projectId": {
          "description": "Target projectId when sessionId is not yet known (provide either sessionId or projectId).",
          "type": "string",
          "minLength": 1,
          "maxLength": 120
        },
        "role": {
          "default": "clip",
          "description": "Asset track role: \"clip\" (default, B-roll/screen demo/cutaway video), \"acam\" (main talking-head video), \"bcam\" (secondary camera angle), or \"image\" (PNG/JPEG/WebP still).",
          "type": "string",
          "enum": [
            "screen",
            "clip",
            "acam",
            "bcam",
            "image"
          ]
        },
        "filename": {
          "type": "string",
          "minLength": 1,
          "maxLength": 300,
          "description": "Original filename with extension (e.g. \"demo.mp4\" or \"diagram.png\") used for validation and display label."
        },
        "size": {
          "type": "integer",
          "exclusiveMinimum": 0,
          "maximum": 9007199254740991,
          "description": "Exact file size in bytes used to check storage quota and compute multipart presigned URL count."
        },
        "contentType": {
          "type": "string",
          "minLength": 1,
          "maxLength": 200,
          "description": "MIME type matching filename extension (e.g. \"video/mp4\", \"video/quicktime\", \"image/png\")."
        },
        "durationSeconds": {
          "description": "Optional known media duration in seconds (recommended for videos to pre-check length limits).",
          "type": "number",
          "minimum": 0
        },
        "syncToAssetId": {
          "description": "Optional existing acam assetId to audio-sync against when role is \"bcam\".",
          "type": "string",
          "minLength": 1,
          "maxLength": 120
        }
      },
      "required": [
        "filename",
        "size",
        "contentType"
      ]
    },
    "outputSchema": {
      "type": "object",
      "required": [
        "data",
        "meta"
      ],
      "properties": {
        "data": {
          "type": "object",
          "properties": {
            "assetId": {
              "type": "string"
            },
            "sessionId": {
              "type": "string"
            },
            "projectId": {
              "type": [
                "string",
                "null"
              ]
            },
            "uploadId": {
              "type": "string"
            },
            "partSize": {
              "type": "integer",
              "exclusiveMinimum": 0,
              "maximum": 9007199254740991
            },
            "partUrls": {
              "type": "array",
              "items": {
                "type": "string",
                "format": "uri"
              }
            },
            "editUrl": {
              "anyOf": [
                {
                  "type": "string",
                  "format": "uri"
                },
                {
                  "type": "null"
                }
              ]
            }
          },
          "required": [
            "assetId",
            "sessionId",
            "projectId",
            "uploadId",
            "partSize",
            "partUrls",
            "editUrl"
          ],
          "additionalProperties": false
        },
        "meta": {
          "type": "object",
          "description": "Request tracking and credit billing metadata.",
          "required": [
            "requestId",
            "creditsCharged",
            "creditsRemaining"
          ],
          "properties": {
            "requestId": {
              "type": "string",
              "description": "Unique server request ID for tracing."
            },
            "creditsCharged": {
              "type": "integer",
              "description": "Credits deducted by this call (0 on free or waived calls)."
            },
            "creditsRemaining": {
              "type": [
                "integer",
                "null"
              ],
              "description": "Organization credits remaining after this call."
            },
            "replayed": {
              "type": "boolean",
              "description": "True when served from an idempotent replay cache."
            }
          }
        }
      }
    },
    "annotations": {
      "title": "Editor Upload Start",
      "readOnlyHint": false,
      "destructiveHint": false,
      "idempotentHint": false,
      "openWorldHint": true
    }
  },
  {
    "name": "editor_upload_complete",
    "category": "editor",
    "restMethod": "POST",
    "restPath": "/editor/uploads/complete",
    "scope": "editor:write",
    "mode": "sync",
    "description": "Finalize a direct-to-R2 multipart upload started by editor_upload_start and verify file size. Images become status=\"ready\" immediately (0 credits); videos enqueue async transcode/transcription (2 credits/min, min 1; 0 credits on failure) and return operationId to poll via operation_get or editor_asset_status. Call editor_upload_abort instead if the upload was abandoned.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "sessionId": {
          "type": "string",
          "minLength": 1,
          "maxLength": 120,
          "description": "Editor sessionId returned by editor_upload_start."
        },
        "assetId": {
          "type": "string",
          "minLength": 1,
          "maxLength": 120,
          "description": "PENDING editor assetId returned by editor_upload_start."
        },
        "uploadId": {
          "type": "string",
          "minLength": 1,
          "maxLength": 500,
          "description": "Multipart uploadId returned by editor_upload_start."
        },
        "parts": {
          "minItems": 1,
          "maxItems": 10000,
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "partNumber": {
                "type": "integer",
                "minimum": 1,
                "maximum": 10000,
                "description": "1-based part number matching the order of partUrls from editor_upload_start."
              },
              "etag": {
                "type": "string",
                "minLength": 1,
                "maxLength": 200,
                "description": "ETag response header returned by R2 for that uploaded part."
              }
            },
            "required": [
              "partNumber",
              "etag"
            ],
            "additionalProperties": false
          },
          "description": "Ordered list of completed multipart part numbers and ETags."
        },
        "webhookUrl": {
          "description": "Optional public HTTPS URL for async video ingest completion callback; alternatively poll operation_get or editor_asset_status.",
          "type": "string",
          "maxLength": 2048,
          "format": "uri"
        }
      },
      "required": [
        "sessionId",
        "assetId",
        "uploadId",
        "parts"
      ]
    },
    "outputSchema": {
      "type": "object",
      "required": [
        "data",
        "meta"
      ],
      "properties": {
        "data": {
          "type": "object",
          "properties": {
            "assetId": {
              "type": "string"
            },
            "sessionId": {
              "type": "string"
            },
            "projectId": {
              "type": [
                "string",
                "null"
              ]
            },
            "editUrl": {
              "anyOf": [
                {
                  "type": "string",
                  "format": "uri"
                },
                {
                  "type": "null"
                }
              ]
            },
            "status": {
              "type": "string",
              "enum": [
                "queued",
                "ready"
              ]
            },
            "assetStatus": {
              "type": "string",
              "enum": [
                "PENDING",
                "PROCESSING",
                "COMPLETE",
                "FAILED"
              ]
            },
            "operationId": {
              "type": "string"
            },
            "pollUrl": {
              "type": "string"
            },
            "sizeBytes": {
              "anyOf": [
                {
                  "type": "integer",
                  "minimum": -9007199254740991,
                  "maximum": 9007199254740991
                },
                {
                  "type": "null"
                }
              ]
            },
            "creditsReserved": {
              "type": "integer",
              "minimum": -9007199254740991,
              "maximum": 9007199254740991
            }
          },
          "required": [
            "assetId",
            "sessionId",
            "projectId",
            "editUrl",
            "status",
            "assetStatus",
            "sizeBytes",
            "creditsReserved"
          ],
          "additionalProperties": false
        },
        "meta": {
          "type": "object",
          "description": "Request tracking and credit billing metadata.",
          "required": [
            "requestId",
            "creditsCharged",
            "creditsRemaining"
          ],
          "properties": {
            "requestId": {
              "type": "string",
              "description": "Unique server request ID for tracing."
            },
            "creditsCharged": {
              "type": "integer",
              "description": "Credits deducted by this call (0 on free or waived calls)."
            },
            "creditsRemaining": {
              "type": [
                "integer",
                "null"
              ],
              "description": "Organization credits remaining after this call."
            },
            "replayed": {
              "type": "boolean",
              "description": "True when served from an idempotent replay cache."
            }
          }
        }
      }
    },
    "annotations": {
      "title": "Editor Upload Complete",
      "readOnlyHint": false,
      "destructiveHint": false,
      "idempotentHint": false,
      "openWorldHint": true
    }
  },
  {
    "name": "editor_upload_abort",
    "category": "editor",
    "restMethod": "POST",
    "restPath": "/editor/uploads/abort",
    "scope": "editor:write",
    "mode": "sync",
    "description": "Abort an incomplete direct-to-R2 multipart upload and delete its PENDING editor asset row (destructive cleanup, idempotent). Use editor_upload_abort when part PUTs fail instead of editor_upload_complete. Returns aborted=true, assetId, sessionId, and editUrl. Costs 0 credits.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "sessionId": {
          "type": "string",
          "minLength": 1,
          "maxLength": 120,
          "description": "Editor sessionId owning the PENDING upload asset."
        },
        "assetId": {
          "type": "string",
          "minLength": 1,
          "maxLength": 120,
          "description": "PENDING editor assetId returned by editor_upload_start."
        },
        "uploadId": {
          "description": "Optional multipart uploadId from editor_upload_start; omit to abort the latest upload recorded on the asset.",
          "type": "string",
          "minLength": 1,
          "maxLength": 500
        }
      },
      "required": [
        "sessionId",
        "assetId"
      ]
    },
    "outputSchema": {
      "type": "object",
      "required": [
        "data",
        "meta"
      ],
      "properties": {
        "data": {
          "type": "object",
          "properties": {
            "aborted": {
              "type": "boolean"
            },
            "assetId": {
              "type": "string"
            },
            "sessionId": {
              "type": "string"
            },
            "editUrl": {
              "anyOf": [
                {
                  "type": "string",
                  "format": "uri"
                },
                {
                  "type": "null"
                }
              ]
            }
          },
          "required": [
            "aborted",
            "assetId",
            "sessionId",
            "editUrl"
          ],
          "additionalProperties": false
        },
        "meta": {
          "type": "object",
          "description": "Request tracking and credit billing metadata.",
          "required": [
            "requestId",
            "creditsCharged",
            "creditsRemaining"
          ],
          "properties": {
            "requestId": {
              "type": "string",
              "description": "Unique server request ID for tracing."
            },
            "creditsCharged": {
              "type": "integer",
              "description": "Credits deducted by this call (0 on free or waived calls)."
            },
            "creditsRemaining": {
              "type": [
                "integer",
                "null"
              ],
              "description": "Organization credits remaining after this call."
            },
            "replayed": {
              "type": "boolean",
              "description": "True when served from an idempotent replay cache."
            }
          }
        }
      }
    },
    "annotations": {
      "title": "Editor Upload Abort",
      "readOnlyHint": false,
      "destructiveHint": true,
      "idempotentHint": true,
      "openWorldHint": true
    }
  },
  {
    "name": "editor_asset_status",
    "category": "editor",
    "restMethod": "GET",
    "restPath": "/editor/assets/status",
    "scope": "editor:read",
    "mode": "sync",
    "description": "Poll processing status (PENDING, PROCESSING, READY, FAILED), duration, dimensions, proxy readiness, and error message for one editor assetId before calling editor_place_asset. Use editor_asset_status to track an uploaded clip or VFX asset, operation_get to track an async operationId, and editor_get_timeline to list all session assets. Read-only; costs 0 credits.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "assetId": {
          "type": "string",
          "minLength": 1,
          "maxLength": 120,
          "description": "Editor assetId returned by editor_upload_start, editor_add_vfx, or editor_get_timeline."
        },
        "sessionId": {
          "description": "Optional editor sessionId to assert the asset belongs to that session (returns 404 if mismatched).",
          "type": "string",
          "minLength": 1,
          "maxLength": 120
        }
      },
      "required": [
        "assetId"
      ]
    },
    "outputSchema": {
      "type": "object",
      "required": [
        "data",
        "meta"
      ],
      "properties": {
        "data": {
          "type": "object",
          "properties": {
            "assetId": {
              "type": "string"
            },
            "sessionId": {
              "type": "string"
            },
            "projectId": {
              "type": [
                "string",
                "null"
              ]
            },
            "kind": {
              "type": "string",
              "enum": [
                "UPLOAD",
                "CLIP",
                "BCAM",
                "VFX",
                "EXPORT",
                "DUB",
                "IMAGE"
              ]
            },
            "name": {
              "type": [
                "string",
                "null"
              ]
            },
            "status": {
              "type": "string",
              "enum": [
                "PENDING",
                "PROCESSING",
                "READY",
                "FAILED"
              ]
            },
            "assetStatus": {
              "type": "string",
              "enum": [
                "PENDING",
                "PROCESSING",
                "COMPLETE",
                "FAILED"
              ]
            },
            "durationMs": {
              "anyOf": [
                {
                  "type": "integer",
                  "minimum": -9007199254740991,
                  "maximum": 9007199254740991
                },
                {
                  "type": "null"
                }
              ]
            },
            "durationSeconds": {
              "type": [
                "number",
                "null"
              ]
            },
            "width": {
              "anyOf": [
                {
                  "type": "integer",
                  "minimum": -9007199254740991,
                  "maximum": 9007199254740991
                },
                {
                  "type": "null"
                }
              ]
            },
            "height": {
              "anyOf": [
                {
                  "type": "integer",
                  "minimum": -9007199254740991,
                  "maximum": 9007199254740991
                },
                {
                  "type": "null"
                }
              ]
            },
            "hasAudio": {
              "type": "boolean"
            },
            "sizeBytes": {
              "anyOf": [
                {
                  "type": "integer",
                  "minimum": -9007199254740991,
                  "maximum": 9007199254740991
                },
                {
                  "type": "null"
                }
              ]
            },
            "proxyReady": {
              "type": "boolean"
            },
            "proxyUrl": {
              "type": [
                "string",
                "null"
              ]
            },
            "error": {
              "type": [
                "string",
                "null"
              ]
            },
            "editUrl": {
              "anyOf": [
                {
                  "type": "string",
                  "format": "uri"
                },
                {
                  "type": "null"
                }
              ]
            }
          },
          "required": [
            "assetId",
            "sessionId",
            "projectId",
            "kind",
            "name",
            "status",
            "assetStatus",
            "durationMs",
            "durationSeconds",
            "width",
            "height",
            "hasAudio",
            "sizeBytes",
            "proxyReady",
            "proxyUrl",
            "error",
            "editUrl"
          ],
          "additionalProperties": false
        },
        "meta": {
          "type": "object",
          "description": "Request tracking and credit billing metadata.",
          "required": [
            "requestId",
            "creditsCharged",
            "creditsRemaining"
          ],
          "properties": {
            "requestId": {
              "type": "string",
              "description": "Unique server request ID for tracing."
            },
            "creditsCharged": {
              "type": "integer",
              "description": "Credits deducted by this call (0 on free or waived calls)."
            },
            "creditsRemaining": {
              "type": [
                "integer",
                "null"
              ],
              "description": "Organization credits remaining after this call."
            },
            "replayed": {
              "type": "boolean",
              "description": "True when served from an idempotent replay cache."
            }
          }
        }
      }
    },
    "annotations": {
      "title": "Editor Asset Status",
      "readOnlyHint": true,
      "destructiveHint": false,
      "idempotentHint": true,
      "openWorldHint": true
    }
  },
  {
    "name": "editor_get_timeline",
    "category": "editor",
    "restMethod": "GET",
    "restPath": "/editor/timeline",
    "scope": "editor:read",
    "mode": "sync",
    "description": "Read an editor session timeline on the display clock: current editVersion, durationSeconds, transcript lines, optional word timestamps (bounded by wordsFrom/wordsTo) and silence pauses, uploaded assets, timeline placements (with oid), VFX assets, and /edit link. Call editor_get_timeline after editor_open_session to inspect state and get editVersion before calling editor_place_asset, editor_update_placement, or editor_cut; use editor_inspect_frame to inspect a visual frame. Read-only; costs 0 credits.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "sessionId": {
          "type": "string",
          "minLength": 1,
          "description": "Editor session ID."
        },
        "wordsFrom": {
          "description": "Optional start display second for word-level timestamps.",
          "type": "number",
          "minimum": 0
        },
        "wordsTo": {
          "description": "Optional end display second for word-level timestamps.",
          "type": "number",
          "minimum": 0
        },
        "pauses": {
          "description": "Optional minimum gap in seconds (0.1 to 10) to list silence pauses on the display clock.",
          "type": "number",
          "minimum": 0.1,
          "maximum": 10
        }
      },
      "required": [
        "sessionId"
      ]
    },
    "outputSchema": {
      "type": "object",
      "required": [
        "data",
        "meta"
      ],
      "properties": {
        "data": {
          "type": "object",
          "properties": {
            "sessionId": {
              "type": "string"
            },
            "editVersion": {
              "type": "integer",
              "minimum": -9007199254740991,
              "maximum": 9007199254740991
            },
            "durationSeconds": {
              "type": "number"
            },
            "acam": {
              "type": "object",
              "properties": {
                "assetId": {
                  "type": "string"
                },
                "face": {
                  "anyOf": [
                    {
                      "type": "object",
                      "properties": {
                        "cx": {
                          "type": "number"
                        },
                        "cy": {
                          "type": "number"
                        },
                        "h": {
                          "type": "number"
                        }
                      },
                      "required": [
                        "cx",
                        "cy",
                        "h"
                      ],
                      "additionalProperties": false
                    },
                    {
                      "type": "null"
                    }
                  ]
                },
                "foregroundMask": {
                  "anyOf": [
                    {
                      "type": "string",
                      "enum": [
                        "PROCESSING",
                        "COMPLETE",
                        "FAILED"
                      ]
                    },
                    {
                      "type": "null"
                    }
                  ]
                }
              },
              "required": [
                "assetId",
                "face",
                "foregroundMask"
              ],
              "additionalProperties": false
            },
            "lines": {
              "type": "array",
              "items": {
                "type": "object",
                "properties": {
                  "start": {
                    "type": "number"
                  },
                  "end": {
                    "type": "number"
                  },
                  "text": {
                    "type": "string"
                  }
                },
                "required": [
                  "start",
                  "end",
                  "text"
                ],
                "additionalProperties": false
              }
            },
            "placements": {
              "type": "array",
              "items": {
                "type": "object",
                "properties": {
                  "oid": {
                    "type": "string"
                  },
                  "assetId": {
                    "type": "string"
                  },
                  "name": {
                    "type": "string"
                  },
                  "kind": {
                    "type": "string"
                  },
                  "start": {
                    "type": "number"
                  },
                  "end": {
                    "type": "number"
                  },
                  "mode": {
                    "type": "string"
                  },
                  "behind": {
                    "type": "boolean"
                  },
                  "timelapse": {
                    "type": "object",
                    "properties": {
                      "speed": {
                        "type": "number"
                      },
                      "fit": {
                        "type": "boolean"
                      },
                      "eased": {
                        "type": "boolean"
                      }
                    },
                    "required": [
                      "speed",
                      "fit",
                      "eased"
                    ],
                    "additionalProperties": false
                  },
                  "look": {
                    "type": "object",
                    "propertyNames": {
                      "type": "string"
                    },
                    "additionalProperties": {}
                  }
                },
                "required": [
                  "oid",
                  "assetId",
                  "name",
                  "kind",
                  "start",
                  "end",
                  "mode"
                ],
                "additionalProperties": false
              }
            },
            "assets": {
              "type": "array",
              "items": {
                "type": "object",
                "properties": {
                  "id": {
                    "type": "string"
                  },
                  "kind": {
                    "type": "string"
                  },
                  "name": {
                    "type": "string"
                  },
                  "status": {
                    "type": "string"
                  },
                  "ready": {
                    "type": "boolean"
                  },
                  "durationSeconds": {
                    "type": [
                      "number",
                      "null"
                    ]
                  },
                  "width": {
                    "anyOf": [
                      {
                        "type": "integer",
                        "minimum": -9007199254740991,
                        "maximum": 9007199254740991
                      },
                      {
                        "type": "null"
                      }
                    ]
                  },
                  "height": {
                    "anyOf": [
                      {
                        "type": "integer",
                        "minimum": -9007199254740991,
                        "maximum": 9007199254740991
                      },
                      {
                        "type": "null"
                      }
                    ]
                  },
                  "hasAudio": {
                    "type": "boolean"
                  }
                },
                "required": [
                  "id",
                  "kind",
                  "name",
                  "status",
                  "ready",
                  "durationSeconds",
                  "width",
                  "height",
                  "hasAudio"
                ],
                "additionalProperties": false
              }
            },
            "vfxAssets": {
              "type": "array",
              "items": {
                "type": "object",
                "properties": {
                  "id": {
                    "type": "string"
                  },
                  "name": {
                    "type": "string"
                  },
                  "durationSeconds": {
                    "type": "number"
                  },
                  "status": {
                    "type": "string"
                  },
                  "specKind": {
                    "type": [
                      "string",
                      "null"
                    ]
                  }
                },
                "required": [
                  "id",
                  "name",
                  "durationSeconds",
                  "status",
                  "specKind"
                ],
                "additionalProperties": false
              }
            },
            "words": {
              "type": "array",
              "items": {
                "type": "object",
                "properties": {
                  "text": {
                    "type": "string"
                  },
                  "at": {
                    "type": "number"
                  }
                },
                "required": [
                  "text",
                  "at"
                ],
                "additionalProperties": false
              }
            },
            "pauses": {
              "type": "array",
              "items": {
                "type": "object",
                "properties": {
                  "fromSeconds": {
                    "type": "number"
                  },
                  "toSeconds": {
                    "type": "number"
                  },
                  "seconds": {
                    "type": "number"
                  },
                  "before": {
                    "type": "string"
                  },
                  "after": {
                    "type": "string"
                  },
                  "seam": {
                    "type": "boolean"
                  }
                },
                "required": [
                  "fromSeconds",
                  "toSeconds",
                  "seconds",
                  "before",
                  "after",
                  "seam"
                ],
                "additionalProperties": false
              }
            },
            "editUrl": {
              "anyOf": [
                {
                  "type": "string",
                  "format": "uri"
                },
                {
                  "type": "null"
                }
              ]
            }
          },
          "required": [
            "sessionId",
            "editVersion",
            "durationSeconds",
            "lines",
            "placements",
            "assets",
            "vfxAssets",
            "editUrl"
          ],
          "additionalProperties": false
        },
        "meta": {
          "type": "object",
          "description": "Request tracking and credit billing metadata.",
          "required": [
            "requestId",
            "creditsCharged",
            "creditsRemaining"
          ],
          "properties": {
            "requestId": {
              "type": "string",
              "description": "Unique server request ID for tracing."
            },
            "creditsCharged": {
              "type": "integer",
              "description": "Credits deducted by this call (0 on free or waived calls)."
            },
            "creditsRemaining": {
              "type": [
                "integer",
                "null"
              ],
              "description": "Organization credits remaining after this call."
            },
            "replayed": {
              "type": "boolean",
              "description": "True when served from an idempotent replay cache."
            }
          }
        }
      }
    },
    "annotations": {
      "title": "Editor Get Timeline",
      "readOnlyHint": true,
      "destructiveHint": false,
      "idempotentHint": true,
      "openWorldHint": true
    }
  },
  {
    "name": "editor_place_asset",
    "category": "editor",
    "restMethod": "POST",
    "restPath": "/editor/placements",
    "scope": "editor:write",
    "mode": "sync",
    "description": "Place a READY uploaded CLIP or IMAGE asset onto an editor timeline at startSeconds as an overlay cutaway or inline split insert (non-idempotent; creates a new placement oid on each call). Use editor_place_asset to add a new placement, editor_update_placement to modify an existing oid, editor_remove_placement to delete one, and editor_add_vfx for HTML/motion-graphic overlays. Returns placement, incremented editVersion (409 on stale expectedEditVersion), and editUrl. Costs 0 credits.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "sessionId": {
          "type": "string",
          "minLength": 1,
          "description": "Editor sessionId from editor_open_session or editor_list_projects."
        },
        "assetId": {
          "type": "string",
          "minLength": 1,
          "description": "READY uploaded CLIP or IMAGE assetId (verify readiness via editor_asset_status or editor_get_timeline)."
        },
        "startSeconds": {
          "type": "number",
          "minimum": 0,
          "description": "Display-clock timestamp in seconds where the placement begins on the timeline."
        },
        "mode": {
          "description": "Placement mode: \"overlay\" (default, cutaway over main track keeping main timeline length) or \"split\" (inserts clip inline, pushing later timeline content forward).",
          "type": "string",
          "enum": [
            "overlay",
            "split"
          ]
        },
        "lengthSeconds": {
          "description": "Optional display duration in seconds (up to 600); defaults to full clip length or standard image duration.",
          "type": "number",
          "exclusiveMinimum": 0,
          "maximum": 600
        },
        "clipStartSeconds": {
          "description": "Optional trim in-point inside the source video clip in seconds (default 0; ignored for images).",
          "type": "number",
          "minimum": 0
        },
        "retime": {
          "description": "Optional speed/time-lapse settings (e.g. speed multiplier or fit-to-length); pass null to clear.",
          "anyOf": [
            {
              "type": "object",
              "properties": {
                "speed": {
                  "anyOf": [
                    {
                      "type": "string",
                      "const": "fit"
                    },
                    {
                      "type": "number",
                      "exclusiveMinimum": 1,
                      "maximum": 1000
                    }
                  ]
                },
                "rampIn": {
                  "type": "number",
                  "minimum": 0,
                  "maximum": 10
                },
                "rampOut": {
                  "type": "number",
                  "minimum": 0,
                  "maximum": 10
                }
              },
              "required": [
                "speed"
              ],
              "additionalProperties": false
            },
            {
              "type": "null"
            }
          ]
        },
        "look": {
          "description": "Optional visual framing, transition, and zoom keyframes (use editor_inspect_frame for pixel coordinates); pass null to clear.",
          "anyOf": [
            {
              "type": "object",
              "properties": {
                "in": {
                  "type": "string",
                  "enum": [
                    "fade",
                    "zoom",
                    "slide",
                    "cut"
                  ]
                },
                "out": {
                  "type": "string",
                  "enum": [
                    "fade",
                    "zoom",
                    "slide",
                    "cut"
                  ]
                },
                "frame": {
                  "type": "string",
                  "enum": [
                    "full",
                    "card"
                  ]
                },
                "zoom": {
                  "anyOf": [
                    {
                      "minItems": 1,
                      "maxItems": 24,
                      "type": "array",
                      "items": {
                        "type": "object",
                        "properties": {
                          "t": {
                            "type": "number",
                            "minimum": 0
                          },
                          "scale": {
                            "type": "number",
                            "minimum": 1,
                            "maximum": 8
                          },
                          "x": {
                            "type": "number",
                            "minimum": 0,
                            "maximum": 1920
                          },
                          "y": {
                            "type": "number",
                            "minimum": 0,
                            "maximum": 1080
                          },
                          "ease": {
                            "type": "string",
                            "enum": [
                              "inOut",
                              "linear",
                              "in",
                              "out"
                            ]
                          }
                        },
                        "required": [
                          "t",
                          "scale",
                          "x",
                          "y"
                        ],
                        "additionalProperties": false
                      }
                    },
                    {
                      "type": "null"
                    }
                  ]
                }
              },
              "additionalProperties": false
            },
            {
              "type": "null"
            }
          ]
        },
        "audio": {
          "description": "Audio mix choice: \"A\" (keep main A-cam audio, default for overlay) or \"B\" (play placed clip audio, default for split).",
          "type": "string",
          "enum": [
            "A",
            "B"
          ]
        },
        "expectedEditVersion": {
          "description": "Optional compare-and-swap editVersion from editor_get_timeline; returns 409 conflict if the timeline changed concurrently.",
          "type": "integer",
          "exclusiveMinimum": 0,
          "maximum": 9007199254740991
        }
      },
      "required": [
        "sessionId",
        "assetId",
        "startSeconds"
      ]
    },
    "outputSchema": {
      "type": "object",
      "required": [
        "data",
        "meta"
      ],
      "properties": {
        "data": {
          "type": "object",
          "properties": {
            "placement": {
              "type": "object",
              "properties": {
                "oid": {
                  "type": "string"
                },
                "src": {
                  "type": "string"
                },
                "anchor": {
                  "type": "number"
                },
                "len": {
                  "type": "number"
                },
                "at": {
                  "type": "number"
                },
                "audio": {
                  "type": "string"
                },
                "mode": {
                  "type": "string"
                },
                "behind": {
                  "type": "boolean"
                },
                "retime": {
                  "type": "object",
                  "properties": {
                    "speed": {
                      "anyOf": [
                        {
                          "type": "string",
                          "const": "fit"
                        },
                        {
                          "type": "number",
                          "exclusiveMinimum": 1,
                          "maximum": 1000
                        }
                      ]
                    },
                    "rampIn": {
                      "type": "number",
                      "minimum": 0,
                      "maximum": 10
                    },
                    "rampOut": {
                      "type": "number",
                      "minimum": 0,
                      "maximum": 10
                    }
                  },
                  "required": [
                    "speed"
                  ],
                  "additionalProperties": false
                },
                "look": {
                  "type": "object",
                  "properties": {
                    "in": {
                      "type": "string",
                      "enum": [
                        "fade",
                        "zoom",
                        "slide",
                        "cut"
                      ]
                    },
                    "out": {
                      "type": "string",
                      "enum": [
                        "fade",
                        "zoom",
                        "slide",
                        "cut"
                      ]
                    },
                    "frame": {
                      "type": "string",
                      "enum": [
                        "full",
                        "card"
                      ]
                    },
                    "zoom": {
                      "anyOf": [
                        {
                          "minItems": 1,
                          "maxItems": 24,
                          "type": "array",
                          "items": {
                            "type": "object",
                            "properties": {
                              "t": {
                                "type": "number",
                                "minimum": 0
                              },
                              "scale": {
                                "type": "number",
                                "minimum": 1,
                                "maximum": 8
                              },
                              "x": {
                                "type": "number",
                                "minimum": 0,
                                "maximum": 1920
                              },
                              "y": {
                                "type": "number",
                                "minimum": 0,
                                "maximum": 1080
                              },
                              "ease": {
                                "type": "string",
                                "enum": [
                                  "inOut",
                                  "linear",
                                  "in",
                                  "out"
                                ]
                              }
                            },
                            "required": [
                              "t",
                              "scale",
                              "x",
                              "y"
                            ],
                            "additionalProperties": false
                          }
                        },
                        {
                          "type": "null"
                        }
                      ]
                    }
                  },
                  "additionalProperties": false
                },
                "startSeconds": {
                  "type": "number"
                }
              },
              "required": [
                "oid",
                "src",
                "anchor",
                "len",
                "startSeconds"
              ],
              "additionalProperties": false
            },
            "editVersion": {
              "type": "integer",
              "minimum": -9007199254740991,
              "maximum": 9007199254740991
            },
            "editUrl": {
              "anyOf": [
                {
                  "type": "string",
                  "format": "uri"
                },
                {
                  "type": "null"
                }
              ]
            }
          },
          "required": [
            "placement",
            "editVersion",
            "editUrl"
          ],
          "additionalProperties": false
        },
        "meta": {
          "type": "object",
          "description": "Request tracking and credit billing metadata.",
          "required": [
            "requestId",
            "creditsCharged",
            "creditsRemaining"
          ],
          "properties": {
            "requestId": {
              "type": "string",
              "description": "Unique server request ID for tracing."
            },
            "creditsCharged": {
              "type": "integer",
              "description": "Credits deducted by this call (0 on free or waived calls)."
            },
            "creditsRemaining": {
              "type": [
                "integer",
                "null"
              ],
              "description": "Organization credits remaining after this call."
            },
            "replayed": {
              "type": "boolean",
              "description": "True when served from an idempotent replay cache."
            }
          }
        }
      }
    },
    "annotations": {
      "title": "Editor Place Asset",
      "readOnlyHint": false,
      "destructiveHint": false,
      "idempotentHint": false,
      "openWorldHint": true
    }
  },
  {
    "name": "editor_update_placement",
    "category": "editor",
    "restMethod": "POST",
    "restPath": "/editor/placements/update",
    "scope": "editor:write",
    "mode": "sync",
    "description": "Partially update an existing timeline placement oid (move startSeconds, trim clipStartSeconds/lengthSeconds, switch overlay/split mode or audio A/B, set retime, or adjust look/zoom keyframes); omitted fields stay unchanged. Use editor_update_placement to edit an existing oid, editor_place_asset to add a new placement, and editor_remove_placement to remove one. Returns updated placement, incremented editVersion (409 on stale expectedEditVersion), and editUrl. Costs 0 credits.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "sessionId": {
          "type": "string",
          "minLength": 1,
          "description": "Editor sessionId owning the placement."
        },
        "oid": {
          "type": "string",
          "minLength": 1,
          "maxLength": 100,
          "description": "Existing placement oid from editor_get_timeline or editor_place_asset."
        },
        "startSeconds": {
          "description": "Optional new display-clock start time in seconds on the timeline (omitted fields stay unchanged).",
          "type": "number",
          "minimum": 0
        },
        "lengthSeconds": {
          "description": "Optional new display duration in seconds (up to 600).",
          "type": "number",
          "exclusiveMinimum": 0,
          "maximum": 600
        },
        "clipStartSeconds": {
          "description": "Optional new trim in-point inside the source video clip in seconds (distinct from timeline startSeconds).",
          "type": "number",
          "minimum": 0
        },
        "mode": {
          "description": "Optional placement mode switch: \"overlay\" (cutaway) or \"split\" (inline insert).",
          "type": "string",
          "enum": [
            "overlay",
            "split"
          ]
        },
        "audio": {
          "description": "Optional audio track switch: \"A\" (main A-cam audio) or \"B\" (placed clip audio).",
          "type": "string",
          "enum": [
            "A",
            "B"
          ]
        },
        "retime": {
          "description": "Optional speed/time-lapse override; pass null to reset to 1x speed.",
          "anyOf": [
            {
              "type": "object",
              "properties": {
                "speed": {
                  "anyOf": [
                    {
                      "type": "string",
                      "const": "fit"
                    },
                    {
                      "type": "number",
                      "exclusiveMinimum": 1,
                      "maximum": 1000
                    }
                  ]
                },
                "rampIn": {
                  "type": "number",
                  "minimum": 0,
                  "maximum": 10
                },
                "rampOut": {
                  "type": "number",
                  "minimum": 0,
                  "maximum": 10
                }
              },
              "required": [
                "speed"
              ],
              "additionalProperties": false
            },
            {
              "type": "null"
            }
          ]
        },
        "look": {
          "description": "Optional framing, transition, or zoom keyframes; pass null to clear.",
          "anyOf": [
            {
              "type": "object",
              "properties": {
                "in": {
                  "type": "string",
                  "enum": [
                    "fade",
                    "zoom",
                    "slide",
                    "cut"
                  ]
                },
                "out": {
                  "type": "string",
                  "enum": [
                    "fade",
                    "zoom",
                    "slide",
                    "cut"
                  ]
                },
                "frame": {
                  "type": "string",
                  "enum": [
                    "full",
                    "card"
                  ]
                },
                "zoom": {
                  "anyOf": [
                    {
                      "minItems": 1,
                      "maxItems": 24,
                      "type": "array",
                      "items": {
                        "type": "object",
                        "properties": {
                          "t": {
                            "type": "number",
                            "minimum": 0
                          },
                          "scale": {
                            "type": "number",
                            "minimum": 1,
                            "maximum": 8
                          },
                          "x": {
                            "type": "number",
                            "minimum": 0,
                            "maximum": 1920
                          },
                          "y": {
                            "type": "number",
                            "minimum": 0,
                            "maximum": 1080
                          },
                          "ease": {
                            "type": "string",
                            "enum": [
                              "inOut",
                              "linear",
                              "in",
                              "out"
                            ]
                          }
                        },
                        "required": [
                          "t",
                          "scale",
                          "x",
                          "y"
                        ],
                        "additionalProperties": false
                      }
                    },
                    {
                      "type": "null"
                    }
                  ]
                }
              },
              "additionalProperties": false
            },
            {
              "type": "null"
            }
          ]
        },
        "expectedEditVersion": {
          "description": "Optional compare-and-swap editVersion from editor_get_timeline; returns 409 conflict if stale.",
          "type": "integer",
          "exclusiveMinimum": 0,
          "maximum": 9007199254740991
        }
      },
      "required": [
        "sessionId",
        "oid"
      ]
    },
    "outputSchema": {
      "type": "object",
      "required": [
        "data",
        "meta"
      ],
      "properties": {
        "data": {
          "type": "object",
          "properties": {
            "placement": {
              "type": "object",
              "properties": {
                "oid": {
                  "type": "string"
                },
                "src": {
                  "type": "string"
                },
                "anchor": {
                  "type": "number"
                },
                "len": {
                  "type": "number"
                },
                "at": {
                  "type": "number"
                },
                "audio": {
                  "type": "string"
                },
                "mode": {
                  "type": "string"
                },
                "behind": {
                  "type": "boolean"
                },
                "retime": {
                  "type": "object",
                  "properties": {
                    "speed": {
                      "anyOf": [
                        {
                          "type": "string",
                          "const": "fit"
                        },
                        {
                          "type": "number",
                          "exclusiveMinimum": 1,
                          "maximum": 1000
                        }
                      ]
                    },
                    "rampIn": {
                      "type": "number",
                      "minimum": 0,
                      "maximum": 10
                    },
                    "rampOut": {
                      "type": "number",
                      "minimum": 0,
                      "maximum": 10
                    }
                  },
                  "required": [
                    "speed"
                  ],
                  "additionalProperties": false
                },
                "look": {
                  "type": "object",
                  "properties": {
                    "in": {
                      "type": "string",
                      "enum": [
                        "fade",
                        "zoom",
                        "slide",
                        "cut"
                      ]
                    },
                    "out": {
                      "type": "string",
                      "enum": [
                        "fade",
                        "zoom",
                        "slide",
                        "cut"
                      ]
                    },
                    "frame": {
                      "type": "string",
                      "enum": [
                        "full",
                        "card"
                      ]
                    },
                    "zoom": {
                      "anyOf": [
                        {
                          "minItems": 1,
                          "maxItems": 24,
                          "type": "array",
                          "items": {
                            "type": "object",
                            "properties": {
                              "t": {
                                "type": "number",
                                "minimum": 0
                              },
                              "scale": {
                                "type": "number",
                                "minimum": 1,
                                "maximum": 8
                              },
                              "x": {
                                "type": "number",
                                "minimum": 0,
                                "maximum": 1920
                              },
                              "y": {
                                "type": "number",
                                "minimum": 0,
                                "maximum": 1080
                              },
                              "ease": {
                                "type": "string",
                                "enum": [
                                  "inOut",
                                  "linear",
                                  "in",
                                  "out"
                                ]
                              }
                            },
                            "required": [
                              "t",
                              "scale",
                              "x",
                              "y"
                            ],
                            "additionalProperties": false
                          }
                        },
                        {
                          "type": "null"
                        }
                      ]
                    }
                  },
                  "additionalProperties": false
                },
                "startSeconds": {
                  "type": "number"
                }
              },
              "required": [
                "oid",
                "src",
                "anchor",
                "len"
              ],
              "additionalProperties": false
            },
            "editVersion": {
              "type": "integer",
              "minimum": -9007199254740991,
              "maximum": 9007199254740991
            },
            "editUrl": {
              "anyOf": [
                {
                  "type": "string",
                  "format": "uri"
                },
                {
                  "type": "null"
                }
              ]
            }
          },
          "required": [
            "placement",
            "editVersion",
            "editUrl"
          ],
          "additionalProperties": false
        },
        "meta": {
          "type": "object",
          "description": "Request tracking and credit billing metadata.",
          "required": [
            "requestId",
            "creditsCharged",
            "creditsRemaining"
          ],
          "properties": {
            "requestId": {
              "type": "string",
              "description": "Unique server request ID for tracing."
            },
            "creditsCharged": {
              "type": "integer",
              "description": "Credits deducted by this call (0 on free or waived calls)."
            },
            "creditsRemaining": {
              "type": [
                "integer",
                "null"
              ],
              "description": "Organization credits remaining after this call."
            },
            "replayed": {
              "type": "boolean",
              "description": "True when served from an idempotent replay cache."
            }
          }
        }
      }
    },
    "annotations": {
      "title": "Editor Update Placement",
      "readOnlyHint": false,
      "destructiveHint": false,
      "idempotentHint": false,
      "openWorldHint": true
    }
  },
  {
    "name": "editor_remove_placement",
    "category": "editor",
    "restMethod": "POST",
    "restPath": "/editor/placements/remove",
    "scope": "editor:write",
    "mode": "sync",
    "description": "Remove placement oid from an editor timeline while keeping the underlying uploaded asset available in the session (destructive timeline edit). Use editor_remove_placement to delete a placement, editor_update_placement to move/trim it instead, and editor_undo_vfx to revert agent VFX edits. Returns removed { oid, assetId }, incremented editVersion (409 on stale expectedEditVersion), and editUrl. Costs 0 credits.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "sessionId": {
          "type": "string",
          "minLength": 1,
          "description": "Editor sessionId owning the placement."
        },
        "oid": {
          "type": "string",
          "minLength": 1,
          "maxLength": 100,
          "description": "Placement oid from editor_get_timeline to remove from the timeline."
        },
        "expectedEditVersion": {
          "description": "Optional compare-and-swap editVersion from editor_get_timeline; returns 409 conflict if the timeline changed concurrently.",
          "type": "integer",
          "exclusiveMinimum": 0,
          "maximum": 9007199254740991
        }
      },
      "required": [
        "sessionId",
        "oid"
      ]
    },
    "outputSchema": {
      "type": "object",
      "required": [
        "data",
        "meta"
      ],
      "properties": {
        "data": {
          "type": "object",
          "properties": {
            "removed": {
              "type": "object",
              "properties": {
                "oid": {
                  "type": "string"
                },
                "assetId": {
                  "type": "string"
                }
              },
              "required": [
                "oid",
                "assetId"
              ],
              "additionalProperties": false
            },
            "editVersion": {
              "type": "integer",
              "minimum": -9007199254740991,
              "maximum": 9007199254740991
            },
            "editUrl": {
              "anyOf": [
                {
                  "type": "string",
                  "format": "uri"
                },
                {
                  "type": "null"
                }
              ]
            }
          },
          "required": [
            "removed",
            "editVersion",
            "editUrl"
          ],
          "additionalProperties": false
        },
        "meta": {
          "type": "object",
          "description": "Request tracking and credit billing metadata.",
          "required": [
            "requestId",
            "creditsCharged",
            "creditsRemaining"
          ],
          "properties": {
            "requestId": {
              "type": "string",
              "description": "Unique server request ID for tracing."
            },
            "creditsCharged": {
              "type": "integer",
              "description": "Credits deducted by this call (0 on free or waived calls)."
            },
            "creditsRemaining": {
              "type": [
                "integer",
                "null"
              ],
              "description": "Organization credits remaining after this call."
            },
            "replayed": {
              "type": "boolean",
              "description": "True when served from an idempotent replay cache."
            }
          }
        }
      }
    },
    "annotations": {
      "title": "Editor Remove Placement",
      "readOnlyHint": false,
      "destructiveHint": true,
      "idempotentHint": false,
      "openWorldHint": true
    }
  },
  {
    "name": "editor_cut",
    "category": "editor",
    "restMethod": "POST",
    "restPath": "/editor/cut",
    "scope": "editor:write",
    "mode": "sync",
    "description": "Cut provable dead-air silence ranges on the display clock from the main track (destructive, non-idempotent; refuses to cut spoken words and returns 409 on stale editVersion). Call editor_get_timeline with pauses first to discover exact silence ranges; use editor_remove_placement or editor_update_placement for B-roll clips instead. Returns incremented editVersion, removed tuples, removedSeconds, and editUrl. Costs 0 credits.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "sessionId": {
          "type": "string",
          "minLength": 1,
          "description": "READY editor sessionId whose main track silence ranges should be cut."
        },
        "editVersion": {
          "type": "integer",
          "exclusiveMinimum": 0,
          "maximum": 9007199254740991,
          "description": "Required current editVersion from editor_get_timeline for compare-and-swap safety (returns 409 conflict if stale)."
        },
        "remove": {
          "minItems": 1,
          "maxItems": 50,
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "fromSeconds": {
                "type": "number",
                "minimum": 0,
                "description": "Start of the dead-air silence range on the display clock in seconds."
              },
              "toSeconds": {
                "type": "number",
                "minimum": 0,
                "description": "End of the dead-air silence range on the display clock in seconds (must exceed fromSeconds)."
              }
            },
            "required": [
              "fromSeconds",
              "toSeconds"
            ],
            "additionalProperties": false
          },
          "description": "1 to 50 non-spoken silence ranges (e.g. from editor_get_timeline pauses) to excise from the main track."
        }
      },
      "required": [
        "sessionId",
        "editVersion",
        "remove"
      ]
    },
    "outputSchema": {
      "type": "object",
      "required": [
        "data",
        "meta"
      ],
      "properties": {
        "data": {
          "type": "object",
          "properties": {
            "editVersion": {
              "type": "integer",
              "minimum": -9007199254740991,
              "maximum": 9007199254740991
            },
            "removed": {
              "type": "array",
              "items": {
                "type": "array",
                "prefixItems": [
                  {
                    "type": "number"
                  },
                  {
                    "type": "number"
                  }
                ],
                "items": false,
                "minItems": 2,
                "maxItems": 2
              }
            },
            "removedSeconds": {
              "type": "number"
            },
            "editUrl": {
              "anyOf": [
                {
                  "type": "string",
                  "format": "uri"
                },
                {
                  "type": "null"
                }
              ]
            }
          },
          "required": [
            "editVersion",
            "removed",
            "removedSeconds",
            "editUrl"
          ],
          "additionalProperties": false
        },
        "meta": {
          "type": "object",
          "description": "Request tracking and credit billing metadata.",
          "required": [
            "requestId",
            "creditsCharged",
            "creditsRemaining"
          ],
          "properties": {
            "requestId": {
              "type": "string",
              "description": "Unique server request ID for tracing."
            },
            "creditsCharged": {
              "type": "integer",
              "description": "Credits deducted by this call (0 on free or waived calls)."
            },
            "creditsRemaining": {
              "type": [
                "integer",
                "null"
              ],
              "description": "Organization credits remaining after this call."
            },
            "replayed": {
              "type": "boolean",
              "description": "True when served from an idempotent replay cache."
            }
          }
        }
      }
    },
    "annotations": {
      "title": "Editor Cut",
      "readOnlyHint": false,
      "destructiveHint": true,
      "idempotentHint": false,
      "openWorldHint": true
    }
  },
  {
    "name": "editor_inspect_frame",
    "category": "editor",
    "restMethod": "POST",
    "restPath": "/editor/placements/frame",
    "scope": "editor:read",
    "mode": "sync",
    "description": "Render a 1600x900 base64 JPEG proof frame at display timestamp atSeconds for a CLIP, BCAM, or IMAGE placement oid (or \"acam\") overlaid with a 120 px 1920x1080 coordinate grid. Use editor_inspect_frame to pick exact pixel coordinates before setting zoom keyframes in editor_update_placement, or to verify framing; use editor_get_timeline for timeline metadata and editor_validate_vfx for HTML overlay proofs. Read-only; costs 0 credits.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "sessionId": {
          "type": "string",
          "minLength": 1,
          "description": "READY editor sessionId from editor_open_session or editor_get_timeline."
        },
        "oid": {
          "type": "string",
          "minLength": 1,
          "maxLength": 100,
          "description": "Placement oid (for CLIP, BCAM, or IMAGE from editor_get_timeline) or \"acam\" for the main A-cam track."
        },
        "atSeconds": {
          "type": "number",
          "minimum": 0,
          "description": "Display-clock timestamp in seconds to sample (clamped to the placement bounds)."
        }
      },
      "required": [
        "sessionId",
        "oid",
        "atSeconds"
      ]
    },
    "outputSchema": {
      "type": "object",
      "required": [
        "data",
        "meta"
      ],
      "properties": {
        "data": {
          "type": "object",
          "properties": {
            "oid": {
              "type": "string"
            },
            "assetId": {
              "type": "string"
            },
            "name": {
              "type": "string"
            },
            "displaySeconds": {
              "type": "number"
            },
            "placementSeconds": {
              "type": "number"
            },
            "clipSeconds": {
              "type": [
                "number",
                "null"
              ]
            },
            "canvas": {
              "type": "object",
              "properties": {
                "width": {
                  "type": "integer",
                  "minimum": -9007199254740991,
                  "maximum": 9007199254740991
                },
                "height": {
                  "type": "integer",
                  "minimum": -9007199254740991,
                  "maximum": 9007199254740991
                }
              },
              "required": [
                "width",
                "height"
              ],
              "additionalProperties": false
            },
            "outputSize": {
              "type": "object",
              "properties": {
                "width": {
                  "type": "integer",
                  "minimum": -9007199254740991,
                  "maximum": 9007199254740991
                },
                "height": {
                  "type": "integer",
                  "minimum": -9007199254740991,
                  "maximum": 9007199254740991
                }
              },
              "required": [
                "width",
                "height"
              ],
              "additionalProperties": false
            },
            "gridPx": {
              "type": "integer",
              "minimum": -9007199254740991,
              "maximum": 9007199254740991
            },
            "image": {
              "type": "object",
              "properties": {
                "base64": {
                  "type": "string"
                },
                "mediaType": {
                  "type": "string",
                  "const": "image/jpeg"
                }
              },
              "required": [
                "base64",
                "mediaType"
              ],
              "additionalProperties": false
            }
          },
          "required": [
            "oid",
            "assetId",
            "name",
            "displaySeconds",
            "placementSeconds",
            "clipSeconds",
            "canvas",
            "outputSize",
            "gridPx",
            "image"
          ],
          "additionalProperties": false
        },
        "meta": {
          "type": "object",
          "description": "Request tracking and credit billing metadata.",
          "required": [
            "requestId",
            "creditsCharged",
            "creditsRemaining"
          ],
          "properties": {
            "requestId": {
              "type": "string",
              "description": "Unique server request ID for tracing."
            },
            "creditsCharged": {
              "type": "integer",
              "description": "Credits deducted by this call (0 on free or waived calls)."
            },
            "creditsRemaining": {
              "type": [
                "integer",
                "null"
              ],
              "description": "Organization credits remaining after this call."
            },
            "replayed": {
              "type": "boolean",
              "description": "True when served from an idempotent replay cache."
            }
          }
        }
      }
    },
    "annotations": {
      "title": "Editor Inspect Frame",
      "readOnlyHint": true,
      "destructiveHint": false,
      "idempotentHint": true,
      "openWorldHint": true
    }
  },
  {
    "name": "editor_validate_vfx",
    "category": "editor",
    "restMethod": "POST",
    "restPath": "/editor/vfx/validate",
    "scope": "editor:write",
    "mode": "sync",
    "description": "Dry-run validate a custom HyperFrames HTML overlay on the GPU browser validator with strict CSP and source-policy checks without mutating the timeline. Use editor_validate_vfx to iterate on custom HTML cheaply before calling editor_add_vfx to save and place it (editor_add_vfx runs validation automatically). Returns ok, status, blocking issues, findings, and proof frames. Costs 1 credit (0 credits if the validator is unavailable).",
    "inputSchema": {
      "type": "object",
      "properties": {
        "name": {
          "type": "string",
          "minLength": 1,
          "maxLength": 200,
          "description": "Human-readable VFX asset label (1-200 chars)."
        },
        "html": {
          "type": "string",
          "minLength": 1,
          "maxLength": 2000000,
          "description": "Self-contained HyperFrames HTML document (strict CSP: no external scripts/network loads; reference uploaded files via assets[])."
        },
        "durationSeconds": {
          "type": "number",
          "exclusiveMinimum": 0,
          "maximum": 600,
          "description": "Duration of the motion graphic in seconds (up to 600)."
        },
        "alpha": {
          "type": "boolean",
          "description": "True for transparent overlay composited over video; false for opaque full-frame graphic/slide."
        },
        "theme": {
          "description": "Optional visual authoring theme preset identifier.",
          "type": "string",
          "enum": [
            "hitfactor-v1",
            "cobalt-glass-v1",
            "obsidian-blue-v1",
            "paper-v1",
            "electric-bold-v1",
            "dotgrid-classic-v1",
            "studio-dark-v1"
          ]
        },
        "brand": {
          "description": "Optional brand-kit binding metadata for styled overlays; pass null to omit.",
          "anyOf": [
            {
              "type": "object",
              "properties": {
                "kitVersion": {
                  "type": "integer",
                  "exclusiveMinimum": 0,
                  "maximum": 9007199254740991,
                  "description": "Brand kit version number to bind to this VFX composition."
                },
                "formatId": {
                  "type": "string",
                  "minLength": 1,
                  "maxLength": 120,
                  "pattern": "^[a-z0-9]+(?:-[a-z0-9]+)*$",
                  "description": "Kebab-case brand format identifier (e.g. \"lower-third-accent\")."
                }
              },
              "required": [
                "kitVersion",
                "formatId"
              ],
              "additionalProperties": false
            },
            {
              "type": "null"
            }
          ]
        },
        "sourcePrompt": {
          "description": "Optional authoring prompt or brief stored as provenance metadata.",
          "type": "string",
          "maxLength": 20000
        },
        "assets": {
          "description": "Up to 20 session-owned uploaded assets referenced by the HTML; validated against strict CSP/source policy.",
          "maxItems": 20,
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "id": {
                "type": "string",
                "minLength": 1,
                "maxLength": 120
              },
              "kind": {
                "type": "string",
                "enum": [
                  "image",
                  "logo",
                  "video",
                  "lottie",
                  "font",
                  "other"
                ]
              },
              "requestedName": {
                "type": "string",
                "minLength": 1,
                "maxLength": 300
              },
              "matchedName": {
                "type": "string",
                "minLength": 1,
                "maxLength": 300
              },
              "matchedDomain": {
                "type": "string",
                "minLength": 1,
                "maxLength": 253
              },
              "url": {
                "type": "string",
                "format": "uri"
              },
              "contentSha256": {
                "type": "string",
                "pattern": "^[a-f0-9]{64}$"
              },
              "contentType": {
                "type": "string",
                "minLength": 1,
                "maxLength": 120
              },
              "width": {
                "type": "integer",
                "exclusiveMinimum": 0,
                "maximum": 9007199254740991
              },
              "height": {
                "type": "integer",
                "exclusiveMinimum": 0,
                "maximum": 9007199254740991
              }
            },
            "required": [
              "id",
              "kind",
              "requestedName",
              "url"
            ]
          }
        },
        "sessionId": {
          "type": "string",
          "minLength": 1,
          "description": "Editor sessionId used to resolve referenced assets and composite optional timeline preview frames."
        },
        "startSeconds": {
          "description": "Optional display-clock timestamp in seconds to composite proof frames over the live session video.",
          "type": "number",
          "minimum": 0
        }
      },
      "required": [
        "name",
        "html",
        "durationSeconds",
        "alpha",
        "sessionId"
      ]
    },
    "outputSchema": {
      "type": "object",
      "required": [
        "data",
        "meta"
      ],
      "properties": {
        "data": {
          "type": "object",
          "properties": {
            "ok": {
              "type": "boolean"
            },
            "status": {
              "type": "string"
            },
            "blocking": {
              "type": "array",
              "items": {}
            },
            "findings": {
              "type": "array",
              "items": {}
            },
            "frames": {
              "type": "array",
              "items": {
                "type": "object",
                "properties": {
                  "timeSeconds": {
                    "type": [
                      "number",
                      "null"
                    ]
                  },
                  "mediaType": {
                    "type": "string"
                  },
                  "base64": {
                    "type": "string"
                  }
                },
                "required": [
                  "timeSeconds",
                  "mediaType",
                  "base64"
                ],
                "additionalProperties": false
              }
            },
            "motionFrames": {
              "type": "array",
              "items": {}
            }
          },
          "required": [
            "ok",
            "status",
            "blocking",
            "findings",
            "frames",
            "motionFrames"
          ],
          "additionalProperties": false
        },
        "meta": {
          "type": "object",
          "description": "Request tracking and credit billing metadata.",
          "required": [
            "requestId",
            "creditsCharged",
            "creditsRemaining"
          ],
          "properties": {
            "requestId": {
              "type": "string",
              "description": "Unique server request ID for tracing."
            },
            "creditsCharged": {
              "type": "integer",
              "description": "Credits deducted by this call (0 on free or waived calls)."
            },
            "creditsRemaining": {
              "type": [
                "integer",
                "null"
              ],
              "description": "Organization credits remaining after this call."
            },
            "replayed": {
              "type": "boolean",
              "description": "True when served from an idempotent replay cache."
            }
          }
        }
      }
    },
    "annotations": {
      "title": "Editor Validate VFX",
      "readOnlyHint": false,
      "destructiveHint": false,
      "idempotentHint": false,
      "openWorldHint": true
    }
  },
  {
    "name": "editor_add_vfx",
    "category": "editor",
    "restMethod": "POST",
    "restPath": "/editor/vfx/add",
    "scope": "editor:write",
    "mode": "sync",
    "description": "Validate, save or replace a HyperFrames VFX asset (either custom html or catalogEntryName), queue its render, and optionally place it onto the timeline atomically. Use editor_validate_vfx first to dry-run custom HTML for 1 credit, editor_place_asset for uploaded video/image clips, editor_asset_status to track render readiness, and editor_undo_vfx to revert. Returns ok, asset, placement, incremented editVersion, findings, proof frames, and editUrl. Costs 5 credits (0 on policy refusal or idempotent assetId replay; 1 if browser validation fails).",
    "inputSchema": {
      "type": "object",
      "properties": {
        "sessionId": {
          "type": "string",
          "minLength": 1,
          "description": "READY editor sessionId where the VFX asset will be created and optionally placed."
        },
        "name": {
          "description": "Required for custom HTML mode: human-readable VFX label (1-200 chars).",
          "type": "string",
          "minLength": 1,
          "maxLength": 200
        },
        "html": {
          "description": "Custom HyperFrames HTML document (mutually exclusive with catalogEntryName; requires name, durationSeconds, and alpha).",
          "type": "string",
          "minLength": 1,
          "maxLength": 2000000
        },
        "durationSeconds": {
          "description": "Duration in seconds (required for custom HTML up to 600s; optional override up to 120s for catalog entries).",
          "type": "number",
          "exclusiveMinimum": 0,
          "maximum": 600
        },
        "alpha": {
          "description": "Required for custom HTML: true for transparent overlay over video, false for opaque full-frame graphic.",
          "type": "boolean"
        },
        "theme": {
          "description": "Optional visual authoring theme preset ID for custom HTML.",
          "type": "string",
          "enum": [
            "hitfactor-v1",
            "cobalt-glass-v1",
            "obsidian-blue-v1",
            "paper-v1",
            "electric-bold-v1",
            "dotgrid-classic-v1",
            "studio-dark-v1"
          ]
        },
        "brand": {
          "description": "Optional brand-kit binding metadata for styled overlays; pass null to omit.",
          "anyOf": [
            {
              "type": "object",
              "properties": {
                "kitVersion": {
                  "type": "integer",
                  "exclusiveMinimum": 0,
                  "maximum": 9007199254740991,
                  "description": "Brand kit version number to bind to this VFX composition."
                },
                "formatId": {
                  "type": "string",
                  "minLength": 1,
                  "maxLength": 120,
                  "pattern": "^[a-z0-9]+(?:-[a-z0-9]+)*$",
                  "description": "Kebab-case brand format identifier (e.g. \"lower-third-accent\")."
                }
              },
              "required": [
                "kitVersion",
                "formatId"
              ],
              "additionalProperties": false
            },
            {
              "type": "null"
            }
          ]
        },
        "sourcePrompt": {
          "description": "Optional authoring prompt stored as provenance metadata.",
          "type": "string",
          "maxLength": 20000
        },
        "assets": {
          "description": "Up to 20 session-owned uploaded assets referenced by custom HTML.",
          "maxItems": 20,
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "id": {
                "type": "string",
                "minLength": 1,
                "maxLength": 120
              },
              "kind": {
                "type": "string",
                "enum": [
                  "image",
                  "logo",
                  "video",
                  "lottie",
                  "font",
                  "other"
                ]
              },
              "requestedName": {
                "type": "string",
                "minLength": 1,
                "maxLength": 300
              },
              "matchedName": {
                "type": "string",
                "minLength": 1,
                "maxLength": 300
              },
              "matchedDomain": {
                "type": "string",
                "minLength": 1,
                "maxLength": 253
              },
              "url": {
                "type": "string",
                "format": "uri"
              },
              "contentSha256": {
                "type": "string",
                "pattern": "^[a-f0-9]{64}$"
              },
              "contentType": {
                "type": "string",
                "minLength": 1,
                "maxLength": 120
              },
              "width": {
                "type": "integer",
                "exclusiveMinimum": 0,
                "maximum": 9007199254740991
              },
              "height": {
                "type": "integer",
                "exclusiveMinimum": 0,
                "maximum": 9007199254740991
              }
            },
            "required": [
              "id",
              "kind",
              "requestedName",
              "url"
            ]
          }
        },
        "catalogEntryName": {
          "description": "Built-in HyperFrames catalog template name (mutually exclusive with custom html).",
          "type": "string",
          "minLength": 1,
          "maxLength": 200
        },
        "catalogValues": {
          "description": "Optional template parameter key-value overrides used with catalogEntryName.",
          "type": "object",
          "propertyNames": {
            "type": "string",
            "maxLength": 100
          },
          "additionalProperties": {
            "anyOf": [
              {
                "type": "string",
                "maxLength": 2000
              },
              {
                "type": "number"
              },
              {
                "type": "boolean"
              }
            ]
          }
        },
        "assetId": {
          "description": "Optional client-generated idempotency assetId for safe retries (mutually exclusive with replaceAssetId).",
          "type": "string",
          "pattern": "^edasset_[0-9a-z]{26}$"
        },
        "replaceAssetId": {
          "description": "Optional existing VFX assetId to replace in place across its current placements (mutually exclusive with assetId).",
          "type": "string",
          "minLength": 1,
          "maxLength": 100
        },
        "place": {
          "description": "Optional atomic timeline placement object (mutually exclusive with top-level startSeconds).",
          "type": "object",
          "properties": {
            "startSeconds": {
              "type": "number",
              "minimum": 0,
              "description": "Display-clock start time in seconds to place the VFX on the timeline."
            },
            "behind": {
              "description": "When true, composites the VFX behind the segmented presenter foreground mask.",
              "type": "boolean"
            }
          },
          "required": [
            "startSeconds"
          ],
          "additionalProperties": false
        },
        "startSeconds": {
          "description": "Shorthand display-clock start time in seconds to place immediately (mutually exclusive with place).",
          "type": "number",
          "minimum": 0
        },
        "behind": {
          "description": "Shorthand with startSeconds: true to composite behind the presenter foreground mask.",
          "type": "boolean"
        }
      },
      "required": [
        "sessionId"
      ]
    },
    "outputSchema": {
      "type": "object",
      "required": [
        "data",
        "meta"
      ],
      "properties": {
        "data": {
          "type": "object",
          "properties": {
            "ok": {
              "type": "boolean"
            },
            "blocking": {
              "type": "array",
              "items": {}
            },
            "asset": {
              "type": "object",
              "propertyNames": {
                "type": "string"
              },
              "additionalProperties": {}
            },
            "placement": {
              "anyOf": [
                {
                  "type": "object",
                  "propertyNames": {
                    "type": "string"
                  },
                  "additionalProperties": {}
                },
                {
                  "type": "null"
                }
              ]
            },
            "placements": {
              "type": "array",
              "items": {
                "type": "object",
                "properties": {
                  "oid": {
                    "type": "string"
                  },
                  "len": {
                    "type": "number"
                  },
                  "resized": {
                    "type": "boolean"
                  },
                  "userLength": {
                    "type": "boolean"
                  }
                },
                "required": [
                  "oid",
                  "len",
                  "resized",
                  "userLength"
                ],
                "additionalProperties": false
              }
            },
            "editVersion": {
              "type": "integer",
              "minimum": -9007199254740991,
              "maximum": 9007199254740991
            },
            "status": {
              "type": "string"
            },
            "findings": {
              "type": "array",
              "items": {}
            },
            "frames": {
              "type": "array",
              "items": {}
            },
            "motionFrames": {
              "type": "array",
              "items": {}
            },
            "editUrl": {
              "anyOf": [
                {
                  "type": "string",
                  "format": "uri"
                },
                {
                  "type": "null"
                }
              ]
            },
            "replayed": {
              "type": "boolean"
            }
          },
          "required": [
            "ok",
            "blocking",
            "asset",
            "placement",
            "editVersion",
            "status",
            "findings",
            "frames",
            "motionFrames",
            "editUrl",
            "replayed"
          ],
          "additionalProperties": false
        },
        "meta": {
          "type": "object",
          "description": "Request tracking and credit billing metadata.",
          "required": [
            "requestId",
            "creditsCharged",
            "creditsRemaining"
          ],
          "properties": {
            "requestId": {
              "type": "string",
              "description": "Unique server request ID for tracing."
            },
            "creditsCharged": {
              "type": "integer",
              "description": "Credits deducted by this call (0 on free or waived calls)."
            },
            "creditsRemaining": {
              "type": [
                "integer",
                "null"
              ],
              "description": "Organization credits remaining after this call."
            },
            "replayed": {
              "type": "boolean",
              "description": "True when served from an idempotent replay cache."
            }
          }
        }
      }
    },
    "annotations": {
      "title": "Editor Add VFX",
      "readOnlyHint": false,
      "destructiveHint": false,
      "idempotentHint": false,
      "openWorldHint": true
    }
  },
  {
    "name": "editor_undo_vfx",
    "category": "editor",
    "restMethod": "POST",
    "restPath": "/editor/vfx/undo",
    "scope": "editor:write",
    "mode": "sync",
    "description": "Revert the latest agent VFX or placement change in sessionId (optionally narrowed by assetId OR placementOid, never both). Use editor_undo_vfx to roll back an editor_add_vfx change and editor_remove_placement to delete a regular clip placement. Returns undone change list, incremented editVersion, and editUrl; returns 409 conflict if a later edit modified the target or an agent run is active. Costs 0 credits.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "sessionId": {
          "type": "string",
          "minLength": 1,
          "description": "Editor sessionId whose agent VFX/placement edit should be reverted."
        },
        "assetId": {
          "description": "Optional VFX assetId to narrow undo to the latest change touching that asset (mutually exclusive with placementOid; omit both to undo the latest agent change).",
          "type": "string",
          "minLength": 1,
          "maxLength": 100
        },
        "placementOid": {
          "description": "Optional placement oid to narrow undo to the latest change touching that placement (mutually exclusive with assetId).",
          "type": "string",
          "minLength": 1,
          "maxLength": 100
        }
      },
      "required": [
        "sessionId"
      ]
    },
    "outputSchema": {
      "type": "object",
      "required": [
        "data",
        "meta"
      ],
      "properties": {
        "data": {
          "type": "object",
          "properties": {
            "undone": {
              "type": "array",
              "items": {
                "type": "object",
                "properties": {
                  "id": {
                    "type": "string"
                  },
                  "op": {
                    "type": "string"
                  },
                  "assetId": {
                    "type": "string"
                  }
                },
                "required": [
                  "id",
                  "op",
                  "assetId"
                ],
                "additionalProperties": false
              }
            },
            "editVersion": {
              "type": "integer",
              "minimum": -9007199254740991,
              "maximum": 9007199254740991
            },
            "editUrl": {
              "anyOf": [
                {
                  "type": "string",
                  "format": "uri"
                },
                {
                  "type": "null"
                }
              ]
            }
          },
          "required": [
            "undone",
            "editVersion",
            "editUrl"
          ],
          "additionalProperties": false
        },
        "meta": {
          "type": "object",
          "description": "Request tracking and credit billing metadata.",
          "required": [
            "requestId",
            "creditsCharged",
            "creditsRemaining"
          ],
          "properties": {
            "requestId": {
              "type": "string",
              "description": "Unique server request ID for tracing."
            },
            "creditsCharged": {
              "type": "integer",
              "description": "Credits deducted by this call (0 on free or waived calls)."
            },
            "creditsRemaining": {
              "type": [
                "integer",
                "null"
              ],
              "description": "Organization credits remaining after this call."
            },
            "replayed": {
              "type": "boolean",
              "description": "True when served from an idempotent replay cache."
            }
          }
        }
      }
    },
    "annotations": {
      "title": "Editor Undo VFX",
      "readOnlyHint": false,
      "destructiveHint": true,
      "idempotentHint": false,
      "openWorldHint": true
    }
  },
  {
    "name": "editor_list_review_notes",
    "category": "editor",
    "restMethod": "GET",
    "restPath": "/editor/review-notes",
    "scope": "editor:read",
    "mode": "sync",
    "description": "List open top-level human reviewer comments on exports of sessionId mapped onto the current display timeline clock, with thread replies. Call editor_list_review_notes to get commentId and displaySeconds before editing or calling editor_reply_review_note; use editor_get_timeline for transcript and placements. Read-only; costs 0 credits.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "sessionId": {
          "type": "string",
          "minLength": 1,
          "description": "Editor sessionId from editor_list_projects or editor_open_session."
        }
      },
      "required": [
        "sessionId"
      ]
    },
    "outputSchema": {
      "type": "object",
      "required": [
        "data",
        "meta"
      ],
      "properties": {
        "data": {
          "type": "object",
          "properties": {
            "notes": {
              "type": "array",
              "items": {
                "type": "object",
                "properties": {
                  "id": {
                    "type": "string"
                  },
                  "body": {
                    "type": "string"
                  },
                  "exportAssetId": {
                    "type": [
                      "string",
                      "null"
                    ]
                  },
                  "exportSeconds": {
                    "type": [
                      "number",
                      "null"
                    ]
                  },
                  "exportEndSeconds": {
                    "type": [
                      "number",
                      "null"
                    ]
                  },
                  "displaySeconds": {
                    "type": [
                      "number",
                      "null"
                    ]
                  },
                  "inCut": {
                    "type": [
                      "boolean",
                      "null"
                    ]
                  },
                  "replies": {
                    "type": "array",
                    "items": {
                      "type": "object",
                      "properties": {
                        "body": {
                          "type": "string"
                        },
                        "createdAt": {
                          "type": "string"
                        }
                      },
                      "required": [
                        "body",
                        "createdAt"
                      ],
                      "additionalProperties": false
                    }
                  }
                },
                "required": [
                  "id",
                  "body",
                  "exportAssetId",
                  "exportSeconds",
                  "exportEndSeconds",
                  "displaySeconds",
                  "inCut",
                  "replies"
                ],
                "additionalProperties": false
              }
            },
            "editUrl": {
              "anyOf": [
                {
                  "type": "string",
                  "format": "uri"
                },
                {
                  "type": "null"
                }
              ]
            }
          },
          "required": [
            "notes",
            "editUrl"
          ],
          "additionalProperties": false
        },
        "meta": {
          "type": "object",
          "description": "Request tracking and credit billing metadata.",
          "required": [
            "requestId",
            "creditsCharged",
            "creditsRemaining"
          ],
          "properties": {
            "requestId": {
              "type": "string",
              "description": "Unique server request ID for tracing."
            },
            "creditsCharged": {
              "type": "integer",
              "description": "Credits deducted by this call (0 on free or waived calls)."
            },
            "creditsRemaining": {
              "type": [
                "integer",
                "null"
              ],
              "description": "Organization credits remaining after this call."
            },
            "replayed": {
              "type": "boolean",
              "description": "True when served from an idempotent replay cache."
            }
          }
        }
      }
    },
    "annotations": {
      "title": "Editor List Review Notes",
      "readOnlyHint": true,
      "destructiveHint": false,
      "idempotentHint": true,
      "openWorldHint": true
    }
  },
  {
    "name": "editor_reply_review_note",
    "category": "editor",
    "restMethod": "POST",
    "restPath": "/editor/review-notes/reply",
    "scope": "editor:write",
    "mode": "sync",
    "description": "Post a reply to and/or resolve (resolve=true) or reopen (resolve=false) a human review note commentId from editor_list_review_notes. Provide reply, resolve, or both; returns commentId, replyId, resolvedAt, and editUrl (404 if commentId is not found). Costs 0 credits.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "sessionId": {
          "type": "string",
          "minLength": 1,
          "description": "Editor sessionId owning the review note thread."
        },
        "commentId": {
          "type": "string",
          "minLength": 1,
          "maxLength": 100,
          "description": "Top-level review commentId from editor_list_review_notes."
        },
        "reply": {
          "description": "Optional reply message body to append to the thread (provide reply, resolve, or both).",
          "type": "string",
          "minLength": 1,
          "maxLength": 5000
        },
        "resolve": {
          "description": "Optional thread resolution toggle: true marks the comment resolved, false reopens it (omit to leave status unchanged).",
          "type": "boolean"
        }
      },
      "required": [
        "sessionId",
        "commentId"
      ]
    },
    "outputSchema": {
      "type": "object",
      "required": [
        "data",
        "meta"
      ],
      "properties": {
        "data": {
          "type": "object",
          "properties": {
            "commentId": {
              "type": "string"
            },
            "replyId": {
              "type": [
                "string",
                "null"
              ]
            },
            "resolvedAt": {
              "type": [
                "string",
                "null"
              ]
            },
            "editUrl": {
              "anyOf": [
                {
                  "type": "string",
                  "format": "uri"
                },
                {
                  "type": "null"
                }
              ]
            }
          },
          "required": [
            "commentId",
            "replyId",
            "resolvedAt",
            "editUrl"
          ],
          "additionalProperties": false
        },
        "meta": {
          "type": "object",
          "description": "Request tracking and credit billing metadata.",
          "required": [
            "requestId",
            "creditsCharged",
            "creditsRemaining"
          ],
          "properties": {
            "requestId": {
              "type": "string",
              "description": "Unique server request ID for tracing."
            },
            "creditsCharged": {
              "type": "integer",
              "description": "Credits deducted by this call (0 on free or waived calls)."
            },
            "creditsRemaining": {
              "type": [
                "integer",
                "null"
              ],
              "description": "Organization credits remaining after this call."
            },
            "replayed": {
              "type": "boolean",
              "description": "True when served from an idempotent replay cache."
            }
          }
        }
      }
    },
    "annotations": {
      "title": "Editor Reply Review Note",
      "readOnlyHint": false,
      "destructiveHint": false,
      "idempotentHint": false,
      "openWorldHint": true
    }
  },
  {
    "name": "editor_export",
    "category": "editor",
    "restMethod": "POST",
    "restPath": "/editor/export",
    "scope": "editor:write",
    "mode": "async",
    "description": "Queue an asynchronous final 1080p MP4 render of a READY editor session (enforces per-org GPU export concurrency). Call editor_export after finishing timeline cuts, placements, and VFX; poll operation_get with the returned operationId (or pass webhookUrl) to receive the signed 24-hour downloadUrl and editUrl. Costs 10 credits (0 credits charged on failure or cancellation).",
    "inputSchema": {
      "type": "object",
      "properties": {
        "sessionId": {
          "type": "string",
          "minLength": 1,
          "description": "READY editor sessionId to render into a final 1080p MP4 export."
        },
        "webhookUrl": {
          "description": "Optional public HTTPS URL for async export completion POST callback; alternatively poll operation_get with the returned operationId.",
          "type": "string",
          "maxLength": 2048,
          "format": "uri"
        }
      },
      "required": [
        "sessionId"
      ]
    },
    "outputSchema": {
      "type": "object",
      "required": [
        "data",
        "meta"
      ],
      "properties": {
        "data": {
          "type": "object",
          "properties": {
            "operationId": {
              "type": "string"
            },
            "status": {
              "type": "string",
              "const": "queued"
            },
            "pollUrl": {
              "type": "string"
            }
          },
          "required": [
            "operationId",
            "status",
            "pollUrl"
          ],
          "additionalProperties": false
        },
        "meta": {
          "type": "object",
          "description": "Request tracking and credit billing metadata.",
          "required": [
            "requestId",
            "creditsCharged",
            "creditsRemaining"
          ],
          "properties": {
            "requestId": {
              "type": "string",
              "description": "Unique server request ID for tracing."
            },
            "creditsCharged": {
              "type": "integer",
              "description": "Credits deducted by this call (0 on free or waived calls)."
            },
            "creditsRemaining": {
              "type": [
                "integer",
                "null"
              ],
              "description": "Organization credits remaining after this call."
            },
            "replayed": {
              "type": "boolean",
              "description": "True when served from an idempotent replay cache."
            }
          }
        }
      }
    },
    "annotations": {
      "title": "Editor Export",
      "readOnlyHint": false,
      "destructiveHint": false,
      "idempotentHint": false,
      "openWorldHint": true
    }
  }
] as const;

export const HITFACTOR_TOOL_MAP: ReadonlyMap<string, HitfactorToolSpec> = new Map(
  HITFACTOR_TOOLS.map((tool) => [tool.name, tool]),
);
