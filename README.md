# Think, Don't Touch 🎮

A unique web-based puzzle game where you must complete challenges **without** touching your mouse, trackpad, or keyboard. Instead, use Chrome DevTools MCP (Model Context Protocol) tools to interact with the page programmatically.

## 🎯 Concept

This game teaches web automation and DevTools usage through an engaging "hands-off" challenge. Players must think programmatically rather than physically interact with the interface.

## 🎲 Game Rules

### ❌ Prohibited Actions
- No mouse movement
- No mouse clicks
- No keyboard input
- No touchpad/touch interactions

### ✅ Allowed Actions
- Chrome DevTools MCP tools ONLY
- Console commands via MCP
- Programmatic DOM manipulation

### ⚠️ Violations
If you break the rules:
- Visual warning with screen shake
- Current progress resets to 0
- Violation counter increments
- 1.5 second cooldown

## 📋 Levels

### Level 1: Identity
**Task**: Enter your name in the input field

**MCP Tool**: `fill_form`

**Success Criteria**: Valid name (2-30 characters)

---

### Level 2: Avatar Selection
**Task**: Upload an image as your avatar

**MCP Tool**: `upload_file`

**Success Criteria**: Image file selected and preview displayed

---

### Level 3: Precision Drag
**Task**: Move the circle element into the square target zone

**MCP Tool**: `drag`

**Success Criteria**: Circle's center overlaps with target square

---

### Level 4: Key Master
**Task**: Press the key combination: `Ctrl + Shift + G`

**MCP Tool**: `press_key`

**Success Criteria**: Correct KeyboardEvent dispatched with exact modifiers

---

## 🚀 Getting Started

### Prerequisites
1. Modern web browser (Chrome recommended)
2. IDE with agent mode enabled
3. [Chrome DevTools MCP](https://github.com/ChromeDevTools/chrome-devtools-mcp) installed

### Installation
1. Clone this repository
2. Open `index.html` in your browser
3. Install Chrome DevTools MCP following the [official guide](https://github.com/ChromeDevTools/chrome-devtools-mcp?tab=readme-ov-file#getting-started)

### How to Play
1. Open the game in your browser
2. DO NOT touch your mouse or keyboard
3. Open your IDE with AI agent mode
4. Tell your AI assistant to use DevTools MCP tools to complete each level
5. Watch as your AI solves puzzles programmatically!

## 🎨 Features

- **Dark Theme with Neon Accents**: Cyberpunk "hacker" aesthetic
- **Persistent State**: Progress saved in localStorage
- **Statistics Tracking**: 
  - Total violations
  - Completion count
  - Player name and avatar
- **Real-time Validation**: Instant feedback on task progress
- **Responsive Design**: Works on various screen sizes

## 🔧 Technical Details

### Files
- `index.html` - Game structure and screens
- `index.css` - Styling with dark theme and animations
- `index.js` - Game logic, state management, and violation detection
- `GAME_DESIGN.md` - Comprehensive design document

### State Management
Game state is stored in localStorage with the following structure:
```javascript
{
  playerName: string,
  avatarPath: string,
  currentLevel: 1-4,
  levelsCompleted: [boolean, boolean, boolean, boolean],
  violationCount: number,
  completionCount: number,
  lastPlayedDate: timestamp
}
```

### Violation Detection
The game monitors these events:
- `mousemove`
- `click`
- `keydown`
- `keypress`
- `touchstart`
- `touchmove`

MCP-triggered operations (e.g., setting element properties via console) don't fire these events, allowing distinction between manual and programmatic actions.

## 🎓 Educational Value

This game teaches:
- **DevTools Console**: Running JavaScript commands
- **DOM Manipulation**: Selecting and modifying elements
- **Event System**: Understanding browser events
- **Web Automation**: Using tools to control web pages
- **Problem Solving**: Thinking programmatically

## 🏆 Victory Conditions

Complete all 4 levels to win! The game displays your final stats:
- Total violations (lower is better!)
- Number of completions
- Your player name

## 🔄 Replayability

- Try to complete with 0 violations
- Beat your previous completion time
- Challenge friends to see who can finish fastest
- Stats persist across sessions

## 🐛 Known Issues

- Level 2 file upload requires actual file selection (future: add preset avatars)
- Game is Chrome DevTools MCP specific (by design)
- Violation detection may be triggered during intro screen (avoid touching during gameplay)

## 📝 Development

Built with vanilla HTML, CSS, and JavaScript. No external dependencies required.

To modify:
1. Edit HTML structure in `index.html`
2. Adjust styling in `index.css`
3. Modify game logic in `index.js`

## 📄 License

This is a demonstration project. Feel free to use and modify as needed.

## 🤝 Contributing

This is a proof-of-concept game. Suggestions for improvements:
- Additional levels
- Sound effects
- Achievement system
- Leaderboard (requires backend)
- More MCP tool integrations

---

**Made with 🧠 (and no touching!)**
