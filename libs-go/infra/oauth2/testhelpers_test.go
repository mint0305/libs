package oauth2

import (
	infraconfig "common.libs/config"

	"gopkg.in/yaml.v3"
)

func newTestEnv(data map[string]interface{}) *infraconfig.Environment {
	raw, err := yaml.Marshal(data)
	if err != nil {
		panic(err)
	}
	env, err := infraconfig.LoadEnvironmentFromYAML(raw)
	if err != nil {
		panic(err)
	}
	return env
}
