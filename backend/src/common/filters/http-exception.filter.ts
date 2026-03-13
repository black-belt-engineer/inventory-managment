import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { ZodError } from 'zod';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    let status: number;
    let message: unknown;

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      message = exception.getResponse();
    } else if (exception instanceof ZodError) {
      status = HttpStatus.BAD_REQUEST;
      const first = exception.issues[0];
      message = {
        statusCode: status,
        message: first ? `${first.path.join('.')}: ${first.message}` : 'Validation failed',
      };
    } else {
      status = HttpStatus.INTERNAL_SERVER_ERROR;
      message =
        exception instanceof Error
          ? exception.message
          : 'Internal server error';
    }

    const body =
      typeof message === 'object' && message !== null && 'message' in message
        ? message
        : { statusCode: status, message: String(message) };

    this.logger.warn(
      `${request.method} ${request.url} ${status} ${JSON.stringify(body)}`,
    );

    response.status(status).json(body);
  }
}
