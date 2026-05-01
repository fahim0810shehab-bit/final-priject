# VibeBuilder

VibeBuilder is a powerful, production-ready website and profile builder powered by **SELISE Blocks Construct**. It features a robust authentication bootstrap system, stable routing for production deployments, and a dynamic editor for creating stunning web experiences.

## Features

- **Selise Managed Auth**: Secure login via Selise Blocks identity provider.
- **Production-Ready Routing**: Stable client-side routing with automatic redirects and loading gates.
- **Dynamic Editor**: Build projects with various components (Text, Image, Button, Section).
- **Auto-Save & Publishing**: Integrated auto-save and easy publishing to live site routes.

## Tech Stack

- **Frontend**: React, TypeScript, Vite
- **State Management**: Zustand, React Query
- **Styling**: Tailwind CSS
- **Auth & Backend**: SELISE Blocks Construct

## Prerequisites
Before you begin, ensure you have the following installed:
- **Node.js**: (LTS version)
- **NPM**: (Included with Node.js)
- **Git**

## Setup Instructions

1. **Clone the repository**:
   ```sh
   git clone https://github.com/fahim0810shehab-bit/final-priject.git
   cd final-priject
   ```

2. **Install dependencies**:
   ```sh
   npm install
   ```

3. **Configure Environment Variables**:
   Create a `.env` file in the root directory and add the following:
   ```env
   VITE_BLOCKS_API_URL=https://api.seliseblocks.com
   VITE_API_BASE_URL=https://api.seliseblocks.com
   VITE_SELISE_BLOCKS_KEY=your_blocks_key
   VITE_PROJECT_SLUG=your_project_slug
   ```

4. **Start the development server**:
   ```sh
   npm run dev
   ```

5. **Build for production**:
   ```sh
   npm run build
   ```

## Authentication Bootstrap

The application uses a specialized `ClientMiddleware` to handle authentication states via Selise Blocks' `useGetAccount()` hook. This ensures that:
- Users are redirected to `/login` if unauthenticated.
- Authenticated users are directed to `/vibebuilder`.
- A loading gate prevents UI flickering or blank screens during auth resolution.
- A 5-second timeout safety is implemented to handle network hangs gracefully.

---

Built with ❤️ using SELISE Blocks Construct.
