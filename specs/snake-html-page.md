# Feature Spec: Snake HTML/JavaScript Page

## Summary

Build a single-page Snake game using plain HTML, CSS, and JavaScript. The page should run entirely in the browser with no external dependencies and no build step.

## Goal

Create a small, polished browser game that can be opened locally as a static file and played immediately.

## User Story

As a user, I want to open a web page and play Snake with keyboard controls so I can use it as a lightweight demo or standalone game.

## Scope

The implementation should include:

- A standalone `index.html` page
- Embedded or linked CSS for layout and styling
- JavaScript game logic for Snake movement, food spawning, scoring, and restart flow
- A responsive layout that works on desktop and reasonably on mobile browsers

## Functional Requirements

### Core Gameplay

- Render a visible Snake game board on the page
- Start the game when the page loads or when the user presses a start key/button
- Move the snake continuously on a timed loop
- Allow directional control with keyboard arrows and `W`, `A`, `S`, `D`
- Prevent immediate reversal into the snake's own body
- Spawn food at valid empty cells
- Increase the snake length after food is eaten
- Increase the score when food is eaten
- End the game when the snake hits the wall or itself
- Allow the player to restart after game over

### UI Requirements

- Show the current score
- Show a clear game title
- Show brief instructions for controls
- Show a visible game-over state
- Show a restart action such as a button or a key hint

### Technical Requirements

- Use plain HTML, CSS, and JavaScript only
- Do not use frameworks or external libraries
- Keep the game logic readable and organized
- Run by opening the HTML file directly in a browser
- Avoid any server requirement

## Suggested File Structure

Use a minimal structure like this:

```text
snake/
  index.html
  style.css
  script.js
```

An acceptable alternative is a single self-contained `index.html` file if that is simpler.

## Design Expectations

- The page should feel intentional, not like a raw tutorial example
- Use a clean layout with a centered game area
- Use clear visual contrast between background, snake, food, and UI text
- Keep the interface simple and game-focused

## Non-Goals

The first version does not need:

- Multiplayer
- Touch gesture controls
- Sound effects
- Persistent high scores
- Difficulty settings
- Obstacles or power-ups

## Acceptance Criteria

- Opening the page in a browser shows a playable Snake game
- The snake moves smoothly on a repeating game tick
- Arrow keys and `W`, `A`, `S`, `D` control movement correctly
- Eating food grows the snake and increments the score
- Collision with wall or self ends the game
- The player can restart without reloading the page
- The implementation uses only static frontend files

## Nice-to-Have Enhancements

If time remains after the core version is complete, optional improvements may include:

- Start screen overlay
- Pause and resume support
- Best score stored in `localStorage`
- Mobile-friendly restart button
- Simple animation polish for food or score updates

## Implementation Prompt

Open the repository, create a static Snake game page in HTML/CSS/JavaScript, keep it dependency-free, and make sure it is playable directly in the browser. Include score display, game-over handling, and restart support. Prefer a clean single-purpose UI over unnecessary complexity.