package cicd

import (
	"time"
)

type SystemEnv struct {
	RuntimeLayer            string
	DataDir                 string
	BuildpackLaunchTomlPath string
	BuildpackAppTomlPath    string
	CnbLayersDir            string
	Time                    time.Time
	App                     string
	Profile                 string
}
