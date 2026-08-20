package log

import (
	"io"
	"os"

	"go.uber.org/zap"
	"go.uber.org/zap/zapcore"
)

// ZapOptions configures a zap-backed logger.
type ZapOptions struct {
	Writer        io.Writer
	Level         zapcore.Level // default: InfoLevel
	JSON          bool          // false=console, true=json
	AddCaller     bool          // record file:line
	AddStacktrace zapcore.Level // default: ErrorLevel (auto stacktrace for Error+)
	MaxVerbosity  int
}

type zapLogger struct {
	logger       *zap.SugaredLogger
	name         string
	fields       []Field
	verbosity    int
	maxVerbosity int
}

// NewZap creates a logger backed by zap.
func NewZap(opts ZapOptions) Logger {
	writer := opts.Writer
	if writer == nil {
		writer = os.Stdout
	}

	level := opts.Level
	if level == zapcore.DebugLevel && opts.Level == 0 {
		level = zapcore.InfoLevel
	}

	stacktraceLevel := opts.AddStacktrace
	if stacktraceLevel == 0 {
		stacktraceLevel = zapcore.ErrorLevel
	}

	encCfg := zap.NewDevelopmentEncoderConfig()
	if opts.JSON {
		encCfg = zap.NewProductionEncoderConfig()
		encCfg.EncodeTime = zapcore.ISO8601TimeEncoder
	}

	var encoder zapcore.Encoder
	if opts.JSON {
		encoder = zapcore.NewJSONEncoder(encCfg)
	} else {
		encoder = zapcore.NewConsoleEncoder(encCfg)
	}

	core := zapcore.NewCore(
		encoder,
		zapcore.AddSync(writer),
		level,
	)

	zapOpts := []zap.Option{
		zap.AddStacktrace(stacktraceLevel),
	}
	if opts.AddCaller {
		zapOpts = append(zapOpts, zap.AddCaller())
	}

	l := zap.New(core, zapOpts...).Sugar()
	return &zapLogger{
		logger:       l,
		maxVerbosity: opts.MaxVerbosity,
	}
}

func (l *zapLogger) Debug(msg string, fields ...Field) {
	if l.verbosity > 0 && l.verbosity > l.maxVerbosity {
		return
	}
	l.logger.Debugw(l.namedMessage(msg), l.kvPairs(fields...)...)
}

func (l *zapLogger) Info(msg string, fields ...Field) {
	if l.verbosity > 0 && l.verbosity > l.maxVerbosity {
		return
	}
	l.logger.Infow(l.namedMessage(msg), l.kvPairs(fields...)...)
}

func (l *zapLogger) Warn(msg string, fields ...Field) {
	l.logger.Warnw(l.namedMessage(msg), l.kvPairs(fields...)...)
}

func (l *zapLogger) Error(err error, msg string, fields ...Field) {
	all := fields
	if err != nil {
		all = append(all, Err(err))
	}
	l.logger.Errorw(l.namedMessage(msg), l.kvPairs(all...)...)
}

func (l *zapLogger) With(fields ...Field) Logger {
	clone := l.clone()
	clone.fields = append(clone.fields, fields...)
	return clone
}

func (l *zapLogger) WithName(name string) Logger {
	if name == "" {
		return l
	}
	clone := l.clone()
	if clone.name == "" {
		clone.name = name
	} else {
		clone.name = clone.name + "." + name
	}
	return clone
}

func (l *zapLogger) V(level int) Logger {
	if level < 0 {
		level = 0
	}
	clone := l.clone()
	clone.verbosity = level
	return clone
}

func (l *zapLogger) clone() *zapLogger {
	clone := *l
	if len(l.fields) > 0 {
		clone.fields = append(make([]Field, 0, len(l.fields)), l.fields...)
	}
	return &clone
}

func (l *zapLogger) namedMessage(msg string) string {
	if l.name == "" {
		return msg
	}
	return l.name + ": " + msg
}

func (l *zapLogger) kvPairs(runtime ...Field) []any {
	out := make([]any, 0, (len(l.fields)+len(runtime)+1)*2)
	if l.name != "" {
		out = append(out, "logger", l.name)
	}
	for _, f := range l.fields {
		out = append(out, f.Key, f.Value)
	}
	for _, f := range runtime {
		out = append(out, f.Key, f.Value)
	}
	return out
}
