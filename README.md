# VibeBuilder

VibeBuilder is a powerful, production-ready website and profile builder powered by **SELISE Blocks Construct**. It features a robust authentication bootstrap system, stable routing for production deployments, and a dynamic editor for creating stunning web experiences.

## 🔗 Live Demo

[https://dbtiob-dzbge.seliseblocks.com](https://dbtiob-dzbge.seliseblocks.com)

## 📸 Screenshots

*(Screenshots of Dashboard, Editor, and Preview mode go here)*

## Features

- **Drag-and-Drop Editor**: Intuitive interface for building pages with ease using `@dnd-kit`.
- **Multi-Page System**: Manage multiple pages within a single project.
- **Auto-Save**: Changes are automatically saved to ensure no work is lost.
- **Preview & Publish**: Instantly preview your work and publish it to a live URL.
- **Live Renderer**: High-performance rendering engine for published sites.
- **Selise Managed Auth**: Secure login via Selise Blocks identity provider.

## Tech Stack

- **Frontend**: React, TypeScript, Vite
- **State Management**: Zustand
- **Drag & Drop**: @dnd-kit
- **Auth & Backend**: SELISE Blocks Construct
- **Data Fetching**: React Query

## Setup Instructions

### 1. Installation
```sh
npm install
```

### 2. Run Development Server
```sh
npm run dev
```

### 3. Environment Variable Setup
Create a `.env` file in the root directory:
```env
VITE_BLOCKS_API_URL=https://api.seliseblocks.com
VITE_API_BASE_URL=https://api.seliseblocks.com
VITE_SELISE_BLOCKS_KEY=your_blocks_key
VITE_PROJECT_SLUG=your_project_slug
```

### 4. Build for Production
```sh
npm run build
```

---

Built with ❤️ for the Final Project submission.
