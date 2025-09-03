# Atom Bot Test - Discord Bot Skeleton

A clean, well-structured Discord bot skeleton that demonstrates proper architecture, error handling, and development practices.

## 🚀 Features

- **Clean Architecture**: Commands and events organized in separate folders
- **ID-Based Binding**: Uses Discord IDs instead of names for reliability
- **Admin Commands**: Slash commands for binding resources and checking status
- **Graceful Degradation**: Bot continues running even when bound resources are deleted
- **SQLite Storage**: Local database for guild settings with automatic migrations
- **Environment Validation**: Clear error messages for missing configuration
- **Linting & Formatting**: ESLint + Prettier for code quality
- **CI/CD**: GitHub Actions for automated testing

## 📁 Project Structure

```
atom-bot-test/
├── discord/
│   ├── commands/          # Slash command handlers
│   │   ├── bind.js        # Bind resources to channels/roles
│   │   ├── status.js      # Show current bindings status
│   │   ├── leaderboard.js # Post leaderboard to bound channel
│   │   └── ping-stats.js  # Bonus: ping stats channel
│   └── events/            # Discord event handlers
│       └── ready.js       # Bot ready event
├── migrations/             # Database migrations
│   └── 001_create_guild_settings.sql
├── src/                    # Core bot logic
│   ├── bot.js             # Main bot client
│   └── database.js        # Database utilities
├── .env.example           # Environment variables template
├── .eslintrc.js          # ESLint configuration
├── .prettierrc           # Prettier configuration
├── .github/workflows/     # GitHub Actions CI
├── package.json           # Dependencies and scripts
└── README.md             # This file
```

## 🛠️ Setup

### Prerequisites

- Node.js 18+
- Discord Bot Token
- Discord Client ID

### Installation

1. **Clone the repository**

   ```bash
   git clone https://github.com/fakename137/atom-bot-test.git
   cd atom-bot-test
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Configure environment**

   ```bash
   cp .env.example .env
   # Edit .env with your Discord bot credentials
   ```

4. **Start the bot**
   ```bash
   npm start
   ```

## 🔧 Commands

### `/bind <resource> <target>`

Bind a resource to a channel or role:

- `stats_channel` → Text channel for stats
- `leaderboard_channel` → Text channel for leaderboards
- `admin_role` → Role for admin permissions

### `/status`

Show current bindings and their health status (✅ healthy, ⚠️ missing, ❌ not bound)

### `/leaderboard`

Post a mock leaderboard to the bound leaderboard channel

### `/ping-stats` (Bonus)

Send "pong" to the bound stats channel

## 🗄️ Database

Uses SQLite with automatic migrations. The `guild_settings` table stores:

- `guild_id` - Discord server ID
- `stats_channel_id` - Bound stats channel
- `leaderboard_channel_id` - Bound leaderboard channel
- `admin_role_id` - Bound admin role
- `updated_at` - Last modification timestamp

## 🧪 Development

### Scripts

- `npm start` - Start the bot
- `npm run dev` - Start with file watching
- `npm run lint` - Run ESLint
- `npm run lint:fix` - Fix ESLint issues
- `npm run format` - Format code with Prettier

### Adding Commands

1. Create file in `discord/commands/`
2. Export object with `data` (SlashCommandBuilder) and `execute` function
3. Bot auto-loads on startup

### Adding Events

1. Create file in `discord/events/`
2. Export object with `name`, `once` (boolean), and `execute` function
3. Bot auto-loads on startup

## 🚨 Error Handling

The bot implements graceful degradation:

- **Missing channels/roles**: Logs warnings, continues running
- **Database errors**: Graceful fallbacks, clear error messages
- **Discord API errors**: Retry logic, user-friendly error responses
- **Environment issues**: Clear validation, helpful error messages

## 🔒 Security

- Environment variables for sensitive data
- Admin-only command permissions
- Input validation and sanitization
- SQL injection protection via parameterized queries

## 📊 CI/CD

GitHub Actions workflow runs on PRs:

- Node.js 18+ and 20+ matrix testing
- Dependency installation
- Linting checks
- Automated quality gates

## 🎯 What This Demonstrates

✅ **Clean Architecture**: Modular, maintainable code structure  
✅ **ID Over Names**: Reliable Discord resource handling  
✅ **Error Resilience**: Bot survives missing/deleted resources  
✅ **Proper Secrets**: Environment-based configuration  
✅ **Database Design**: SQLite with migrations  
✅ **Development Tools**: ESLint, Prettier, CI/CD  
✅ **Graceful Degradation**: Robust error handling

## 🤝 Contributing

1. Fork the repository
2. Create feature branch
3. Make changes
4. Run linting: `npm run lint`
5. Submit pull request

## 📝 License

ISC License - see package.json for details
