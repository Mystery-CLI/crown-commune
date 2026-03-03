/**
 * Logger utility for consistent logging across the application
 * Only logs in development mode to avoid exposing errors in production
 */

type LogLevel = 'info' | 'warn' | 'error' | 'debug';

interface LoggerOptions {
  context?: string;
  data?: any;
}

class Logger {
  private isDev = import.meta.env.DEV;

  private log(level: LogLevel, message: string, options?: LoggerOptions) {
    if (!this.isDev) {
      // In production, you would send errors to a tracking service
      // Example: Sentry.captureMessage(message, { level, extra: options });
      return;
    }

    const prefix = options?.context ? `[${options.context}]` : '';
    const fullMessage = `${prefix} ${message}`;

    switch (level) {
      case 'info':
        console.info(fullMessage, options?.data || '');
        break;
      case 'warn':
        console.warn(fullMessage, options?.data || '');
        break;
      case 'error':
        console.error(fullMessage, options?.data || '');
        break;
      case 'debug':
        console.debug(fullMessage, options?.data || '');
        break;
    }
  }

  info(message: string, options?: LoggerOptions) {
    this.log('info', message, options);
  }

  warn(message: string, options?: LoggerOptions) {
    this.log('warn', message, options);
  }

  error(message: string, error?: any, context?: string) {
    this.log('error', message, { context, data: error });
  }

  debug(message: string, options?: LoggerOptions) {
    this.log('debug', message, options);
  }
}

export const logger = new Logger();
