package log

type noopLogger struct{}

var noopInstance Logger = noopLogger{}

// Noop returns a logger that drops all logs.
func Noop() Logger {
	return noopInstance
}

func (noopLogger) Debug(string, ...Field)        {}
func (noopLogger) Info(string, ...Field)         {}
func (noopLogger) Warn(string, ...Field)         {}
func (noopLogger) Error(error, string, ...Field) {}
func (n noopLogger) With(...Field) Logger        { return n }
func (n noopLogger) WithName(string) Logger      { return n }
func (n noopLogger) V(int) Logger                { return n }
