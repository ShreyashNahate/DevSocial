# DevSocial - The Instagram for Developers

A modern, production-ready social platform exclusively designed for software developers. Built with Next.js, TypeScript, and Tailwind CSS.

## 🚀 Features

### Core Modules

- **Tech Pulse** - Aggregated developer news with category filters and Lightning Round summaries
- **Code Clips** - Short video reels for tutorials, demos, and tech content
- **Dev Stories** - 24-hour ephemeral content with code snippets and polls
- **Dev Portfolio** - Comprehensive developer profiles with GitHub integration
- **Code Playground** - Integrated live code editor with syntax highlighting

### Advanced Features

- **Dark/Light Theme** - Seamless theme switching with system preference detection
- **Responsive Design** - Optimized for mobile, tablet, and desktop
- **Real-time Updates** - Live notifications and activity feeds
- **AI-Powered Assistant** - Context-aware code help and explanations
- **Networking & Jobs** - Developer matching and job board integration
- **Gamification** - Achievements, badges, and contribution streaks

## 🛠 Tech Stack

### Frontend
- **Next.js 14** - React framework with App Router
- **TypeScript** - Type-safe development
- **Tailwind CSS** - Utility-first styling
- **Framer Motion** - Smooth animations and transitions
- **Monaco Editor** - VS Code-powered code editing

### Development Tools
- **ESLint** - Code linting and formatting
- **Jest** - Unit and integration testing
- **React Testing Library** - Component testing utilities

## 📦 Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/devsocial-platform.git
   cd devsocial-platform
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env.local
   ```
   
   Configure the following variables:
   ```env
   NEXT_PUBLIC_API_URL=http://localhost:3000/api
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

4. **Run the development server**
   ```bash
   npm run dev
   ```

5. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 🏗 Project Structure

```
src/
├── app/                    # Next.js App Router
│   ├── globals.css        # Global styles
│   ├── layout.tsx         # Root layout
│   └── page.tsx           # Home page
├── components/            # React components
│   ├── layout/           # Layout components
│   ├── TechPulse/        # News feed components
│   ├── CodeClips/        # Video reels components
│   ├── DevStories/       # Stories components
│   ├── Profile/          # Profile components
│   ├── CodePlayground/   # Code editor components
│   └── providers/        # Context providers
├── hooks/                # Custom React hooks
└── types/                # TypeScript type definitions
```

## 🎨 Design System

### Colors
- **Primary**: Blue (#3B82F6) - Main brand color
- **Secondary**: Teal (#14B8A6) - Accent color
- **Accent**: Orange (#F97316) - Highlight color
- **Dark**: Slate (#0F172A) - Dark theme base

### Typography
- **Sans**: Inter - Primary font family
- **Mono**: JetBrains Mono - Code font family

### Spacing
- **8px Grid System** - Consistent spacing throughout
- **Responsive Breakpoints**: Mobile (768px), Tablet (1024px), Desktop (1280px)

## 🧪 Testing

Run the test suite:
```bash
npm test
```

Run tests in watch mode:
```bash
npm run test:watch
```

## 🚀 Deployment

### Build for Production
```bash
npm run build
npm start
```

### Deploy to Vercel
```bash
npx vercel
```

### Deploy to Netlify
```bash
npm run build
# Upload dist folder to Netlify
```

## 🔧 Configuration

### Theme Customization
Modify `tailwind.config.js` to customize colors, fonts, and spacing:

```javascript
module.exports = {
  theme: {
    extend: {
      colors: {
        primary: {
          // Your custom primary colors
        }
      }
    }
  }
}
```

### Environment Variables
- `NEXT_PUBLIC_API_URL` - Backend API endpoint
- `NEXT_PUBLIC_SUPABASE_URL` - Supabase project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` - Supabase anonymous key

## 📱 Mobile Support

The application is fully responsive and optimized for:
- **iOS Safari** - Native-like experience
- **Android Chrome** - PWA capabilities
- **Mobile Navigation** - Bottom tab bar for easy thumb navigation

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **React Team** - For the amazing React framework
- **Vercel** - For Next.js and deployment platform
- **Tailwind Labs** - For the utility-first CSS framework
- **Monaco Editor** - For the VS Code editor experience
- **Pexels** - For the beautiful stock photos

## 📞 Support

For support and questions:
- Create an issue on GitHub
- Join our Discord community
- Email: support@devsocial.dev

---

Built with ❤️ by the DevSocial team