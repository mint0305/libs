package sys

import (
	"errors"
	"fmt"
	"os"
)

func MustEnv(key string) (string, error) {
	env, b := os.LookupEnv(key)
	if !b {
		return "", errors.New(fmt.Sprintf("Error read System Env variable: %s", env))
	}
	return env, nil
}

func SetEnv(k, v string) {
	err := os.Setenv(k, v)
	if err != nil {
		return
	}
}
