# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

"甲乙两方同时动工" is an experimental AI visualization project that simulates two AI models (or random number generators) independently building roads on a 2D plane, then compares their path deviations.

## Development Commands

```bash
npm install          # Install dependencies
npm run dev          # Start dev server (http://localhost:5173)
npm run build        # Build for production
npm run preview      # Preview production build
```

## Architecture

### State Management Flow

The app uses React Context + useReducer for centralized state management:

1. **AppContext** (`src/context/AppContext.jsx`):
   - Manages global state including config, paths, messages, and results
   - Persists config to localStorage (key: `road_builder_config`)
   - Config includes: mode, maxSteps, partyAConfig, partyBConfig
   - Each party config has: baseURL, apiKey, model, apiType, thinkingBudget

2. **useRoadBuilder** (`src/hooks/useRoadBuilder.js`):
   - Core orchestration hook that runs the simulation
   - Executes moves alternately: Party A → Party B → collision check → repeat
   - Handles both random and LLM modes
   - Implements coordinate inheritance (瞬移): if both parties are on same y-axis and neither changed y this turn, the trailing party teleports to the leading party's x coordinate

### Coordinate System

- Origin: (0, 0)
- Range: -1000 to 1000
- Directions: 8 total - `up`, `down`, `left`, `right`, `up-right`, `up-left`, `down-right`, `down-left`
- Distance per move: -20 to 20
- **First step limitation**: max distance ±5 to prevent parties from starting too far apart
- Diagonal moves use √2/2 factor for x/y components
- Coordinates rounded to 2 decimal places to avoid floating-point bloat

### Movement Execution

**Random Mode** (`src/services/randomService.js`):
- 70% chance to follow preferred direction, 30% random
- Preferred direction cycles every 8 steps through all 8 directions
- Distance uses pseudo-normal distribution (average of 3 random values)

**LLM Mode** (`src/services/llmService.js`):
- Supports OpenAI and Anthropic API formats
- Streams responses and extracts JSON commands
- OpenAI: extracts `reasoning_content` from delta for extended thinking
- Anthropic: extracts thinking from content blocks
- Thinking budget parameter: numeric (-1 to 32000) or mode (low/medium/high/xhigh)
- JSON extraction is resilient: tries code blocks, nested objects, field extraction

### System Prompts

**Party A**: targets first quadrant (x>0, y>0)
**Party B**: targets third quadrant (x<0, y<0)

Prompts emphasize:
- Finding the other party to trigger collision warnings
- Changing direction periodically (not sticking to one axis)
- Flexible exploration strategy

### Collision Detection

- Threshold: 5 units
- Excludes same horizontal line (y difference < 0.1) to avoid false positives when both parties build straight
- Generates collision messages added to both parties' conversation history

### Path Calculation

**updatePosition** (`src/services/pathCalculator.js`):
- Converts direction + distance to new coordinates
- Diagonal directions split distance into x/y components using √2/2
- Returns coordinates rounded to 2 decimals

**calculateDeviation**:
- Compares Party B's endpoint to Party A's endpoint (Party A is baseline)
- Returns horizontal/vertical offsets and absolute deviations (up/down/left/right)

### History System

- Stores completed sessions in localStorage (key: `road_builder_history`)
- Each record includes: timestamp, mode, maxSteps, projectType, paths, messages, result
- HistoryDetailPanel displays full visualization with Canvas

## Key Implementation Details

### Coordinate Inheritance (瞬移)

When both parties are on the same y-axis and neither changed y in the current turn, the trailing party "teleports" to the leading party's x coordinate. This prevents overlapping paths when both build straight. The teleport:
- Replaces the last point in the path (not appends)
- Updates the position used in conversation history
- Is invisible to the model (no notification)

### Canvas Rendering

- PathCanvas: real-time visualization during session
- HistoryDetailPanel Canvas: historical session replay
- Both use same coordinate transformation: centerX + x*scale, centerY - y*scale
- Grid lines, axes, and origin marker for reference
- Display range calculated from path bounds with 1.2x padding

### Thinking Content Display

- ThinkingBlock component with expand/collapse
- Supports both `<thinking>` tags and `reasoning_content` field
- Displayed in monospace font with subtle styling

## Visual Design

Industrial blueprint aesthetic:
- Deep blue background (#0a1929) with grid texture
- Neon blue accents (#1e88e5, #42a5f5)
- Fonts: Orbitron (display), Courier Prime (mono)
- Animations: fade-in, slide-in, pulse effects

## Important Constraints

1. **First step distance**: clamped to ±5 to keep parties close initially
2. **Coordinate precision**: always round to 2 decimals after calculation
3. **Collision threshold**: 5 units, excludes same-y-axis scenarios
4. **Config persistence**: only config persists, not runtime state
5. **Diagonal factor**: use Math.sqrt(2)/2, not hardcoded 0.707
