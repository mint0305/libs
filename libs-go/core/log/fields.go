package log

import (
	"fmt"
	"time"
)

func String(key, value string) Field {
	return Field{Key: key, Value: value}
}

func Int(key string, value int) Field {
	return Field{Key: key, Value: value}
}

func Int64(key string, value int64) Field {
	return Field{Key: key, Value: value}
}

func Bool(key string, value bool) Field {
	return Field{Key: key, Value: value}
}

func Duration(key string, value time.Duration) Field {
	return Field{Key: key, Value: value}
}

func Any(key string, value any) Field {
	return Field{Key: key, Value: value}
}

func KV(key string, value any) Field {
	return Field{Key: key, Value: value}
}

func KVs(keyvals ...any) []Field {
	if len(keyvals) == 0 {
		return nil
	}

	fields := make([]Field, 0, (len(keyvals)+1)/2)
	for i := 0; i < len(keyvals); i += 2 {
		key := fmt.Sprint(keyvals[i])
		value := any("<missing>")
		if i+1 < len(keyvals) {
			value = keyvals[i+1]
		}
		fields = append(fields, Field{Key: key, Value: value})
	}
	return fields
}

func Err(err error) Field {
	return Field{Key: "error", Value: err}
}
