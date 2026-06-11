# Lucky Spin Wheel

A vibrant 7-segment spinning wheel app for making fun decisions! Built with Next.js 15, React 19, Tailwind CSS, and Framer Motion.

**Live Demo:** [https://tuomashatakka.github.io/luckywheel/](https://tuomashatakka.github.io/luckywheel/)

## Features

- **7-segment spinning wheel** with custom labels and colors
- **Drag-to-spin** with realistic momentum and friction physics
- **Confetti celebrations** on big wins
- **Customizable** via settings panel (segment count, labels, colors)
- **Responsive design** for mobile and desktop

## Screenshots

| Main Wheel | Configuration | Win Celebration |
|:---:|:---:|:---:|
| ![Main Wheel](assets/wee.png) | ![Configuration](assets/idk.png) | ![Win Celebration](assets/win.png) |

## Demo Videos

<video src="assets/config.mov" controls width="100%">
  Your browser does not support the video tag.
</video>

<video src="assets/scroliin.mov" controls width="100%">
  Your browser does not support the video tag.
</video>

## Getting Started

### Prerequisites

- Node.js 18+
- npm, yarn, or bun

### Installation

```bash
git clone https://github.com/tuomashatakka/luckywheel.git
cd luckywheel
npm install
```

### Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view it in your browser.

### Build

```bash
npm run build
```

### Production

```bash
npm run start
```

## Tech Stack

- **Framework:** Next.js 15
- **UI:** React 19, Tailwind CSS 4
- **Animations:** Framer Motion (`motion`)
- **Confetti:** canvas-confetti
- **Icons:** Lucide React
- **Language:** TypeScript

## License

MIT
