import dotenv from 'dotenv';
import Bot from './src/bot.js';

dotenv.config();

// Validate required environment variables
function validateEnvironment() {
  const required = ['DISCORD_TOKEN', 'DISCORD_CLIENT_ID'];
  const missing = required.filter(key => !process.env[key]);

  if (missing.length > 0) {
    console.error('❌ Missing required environment variables:');
    missing.forEach(key => console.error(`   - ${key}`));
    console.error(
      '\nPlease check your .env file and ensure all required variables are set.',
    );
    process.exit(1);
  }

  console.log('✅ Environment variables validated successfully');
}

// Graceful shutdown handling
function setupGracefulShutdown(bot) {
  const shutdown = signal => {
    console.log(`\n🛑 Received ${signal}. Shutting down gracefully...`);
    bot.stop();
    process.exit(0);
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('uncaughtException', error => {
    console.error('💥 Uncaught Exception:', error);
    bot.stop();
    process.exit(1);
  });

  process.on('unhandledRejection', (reason, promise) => {
    console.error('💥 Unhandled Rejection at:', promise, 'reason:', reason);
    bot.stop();
    process.exit(1);
  });
}

async function main() {
  try {
    console.log('🚀 Starting Atom Bot...');

    // Validate environment
    validateEnvironment();

    // Create and start bot
    const bot = new Bot();
    setupGracefulShutdown(bot);

    await bot.start();
  } catch (error) {
    console.error('💥 Failed to start bot:', error);
    process.exit(1);
  }
}

// Start the bot
main();
