/**
 * Tool definitions for the Hitfactor REST API (https://hitfactorapp.com/api/v1).
 * Each entry binds an MCP tool name, JSON Schema, and safety annotations to its
 * Hitfactor REST endpoint.
 */

export type ToolCategory = "credits" | "research" | "analytics" | "packaging" | "retention" | "scripts" | "editor";

export interface ToolAnnotations {
  readOnlyHint: boolean;
  destructiveHint: boolean;
  idempotentHint: boolean;
  openWorldHint: boolean;
}

export interface HitfactorToolSpec {
  name: string;
  category: ToolCategory;
  restMethod: "GET" | "POST";
  restPath: string;
  scope: string | null;
  mode: "sync" | "async";
  description: string;
  inputSchema: {
    type: "object";
    properties: Record<string, unknown>;
    required?: string[];
    additionalProperties?: boolean;
  };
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
    "description": "Get the credits left for this organization and when each batch expires. Costs 0 credits.",
    "inputSchema": {
      "type": "object",
      "properties": {}
    },
    "annotations": {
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
    "description": "Get the status and result of an async operation. Costs 0 credits.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "operationId": {
          "type": "string",
          "minLength": 1
        }
      },
      "required": [
        "operationId"
      ]
    },
    "annotations": {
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
    "description": "Query Hitfactor global attention map topic demand across YouTube tech channels, filtered by query, time window (d30, d90, d365), and signal stability (distributed vs fragile). Costs 1 credit.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "query": {
          "type": "string",
          "maxLength": 200
        },
        "window": {
          "default": "d30",
          "type": "string",
          "enum": [
            "d30",
            "d90",
            "d365"
          ]
        },
        "stability": {
          "default": "all",
          "type": "string",
          "enum": [
            "all",
            "distributed",
            "fragile"
          ]
        },
        "limit": {
          "default": 20,
          "type": "integer",
          "minimum": 1,
          "maximum": 50
        },
        "onlyChannelNiche": {
          "default": false,
          "type": "boolean"
        }
      }
    },
    "annotations": {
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
    "description": "Read the latest cached Hitfactor Tech Radar snapshot of breakout stories across GitHub, Hacker News, Reddit, X, Hugging Face, and RSS with YouTube coverage counts. Never triggers live external API calls. Costs 1 credit.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "query": {
          "type": "string",
          "maxLength": 200
        },
        "source": {
          "default": "all",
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
          "type": "integer",
          "minimum": 1,
          "maximum": 50
        },
        "maxYoutubeCoverage": {
          "type": "integer",
          "minimum": 0,
          "maximum": 9007199254740991
        },
        "onlyOrgTerritory": {
          "default": false,
          "type": "boolean"
        }
      }
    },
    "annotations": {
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
          "type": "string",
          "minLength": 1,
          "maxLength": 200
        },
        "publishedAfter": {
          "type": "string",
          "minLength": 4,
          "maxLength": 64
        },
        "publishedBefore": {
          "type": "string",
          "minLength": 4,
          "maxLength": 64
        },
        "includeShorts": {
          "default": false,
          "type": "boolean"
        },
        "limit": {
          "default": 15,
          "type": "integer",
          "minimum": 1,
          "maximum": 50
        }
      }
    },
    "annotations": {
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
    "description": "Run a comprehensive channel diagnostic for your connected YouTube channel: growth trajectory, upload cadence, hiatus detection, strongest and weakest content pillars, statistical performance drivers (strengths vs. weaknesses), retention summary, recent same-age video performance, and prioritized recommendations on what to change next. Note: YouTube Analytics data is delayed by up to 48 hours. Costs 0 credits.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "recentVideosLimit": {
          "default": 10,
          "type": "integer",
          "minimum": 1,
          "maximum": 20
        },
        "scope": {
          "default": "organic",
          "type": "string",
          "enum": [
            "organic",
            "all",
            "ads"
          ]
        }
      }
    },
    "annotations": {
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
    "description": "Analyze a single published video on your connected YouTube channel: same-age performance benchmarks (views, impressions, CTR, AVD, APV, 30s and quartile retention vs. previous 5/10 uploads and trailing 6/12 months), Day-30 organic view projection, traffic source breakdown (Browse, Suggested, Search, External, Ads), and steepest mid-video retention drop-offs with spoken transcript lines. Pass videoId, youtubeId, a title query, or latest=true. Note: YouTube Analytics metrics are delayed by up to 48 hours; fresh videos return public views and a delay warning with 0 credits charged. Costs 1 credit when analytics benchmarks are available.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "videoId": {
          "type": "string",
          "minLength": 1,
          "maxLength": 128
        },
        "youtubeId": {
          "type": "string",
          "minLength": 6,
          "maxLength": 32
        },
        "query": {
          "type": "string",
          "minLength": 1,
          "maxLength": 200
        },
        "latest": {
          "type": "boolean"
        },
        "scope": {
          "default": "organic",
          "type": "string",
          "enum": [
            "organic",
            "all",
            "ads"
          ]
        }
      }
    },
    "annotations": {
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
    "description": "Generate YouTube title candidates for a concept, conditioned on the connected channel avatars, Titlegen v4.1-DPO, and study-008 structural levers. Costs 4 credits.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "concept": {
          "type": "string",
          "minLength": 1,
          "maxLength": 2000
        },
        "workingTitle": {
          "type": "string",
          "maxLength": 300
        },
        "targetAudience": {
          "type": "string",
          "maxLength": 500
        },
        "count": {
          "default": 8,
          "type": "integer",
          "minimum": 1,
          "maximum": 15
        },
        "notes": {
          "type": "string",
          "maxLength": 2000
        }
      },
      "required": [
        "concept"
      ]
    },
    "annotations": {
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
    "description": "Generate 30-second-capped, fact-checked spoken YouTube hooks across requested formats using hook-lora-v2 and channel WPM/messaging defaults, with optional reference exemplars. Costs 3 credits.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "title": {
          "type": "string",
          "minLength": 1,
          "maxLength": 300
        },
        "mainIdea": {
          "type": "string",
          "minLength": 1,
          "maxLength": 1500
        },
        "problem": {
          "type": "string",
          "maxLength": 1500
        },
        "payoff": {
          "type": "string",
          "maxLength": 1500
        },
        "proof": {
          "type": "string",
          "maxLength": 2000
        },
        "sections": {
          "maxItems": 20,
          "type": "array",
          "items": {
            "type": "string",
            "minLength": 1,
            "maxLength": 400
          }
        },
        "presenter": {
          "type": "string",
          "maxLength": 200
        },
        "formats": {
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
          "type": "integer",
          "minimum": 60,
          "maximum": 300
        },
        "direction": {
          "type": "string",
          "maxLength": 200
        },
        "includeExemplars": {
          "default": false,
          "type": "boolean"
        }
      },
      "required": [
        "title",
        "mainIdea"
      ]
    },
    "annotations": {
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
    "description": "Analyze the channel's audience retention: which hook signals hold viewers at 30 seconds, the openings that held best, and the steepest mid-video drop-offs with the exact spoken lines. Needs retention curves for at least 5 videos; with fewer, it returns state insufficient_data and charges 0 credits. Costs 1 credit otherwise.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "maxVideos": {
          "type": "integer",
          "minimum": 1,
          "maximum": 25
        }
      }
    },
    "annotations": {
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
    "description": "Critique a hook or script draft against this channel's own retention evidence (hook signals, best openings, steepest drop-offs). Returns risk, issues with suggested rewrites, and a rewritten draft. Runs async: poll the operation or pass webhookUrl. Costs 8 credits; credits are released if the run fails (for example, fewer than 5 videos with retention curves).",
    "inputSchema": {
      "type": "object",
      "properties": {
        "draftType": {
          "type": "string",
          "enum": [
            "hook",
            "script"
          ]
        },
        "title": {
          "type": "string",
          "maxLength": 300
        },
        "text": {
          "type": "string",
          "minLength": 1,
          "maxLength": 30000
        },
        "targetDurationSeconds": {
          "type": "integer",
          "minimum": 5,
          "maximum": 7200
        },
        "webhookUrl": {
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
    "annotations": {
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
    "description": "Generate a blueprint-backed YouTube thumbnail PNG asynchronously using corpus winner blueprints, channel brand context, and optional reference images or presenter headshot. Costs 15 credits.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "title": {
          "type": "string",
          "minLength": 1,
          "maxLength": 300
        },
        "concept": {
          "type": "string",
          "minLength": 1,
          "maxLength": 2000
        },
        "style": {
          "type": "string",
          "minLength": 1,
          "maxLength": 100
        },
        "blueprintId": {
          "type": "string",
          "minLength": 1,
          "maxLength": 100
        },
        "referenceUrls": {
          "maxItems": 3,
          "type": "array",
          "items": {
            "type": "string",
            "maxLength": 2048,
            "format": "uri"
          }
        },
        "headshotUrl": {
          "type": "string",
          "maxLength": 2048,
          "format": "uri"
        },
        "notes": {
          "type": "string",
          "maxLength": 2000
        },
        "webhookUrl": {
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
    "annotations": {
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
    "description": "Generate evidence-grounded YouTube video concepts for the connected channel using published knowledge base facts, cached Tech Radar stories, TopicDemand trends, outlier exemplars, and proven title formats. Async operation; costs 25 credits.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "topicFocus": {
          "type": "string",
          "minLength": 1,
          "maxLength": 300
        },
        "count": {
          "default": 3,
          "type": "integer",
          "minimum": 1,
          "maximum": 5
        },
        "audienceNotes": {
          "type": "string",
          "maxLength": 1500
        },
        "includeRadar": {
          "default": true,
          "type": "boolean"
        },
        "webhookUrl": {
          "type": "string",
          "maxLength": 2048,
          "format": "uri"
        }
      }
    },
    "annotations": {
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
    "description": "Generate a full YouTube script grounded in the connected channel voice, knowledge base, and exemplars, with the rewrite loop capped to 1 pass. Async operation; costs 100 credits.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "title": {
          "type": "string",
          "minLength": 1,
          "maxLength": 300
        },
        "concept": {
          "type": "string",
          "minLength": 1,
          "maxLength": 2000
        },
        "targetWordCount": {
          "description": "Target word count (300-5000, defaults to 1500 when targetDurationMinutes is omitted).",
          "type": "integer",
          "minimum": 300,
          "maximum": 5000
        },
        "targetDurationMinutes": {
          "description": "Target duration in minutes (2-30), converted via channel speaking pace when targetWordCount is omitted.",
          "type": "number",
          "minimum": 2,
          "maximum": 30
        },
        "outline": {
          "type": "string",
          "maxLength": 4000
        },
        "hook": {
          "type": "string",
          "maxLength": 1500
        },
        "presenter": {
          "type": "string",
          "maxLength": 200
        },
        "notes": {
          "type": "string",
          "maxLength": 2000
        },
        "webhookUrl": {
          "type": "string",
          "maxLength": 2048
        }
      },
      "required": [
        "title",
        "concept"
      ]
    },
    "annotations": {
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
    "description": "List recent non-archived video projects for the connected channel with their latest editor session status, editVersion, and canonical /edit deep link. Costs 0 credits.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "limit": {
          "type": "integer",
          "minimum": 1,
          "maximum": 100
        }
      }
    },
    "annotations": {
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
    "description": "Create a new video project in the connected channel and return its projectId and canonical /edit deep link. Pass editMode to open an editor session immediately. Costs 0 credits.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "title": {
          "type": "string",
          "minLength": 1,
          "maxLength": 240
        },
        "editMode": {
          "type": "string",
          "enum": [
            "auto",
            "scripted",
            "freestyle"
          ]
        }
      }
    },
    "annotations": {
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
    "description": "Get or create an editor session for projectId (supports standalone screen/demo sessions with no A-cam or script required) and return sessionId, status, editVersion, and canonical /edit URL. Costs 0 credits.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "projectId": {
          "type": "string",
          "minLength": 1,
          "maxLength": 120
        },
        "editMode": {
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
    "annotations": {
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
    "description": "Validate media type, size, and organization storage quota, create a PENDING editor asset, and issue presigned R2 multipart PUT URLs for direct-to-R2 upload. Save the response to a manifest and stream parts from disk with `npx @hitfactor/cli upload-parts --file <path> --manifest <manifest.json>` (or direct HTTP PUT) so binary bytes stay out of MCP payloads, then pass the returned ETags to editor_upload_complete. Costs 0 credits.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "sessionId": {
          "type": "string",
          "minLength": 1,
          "maxLength": 120
        },
        "projectId": {
          "type": "string",
          "minLength": 1,
          "maxLength": 120
        },
        "role": {
          "default": "clip",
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
          "maxLength": 300
        },
        "size": {
          "type": "integer",
          "exclusiveMinimum": 0,
          "maximum": 9007199254740991
        },
        "contentType": {
          "type": "string",
          "minLength": 1,
          "maxLength": 200
        },
        "durationSeconds": {
          "type": "number",
          "minimum": 0
        },
        "syncToAssetId": {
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
    "annotations": {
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
    "description": "Finalize a direct-to-R2 multipart upload, verify uploaded size against guardrails, mark images READY immediately (0 credits), or enqueue async video transcode/transcription processing (metered at 2 credits/min, min 1; 0 credits charged on failure).",
    "inputSchema": {
      "type": "object",
      "properties": {
        "sessionId": {
          "type": "string",
          "minLength": 1,
          "maxLength": 120
        },
        "assetId": {
          "type": "string",
          "minLength": 1,
          "maxLength": 120
        },
        "uploadId": {
          "type": "string",
          "minLength": 1,
          "maxLength": 500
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
                "maximum": 10000
              },
              "etag": {
                "type": "string",
                "minLength": 1,
                "maxLength": 200
              }
            },
            "required": [
              "partNumber",
              "etag"
            ],
            "additionalProperties": false
          }
        },
        "webhookUrl": {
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
    "annotations": {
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
    "description": "Abort an incomplete direct-to-R2 multipart upload and remove its PENDING editor asset row cleanly. Costs 0 credits.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "sessionId": {
          "type": "string",
          "minLength": 1,
          "maxLength": 120
        },
        "assetId": {
          "type": "string",
          "minLength": 1,
          "maxLength": 120
        },
        "uploadId": {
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
    "annotations": {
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
    "description": "Return processing status (PENDING, PROCESSING, READY, FAILED), duration, dimensions, proxy readiness, and canonical /edit deep link for an editor asset. Costs 0 credits.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "assetId": {
          "type": "string",
          "minLength": 1,
          "maxLength": 120
        },
        "sessionId": {
          "type": "string",
          "minLength": 1,
          "maxLength": 120
        }
      },
      "required": [
        "assetId"
      ]
    },
    "annotations": {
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
    "description": "Read an editor session timeline on the display clock: editVersion, durationSeconds, transcript lines, optional word timestamps and pauses, uploaded assets, timeline placements, VFX assets, and canonical /edit deep link. Costs 0 credits.",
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
    "annotations": {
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
    "description": "Place a READY uploaded CLIP or IMAGE asset onto an editor session timeline at startSeconds as an overlay cutaway or split insert, with optional trim, time-lapse retime, look/zoom keyframes, audio track, and compare-and-swap expectedEditVersion. Costs 0 credits.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "sessionId": {
          "type": "string",
          "minLength": 1
        },
        "assetId": {
          "type": "string",
          "minLength": 1
        },
        "startSeconds": {
          "type": "number",
          "minimum": 0
        },
        "mode": {
          "type": "string",
          "enum": [
            "overlay",
            "split"
          ]
        },
        "lengthSeconds": {
          "type": "number",
          "exclusiveMinimum": 0,
          "maximum": 600
        },
        "clipStartSeconds": {
          "type": "number",
          "minimum": 0
        },
        "retime": {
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
          "type": "string",
          "enum": [
            "A",
            "B"
          ]
        },
        "expectedEditVersion": {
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
    "annotations": {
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
    "description": "Move, trim, switch mode/audio, set time-lapse retime, or update look transitions and zoom keyframes on an existing timeline placement oid. Supports compare-and-swap expectedEditVersion. Costs 0 credits.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "sessionId": {
          "type": "string",
          "minLength": 1
        },
        "oid": {
          "type": "string",
          "minLength": 1,
          "maxLength": 100
        },
        "startSeconds": {
          "type": "number",
          "minimum": 0
        },
        "lengthSeconds": {
          "type": "number",
          "exclusiveMinimum": 0,
          "maximum": 600
        },
        "clipStartSeconds": {
          "type": "number",
          "minimum": 0
        },
        "mode": {
          "type": "string",
          "enum": [
            "overlay",
            "split"
          ]
        },
        "audio": {
          "type": "string",
          "enum": [
            "A",
            "B"
          ]
        },
        "retime": {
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
    "annotations": {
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
    "description": "Remove placement oid from an editor session timeline without deleting the underlying asset. Supports compare-and-swap expectedEditVersion. Costs 0 credits.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "sessionId": {
          "type": "string",
          "minLength": 1
        },
        "oid": {
          "type": "string",
          "minLength": 1,
          "maxLength": 100
        },
        "expectedEditVersion": {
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
    "annotations": {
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
    "description": "Remove provable dead-air silence ranges on the display clock using compare-and-swap editVersion and MCP agent provenance. Never cuts spoken words. Costs 0 credits.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "sessionId": {
          "type": "string",
          "minLength": 1
        },
        "editVersion": {
          "type": "integer",
          "exclusiveMinimum": 0,
          "maximum": 9007199254740991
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
                "minimum": 0
              },
              "toSeconds": {
                "type": "number",
                "minimum": 0
              }
            },
            "required": [
              "fromSeconds",
              "toSeconds"
            ],
            "additionalProperties": false
          }
        }
      },
      "required": [
        "sessionId",
        "editVersion",
        "remove"
      ]
    },
    "annotations": {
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
    "description": "Render a 1600x900 JPEG frame at display timestamp atSeconds for a CLIP, BCAM, or IMAGE placement oid (or \"acam\") overlaid with a 120 px 1920x1080 canvas coordinate grid for visual verification and zoom targeting. Costs 0 credits.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "sessionId": {
          "type": "string",
          "minLength": 1
        },
        "oid": {
          "type": "string",
          "minLength": 1,
          "maxLength": 100,
          "description": "Placement oid (for CLIP, BCAM, or IMAGE) or \"acam\" for the main A-cam track."
        },
        "atSeconds": {
          "type": "number",
          "minimum": 0,
          "description": "Display clock timestamp in seconds."
        }
      },
      "required": [
        "sessionId",
        "oid",
        "atSeconds"
      ]
    },
    "annotations": {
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
    "description": "Validate a HyperFrames HTML overlay or motion graphic on the GPU browser validator with strict CSP and source-policy checks, returning findings and proof frames. Costs 1 credit (0 credits if the validator is unavailable).",
    "inputSchema": {
      "type": "object",
      "properties": {
        "name": {
          "type": "string",
          "minLength": 1,
          "maxLength": 200
        },
        "html": {
          "type": "string",
          "minLength": 1,
          "maxLength": 2000000
        },
        "durationSeconds": {
          "type": "number",
          "exclusiveMinimum": 0,
          "maximum": 600
        },
        "alpha": {
          "type": "boolean"
        },
        "theme": {
          "type": "string",
          "enum": [
            "hitfactor-v1",
            "cobalt-glass-v1",
            "obsidian-blue-v1",
            "paper-v1",
            "electric-bold-v1",
            "dotgrid-classic-v1"
          ]
        },
        "brand": {
          "anyOf": [
            {
              "type": "object",
              "properties": {
                "kitVersion": {
                  "type": "integer",
                  "exclusiveMinimum": 0,
                  "maximum": 9007199254740991
                },
                "formatId": {
                  "type": "string",
                  "minLength": 1,
                  "maxLength": 120,
                  "pattern": "^[a-z0-9]+(?:-[a-z0-9]+)*$"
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
          "type": "string",
          "maxLength": 20000
        },
        "assets": {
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
          "minLength": 1
        },
        "startSeconds": {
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
    "annotations": {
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
    "description": "Validate server-side, create or replace a HyperFrames VFX asset (from custom HTML or a HyperFrames catalog entry), queue its storyboard render, and optionally place it onto the timeline atomically. Supports idempotent retries via assetId. Costs 5 credits (0 credits on static policy refusal or idempotent replay; 1 credit if GPU browser validation fails).",
    "inputSchema": {
      "type": "object",
      "properties": {
        "sessionId": {
          "type": "string",
          "minLength": 1
        },
        "name": {
          "type": "string",
          "minLength": 1,
          "maxLength": 200
        },
        "html": {
          "type": "string",
          "minLength": 1,
          "maxLength": 2000000
        },
        "durationSeconds": {
          "type": "number",
          "exclusiveMinimum": 0,
          "maximum": 600
        },
        "alpha": {
          "type": "boolean"
        },
        "theme": {
          "type": "string",
          "enum": [
            "hitfactor-v1",
            "cobalt-glass-v1",
            "obsidian-blue-v1",
            "paper-v1",
            "electric-bold-v1",
            "dotgrid-classic-v1"
          ]
        },
        "brand": {
          "anyOf": [
            {
              "type": "object",
              "properties": {
                "kitVersion": {
                  "type": "integer",
                  "exclusiveMinimum": 0,
                  "maximum": 9007199254740991
                },
                "formatId": {
                  "type": "string",
                  "minLength": 1,
                  "maxLength": 120,
                  "pattern": "^[a-z0-9]+(?:-[a-z0-9]+)*$"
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
          "type": "string",
          "maxLength": 20000
        },
        "assets": {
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
          "type": "string",
          "minLength": 1,
          "maxLength": 200
        },
        "catalogValues": {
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
          "type": "string",
          "pattern": "^edasset_[0-9a-z]{26}$"
        },
        "replaceAssetId": {
          "type": "string",
          "minLength": 1,
          "maxLength": 100
        },
        "place": {
          "type": "object",
          "properties": {
            "startSeconds": {
              "type": "number",
              "minimum": 0
            },
            "behind": {
              "type": "boolean"
            }
          },
          "required": [
            "startSeconds"
          ],
          "additionalProperties": false
        },
        "startSeconds": {
          "type": "number",
          "minimum": 0
        },
        "behind": {
          "type": "boolean"
        }
      },
      "required": [
        "sessionId"
      ]
    },
    "annotations": {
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
    "description": "Undo the latest agent VFX or placement change for the session (optionally filtered to a specific assetId or placementOid). Refuses if a later edit modified the target or an active agent run owns it. Costs 0 credits.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "sessionId": {
          "type": "string",
          "minLength": 1
        },
        "assetId": {
          "type": "string",
          "minLength": 1,
          "maxLength": 100
        },
        "placementOid": {
          "type": "string",
          "minLength": 1,
          "maxLength": 100
        }
      },
      "required": [
        "sessionId"
      ]
    },
    "annotations": {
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
    "description": "List open top-level human review comments on exports of this editor session mapped to the current display timeline clock, with replies. Read-only. Costs 0 credits.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "sessionId": {
          "type": "string",
          "minLength": 1
        }
      },
      "required": [
        "sessionId"
      ]
    },
    "annotations": {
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
    "description": "Reply to and/or resolve or reopen a top-level review note on an editor session project. Requires editor:write scope. Costs 0 credits.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "sessionId": {
          "type": "string",
          "minLength": 1
        },
        "commentId": {
          "type": "string",
          "minLength": 1,
          "maxLength": 100
        },
        "reply": {
          "type": "string",
          "minLength": 1,
          "maxLength": 5000
        },
        "resolve": {
          "type": "boolean"
        }
      },
      "required": [
        "sessionId",
        "commentId"
      ]
    },
    "annotations": {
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
    "description": "Queue an asynchronous final MP4 export render of an editor session. Poll the returned operationId (GET /api/v1/operations/{operationId}) for the signed downloadUrl and canonical /edit link upon completion. Enforces a per-organization GPU export concurrency slot. Costs 10 credits (0 credits charged on failure or cancellation).",
    "inputSchema": {
      "type": "object",
      "properties": {
        "sessionId": {
          "type": "string",
          "minLength": 1
        },
        "webhookUrl": {
          "type": "string",
          "maxLength": 2048,
          "format": "uri"
        }
      },
      "required": [
        "sessionId"
      ]
    },
    "annotations": {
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
