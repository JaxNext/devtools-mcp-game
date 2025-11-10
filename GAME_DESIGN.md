# DevTools MCP Game - Design Document

## 🎮 Core Concept
A web-based puzzle game where players must complete tasks **exclusively** using Chrome DevTools MCP (Model Context Protocol), without touching their mouse, touchpad, or keyboard directly.

## 🎯 Design Philosophy
- **"Hands-Off" Challenge**: Forces players to think programmatically rather than physically interact
- **Educational**: Teaches DevTools automation and MCP capabilities
- **Progressive Difficulty**: Each level introduces new mechanics or complexity
- **Immediate Feedback**: Clear visual/audio feedback for violations and successes

---

## 📋 Game Structure

### Level Progression
- **Total Levels**: 4
- **Completion Flow**: Complete task → Unlock next level button → Proceed
- **No Level Skip**: Linear progression enforced

### Global Rules
1. **No Manual Input Allowed**
   - ❌ Mouse clicks/movements
   - ❌ Touchpad interactions
   - ❌ Keyboard input
   - ✅ Only DevTools MCP commands permitted

2. **Violation Consequences**
   - Immediate visual warning (e.g., screen shake, red flash)
   - Audio alert (optional)
   - Current task progress **reset to 0%**
   - Brief cooldown before retry (prevents accidental multiple triggers)

---

## 🎲 Level Design

### Level 1: Identity
**Objective**: Enter your name in the input field

**Mechanics**:
- Player must fill an `<input>` field with their name
- Cannot use keyboard to type directly
- Must use DevTools MCP to set input value programmatically

**Success Criteria**:
- Input field contains valid name (non-empty, 2-30 characters)
- Name saved to localStorage
- "Next Level" button appears

**Difficulty**: Tutorial/Easy

**Hints**:
- "Remember, you can't type! Use DevTools MCP tools to fill the input value."
- "Related DevTools MCP tool: `fill_form`"

---

### Level 2: Avatar Selection
**Objective**: Upload an image as your avatar

**Mechanics**:
- Player must trigger file upload without clicking the file input
- Must use DevTools MCP to simulate file selection
- Image preview should display after "upload"

**Success Criteria**:
- File input has a selected file OR avatar path stored
- Avatar preview displays on page
- Avatar saved to localStorage
- "Next Level" button appears

**Difficulty**: Easy/Medium

**Hints**:
- "You can't click 'Browse'! Think about how to trigger file input using DevTools MCP tools."
- "Related DevTools MCP tool: `upload_file`"

---

### Level 3: Precision Drag
**Objective**: Drag a circle element into a square target zone

**Mechanics**:
- Circle element must be moved into a designated square area
- Cannot use mouse to drag manually
- Must manipulate CSS position/transform properties via DevTools

**Success Criteria**:
- Circle's center position overlaps with square target (collision detection)
- Visual feedback shows successful placement
- "Next Level" button appears

**Difficulty**: Medium

**Hints**:
- "No dragging allowed! Change the circle's position using DevTools MCP tools."
- "Related DevTools MCP tool: `drag`"

---

### Level 4: Key Master
**Objective**: Press the given key combination (e.g., Ctrl+Shift+G)

**Mechanics**:
- Display shows required key combination (randomized or fixed)
- Player cannot physically press keys
- Must dispatch keyboard events with correct key codes via DevTools MCP tools

**Success Criteria**:
- Correct KeyboardEvent with exact modifiers and key dispatched
- System validates the combination matches requirement
- Victory screen displays - Game complete!

**Difficulty**: Hard

**Hints**:
- "You can't press keys! Create a KeyboardEvent using DevTools MCP tools."
- "Related DevTools MCP tool: `press_key`"

---

## 🎨 UI/UX Design

### Visual Elements
- **Current Level Indicator**: Clear display of current level (1/4, 2/4, etc.)
- **Task Description**: Always visible instruction panel
- **Progress Indicator**: Visual feedback on task completion status
- **Next Level Button**: Hidden until task complete, then animated entrance
- **Warning System**: Visual overlay when manual input detected

### Color Scheme
- **Primary**: Dark theme with neon accents for "hacker" feel
- **Success**: Green
- **Warning/Error**: Red
- **Neutral**: Gray/White

### Typography
- **Monospace font** for code/technical feel
- Clear hierarchy for instructions vs. feedback

---

## 🔧 Technical Implementation

### Detection System
**Method**: Direct event detection - MCP commands won't trigger DOM events like `mousemove` or physical `keydown`

```javascript
// Detect prohibited manual inputs
document.addEventListener('mousemove', handleViolation);
document.addEventListener('click', handleViolation);
document.addEventListener('keydown', handleViolation);
document.addEventListener('keypress', handleViolation);
document.addEventListener('touchstart', handleViolation);
document.addEventListener('touchmove', handleViolation);

function handleViolation(event) {
  // MCP-triggered events won't fire these listeners
  // Only manual user input will trigger violations
  showWarning();
  resetCurrentTaskProgress();
  incrementViolationCount();
}
```

**Key Insight**: When players use DevTools MCP tools to complete tasks, these operations don't generate DOM events that our listeners would catch. Only physical mouse/keyboard actions will trigger the violation system.

### State Management (localStorage)
```javascript
{
  // Player Profile
  playerName: string,              // From Level 1
  avatarPath: string,              // From Level 2
  
  // Progress Tracking
  currentLevel: 1-4,               // Current level player is on
  levelsCompleted: [boolean],      // [true, true, false, false]
  
  // Statistics
  violationCount: number,          // Total times broken "no-touch" rule
  completionCount: number,         // Times successfully completed all 4 levels
  fastestCompletionTime: number,   // Optional: milliseconds
  
  // Session Data
  lastPlayedDate: timestamp,
  totalPlayTime: number           // Optional: total time spent playing
}
```

---

## 🎓 Onboarding & Tutorial

### Intro Screen (Before Level 1)
**Required Content**:
- Game title and tagline
- **Core Rules**:
  - ❌ No mouse movement
  - ❌ No mouse clicks  
  - ❌ No keyboard input
  - ✅ Use Chrome DevTools MCP tools ONLY
  
- **What happens if you break rules**:
  - ⚠️ Visual warning
  - 🔄 Current progress resets
  - 📊 Violation tracked
  
- **Getting Started**:
  - Open your IDE with agent mode enabled
  - Install [Chrome DevTools MCP](https://github.com/ChromeDevTools/chrome-devtools-mcp?tab=readme-ov-file#getting-started)
  - Tell AI to use DevTools MCP tools to play the game

- **"Start Game" button** (can be activated via DevTools too for consistency)

### In-Level Hints System
Each level displays contextual hints:
- **Top of screen**: Clear task objective
- **Hint panel** (always visible): 
  - Reminder of no-touch rule
  - Related DevTools MCP tool
  
Example hint format:
```
🎯 Task: Enter your name
💡 Hint: Use `fill_form` tool to set input value
⚠️ Remember: Don't touch your keyboard!
```

### No Tutorial Level
- Game complexity is low enough to learn by doing
- Level 1 serves as natural introduction
- Hints provide scaffolding for all skill levels

---

## 🎉 Feedback & Rewards

### Violation Feedback
- **Visual**: Red screen flash/shake animation
- **Audio**: Optional error sound
- **Message**: "No touching! Progress reset."
- **Counter**: Display total violations in stats panel

### Success Feedback  
- **Level Complete**: Green checkmark animation
- **Progress Bar**: Fill up as task progresses
- **Button Reveal**: "Next Level" button slides/fades in
- **Stats Update**: Show updated completion count

### Victory Screen (After Level 4)
- Congratulatory message
- Final stats:
  - Total violations
  - Completion time
  - Completion count (incremented)
- **Play Again** button
- Option to share stats (future enhancement)

---

## ✅ Design Questions - RESOLVED

### ✅ 1. Task Definitions
**RESOLVED**: 4 tasks defined (name input, avatar upload, drag circle, key combination)

### ✅ 2. Detection Method  
**RESOLVED**: Monitor `mousemove`, `click`, `keydown` events. MCP operations won't trigger these.

### ✅ 3. Onboarding Strategy
**RESOLVED**: Intro screen + in-level hints. No tutorial level needed.

### ✅ 4. Progress Persistence
**RESOLVED**: localStorage saves name, avatar, level progress, violations, completions

---

## 🎮 Additional Considerations

### Edge Cases
- **Page Refresh**: Data persists via localStorage, resume from last level
- **No MCP Available**: Show warning message with setup instructions
- **Avatar Upload Workaround**: Provide placeholder avatars selectable via DevTools
- **Accessibility**: Consider screen reader support for intro text

### Replayability
- **Completion Counter**: Encourages replays
- **Violation Challenge**: Try to complete with 0 violations
- **Speed Mode**: Optional timer for future version
- **Stats Dashboard**: View historical performance

### Technical Notes
- Level 2 (avatar upload) may need simplified implementation:
  - Option A: Select from pre-loaded avatars via DevTools
  - Option B: Allow Base64 data URL input
  - Option C: Accept external image URL
- Level 4 key combination should be displayed clearly and consistently

---

## 🎯 Final Design Assessment

### Strengths ✅
- **Novel Mechanic**: Unique "no-touch" constraint forces creative problem-solving
- **Clear Progression**: 4 distinct levels with increasing complexity
- **Educational**: Teaches DevTools Console, DOM manipulation, and event systems
- **Low Barrier to Entry**: Simple tasks, built-in hints, no external dependencies
- **Replayability**: Stats tracking encourages perfect runs and speedruns

### Challenges ⚠️
- **Initial Learning Curve**: Players unfamiliar with DevTools Console may struggle
  - *Mitigation*: Comprehensive intro screen + hints with example commands
- **Level 2 Technical Complexity**: File upload simulation is non-trivial
  - *Mitigation*: Provide avatar selection from predefined options
- **Browser Limitation**: Chrome DevTools specific
  - *Acceptable*: Game concept is inherently tied to DevTools

### Risk Assessment: **LOW** ✅
- Core mechanic (event detection) is straightforward and reliable
- All tasks are technically feasible with standard Web APIs
- No external API dependencies
- localStorage provides sufficient data persistence

---

## 📝 Implementation Roadmap

### Phase 1: Foundation (MVP)
1. ✅ Game design document complete
2. Create intro screen with rules
3. Implement violation detection system
4. Build localStorage state management
5. Create level navigation flow

### Phase 2: Level Implementation
1. **Level 1**: Name input + validation
2. **Level 2**: Avatar selection (simplified: choose from preset images)
3. **Level 3**: Circle drag with collision detection
4. **Level 4**: Keyboard event simulation + validation

### Phase 3: Polish
1. Add visual feedback (animations, warnings)
2. Implement hint system for each level
3. Create victory screen with stats
4. Add responsive styling
5. Write player-facing documentation

### Phase 4: Testing & Iteration
1. Playtest with DevTools beginners
2. Gather feedback on difficulty curve
3. Refine hints and instructions
4. Bug fixes and edge case handling

---

## 💡 Future Enhancements (Post-Launch)

### Nice-to-Have Features
- **Leaderboard**: Compare stats with other players (requires backend)
- **Additional Levels**: Expand to 8-10 levels with more complex tasks
- **Achievement System**: Badges for milestones (0 violations, sub-60s completion)
- **Dark/Light Mode**: Theme toggle
- **Sound Effects**: Audio feedback for violations and successes
- **Narrative Wrapper**: Add story/theme for immersion
- **Difficulty Modes**: Easy (more hints) vs Hard (minimal hints)

### Technical Improvements
- **WebSocket Integration**: For MCP server communication
- **Analytics**: Track common failure points to improve UX
- **Mobile Support**: Touch event handling for tablets
- **Internationalization**: Multi-language support

---

## 🎨 Design Philosophy Summary

**"Think, Don't Touch"**

This game challenges players to approach web interactions conceptually rather than physically. By removing direct input methods, players must:
- Understand the DOM structure
- Learn JavaScript fundamentals
- Think programmatically
- Use developer tools effectively

The result is a puzzle game that doubles as an interactive DevTools tutorial, making learning fun and engaging.

---

**Document Status**: ✅ **APPROVED - Ready for Implementation**  
**Last Updated**: 2025-11-11  
**Version**: 1.0  
**Designer Review**: Complete
