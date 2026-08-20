package log

// Debug logs a debug message through the default logger.
func Debug(msg string, fields ...Field) {
	L().Debug(msg, fields...)
}

// Info logs an info message through the default logger.
func Info(msg string, fields ...Field) {
	L().Info(msg, fields...)
}

// Warn logs a warn message through the default logger.
func Warn(msg string, fields ...Field) {
	L().Warn(msg, fields...)
}

// Error logs an error message through the default logger.
func Error(err error, msg string, fields ...Field) {
	L().Error(err, msg, fields...)
}

// V returns a logger with verbosity level based on default logger.
func V(level int) Logger {
	return L().V(level)
}

// With returns a logger enriched with fields based on default logger.
func With(fields ...Field) Logger {
	return L().With(fields...)
}

// WithName returns a named logger based on default logger.
func WithName(name string) Logger {
	return L().WithName(name)
}
