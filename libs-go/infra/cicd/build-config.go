package cicd

import (
	"common.libs/core/codec"
	"common.libs/core/file"
	"fmt"
	"os"
	"path/filepath"
)

// BuildpackDir is the directory (relative to the repo root) that contains
// per-application buildpack YAML configs named "<app>.yaml".
// Callers MUST invoke the binary from the repo root (the parent of ops-platform/).
// Override at startup via the BUILDPACK_DIR environment variable, e.g.:
//
//	export BUILDPACK_DIR=ops-infra/buildpack
var BuildpackDir = func() string {
	if dir := os.Getenv("BUILDPACK_DIR"); dir != "" {
		return dir
	}
	return "ops-infra/buildpack"
}()

type BuildConfig struct {
	BuildTemplate BuildTemplate          `yaml:"build-template"`
	BuildCommand  string                 `yaml:"build-command"`
	RunCommand    string                 `yaml:"run-command"`
	RuntimeImage  string                 `yaml:"runtime-image"`
	RepoPath      string                 `yaml:"repo-path"`
	Cluster       map[string]ClusterName `yaml:"cluster"`
	Properties    map[string]string      `yaml:"properties"`
	Env           []NameValuePair        `yaml:"env"`
	Copy          []CopyPair             `yaml:"copy"`
}

type CopyPair struct {
	From string `yaml:"from"`
	Into string `yaml:"into"`
}

type NameValuePair struct {
	Name  string `yaml:"name"`
	Value string `yaml:"value"`
}

func (buildConfig *BuildConfig) PropDefault(key string, value string) string {
	v, exists := buildConfig.Properties[key]
	if !exists {
		return value
	}
	return v
}

func (buildConfig *BuildConfig) PropAssert(key string) (string, error) {
	value, exists := buildConfig.Properties[key]
	if !exists {
		return "", fmt.Errorf("%s property not found", key)
	}
	return value, nil
}

func (buildConfig *BuildConfig) ParseCluster(profile string) (ClusterName, error) {
	cluster, exists := buildConfig.Cluster[profile]
	if !exists {
		return "", fmt.Errorf("cluster for profile %s not configured", profile)
	}
	return cluster, nil
}

func (buildConfig *BuildConfig) RunImage() (string, error) {
	if buildConfig.RuntimeImage != "" {
		return buildConfig.RuntimeImage, nil
	}
	switch buildConfig.BuildTemplate {
	case GradleJava:
		return buildConfig.runImageJava()
	case MavenJava:
		return buildConfig.runImageJava()
	case NodejsNginx:
		return "sta-harbor.NEED_TO_CHANGE.com/library/nginx:1.29.3-alpine3.22", nil
	case Go:
		return "sta-harbor.NEED_TO_CHANGE.com/library/alpine:3.22.2", nil
	case Python:
		return buildConfig.runImagePython()
	default:
		return "", fmt.Errorf("unknown build template: %s", buildConfig.BuildTemplate)
	}
}

func (buildConfig *BuildConfig) runImageJava() (string, error) {
	javaVersion, exists := buildConfig.Properties["java-version"]
	if !exists {
		return "", fmt.Errorf("java-version property not set")
	}
	return RunImageJava(javaVersion), nil
}

func (buildConfig *BuildConfig) runImagePython() (string, error) {
	pythonVersion, exists := buildConfig.Properties["python-version"]
	if !exists {
		return "", fmt.Errorf("python-version property not set")
	}
	return RunImagePython(pythonVersion), nil
}

func NewBuildConfig(app string) (BuildConfig, error) {
	configPath := filepath.Join(BuildpackDir, app+".yaml")
	if !file.PathExists(configPath) {
		return BuildConfig{}, fmt.Errorf("app config not found: %s", configPath)
	}
	var project BuildConfig
	codec.ParseYamlFile(configPath, &project)
	return project, nil
}
