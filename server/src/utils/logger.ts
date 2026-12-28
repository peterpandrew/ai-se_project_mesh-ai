import { createLogger, format, transports } from 'winston';

const isProduction = process.env.NODE_ENV === 'production';

const developmentFormat = format.combine(
  format.errors({ stack: true }),
  format.splat(),
  format.colorize(),
  format.printf(({ level, message, stack }) => {
    const stackTrace =
      typeof stack === 'string' ? ` ${JSON.stringify({ stack })}` : '';
    return `${level}: ${message}${stackTrace}`;
  }),
);

const productionFormat = format.combine(
  format.errors({ stack: true }),
  format.splat(),
  format.timestamp(),
  format.json(),
);

export const logger = createLogger({
  format: isProduction ? productionFormat : developmentFormat,
  transports: [new transports.Console()],
});
