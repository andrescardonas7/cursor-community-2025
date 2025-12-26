# Cursor Community - Year in Review 2025

An interactive web experience showcasing the global Cursor community's achievements in 2025. Built with Next.js 16, React 19, and modern web technologies.

![Next.js](https://img.shields.io/badge/Next.js-16.1.1-black?logo=next.js)
![React](https://img.shields.io/badge/React-19-blue?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-blue?logo=typescript)
![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3.4-38B2AC?logo=tailwind-css)

## Overview

This project visualizes the incredible growth of the Cursor community throughout 2025:

- **301 events** hosted globally
- **28,000+ attendees** registered
- **62 countries** represented
- **867+ hours** of community engagement

## Features

- **Interactive Timeline**: Explore all 301 events with a physics-based bubble animation
- **3D Globe Visualization**: See the global distribution of events with react-globe.gl
- **Animated Statistics**: Engaging number counters and charts built with Recharts
- **Responsive Design**: Optimized for desktop, tablet, and mobile devices
- **Smooth Animations**: Powered by Framer Motion for fluid transitions

## Tech Stack

| Category | Technology |
|----------|------------|
| Framework | [Next.js 16](https://nextjs.org/) (App Router) |
| UI Library | [React 19](https://react.dev/) |
| Language | [TypeScript](https://www.typescriptlang.org/) |
| Styling | [Tailwind CSS](https://tailwindcss.com/) |
| Animations | [Framer Motion](https://www.framer.com/motion/) |
| 3D Globe | [react-globe.gl](https://github.com/vasturiano/react-globe.gl) |
| Charts | [Recharts](https://recharts.org/) |
| Icons | [Lucide React](https://lucide.dev/) |

## Prerequisites

- **Node.js** 18.18 or later
- **pnpm** 9.15.0 (package manager)

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/your-username/cursor-community-year-in-review-2025.git
cd cursor-community-year-in-review-2025
```

### 2. Install dependencies

```bash
pnpm install
```

### 3. Run the development server

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 4. Build for production

```bash
pnpm build
pnpm start
```

## Available Scripts

| Script | Description |
|--------|-------------|
| `pnpm dev` | Start development server with hot reload |
| `pnpm build` | Create optimized production build |
| `pnpm start` | Start production server |
| `pnpm lint` | Run ESLint for code quality |
| `pnpm typecheck` | Run TypeScript type checking |

## Project Structure

```
├── app/
│   ├── api/
│   │   ├── community/     # API route for event data
│   │   └── geo-data/      # API route for geographic data
│   ├── globals.css        # Global styles and CSS variables
│   ├── layout.tsx         # Root layout with metadata
│   └── page.tsx           # Main page component
├── components/
│   ├── charts/            # Recharts-based visualizations
│   ├── sections/          # Page sections (Hero, Stats, Globe, etc.)
│   └── ui/                # Reusable UI components
├── datos/                 # Data files (CSV, JSON)
├── lib/                   # Utilities, types, and hooks
└── public/
    ├── font/              # Custom fonts (CursorGothic)
    └── logo/              # Logo assets
```

## Data Sources

The project uses two main data sources located in the `datos/` folder:

- `v02_ANALISIS_CURSOR.csv` - Event details (date, location, attendees, type)
- `events_geo_data.json` - Geographic coordinates for the 3D globe visualization

## Performance Considerations

- **Dynamic Imports**: The 3D globe is loaded dynamically with `next/dynamic` to reduce initial bundle size
- **Font Optimization**: Custom fonts use `font-display: swap` for faster text rendering
- **API Routes**: Data is fetched server-side via API routes, keeping the client bundle lean
- **Image Optimization**: Globe textures are loaded from CDN for optimal caching

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Acknowledgments

- The global Cursor community for making 2025 an incredible year
- All event organizers and attendees worldwide
- [Cursor](https://cursor.sh/) for building an amazing AI-powered code editor
