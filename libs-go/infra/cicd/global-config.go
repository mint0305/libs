package cicd

import (
	"log"
)

func DefaultRunImage(bt BuildTemplate, sdkVersion string) string {
	switch bt {
	case GradleJava:
		return RunImageJava(sdkVersion)
	case MavenJava:
		return RunImageJava(sdkVersion)
	case NodejsNginx:
		return "sta-harbor.NEED_TO_CHANGE.com/library/nginx:1.29.3-alpine3.22"
	case Go:
		// return "sta-harbor.NEED_TO_CHANGE.com/library/debian:bookworm-20250908"
		return "sta-harbor.NEED_TO_CHANGE.com/library/alpine:3.22.2"
	case Python:
		return RunImagePython(sdkVersion)
	default:
		log.Fatalf("Unknown Build Template: %s", bt)
		return ""
	}
}

func RunImageJava(javaVersion string) string {
	var jreImageMap map[string]string = map[string]string{
		"8":  "sta-harbor.NEED_TO_CHANGE.com/library/eclipse-temurin:8u462-b08-jre-noble",
		"11": "sta-harbor.NEED_TO_CHANGE.com/library/eclipse-temurin:11.0.28_6-jre-noble",
		"17": "sta-harbor.NEED_TO_CHANGE.com/library/eclipse-temurin:17.0.16_8-jre-noble",
		"21": "sta-harbor.NEED_TO_CHANGE.com/library/eclipse-temurin:21.0.8_9-jre-noble",
		"25": "sta-harbor.NEED_TO_CHANGE.com/library/eclipse-temurin:25_36-jre-noble",
	}

	jreImage, exists := jreImageMap[javaVersion]

	if !exists {
		log.Fatalf("Unknown javaVersion: %s", javaVersion)
	}
	return jreImage
}

func RunImagePython(pythonVersion string) string {
	var pythonImageMap map[string]string = map[string]string{
		"38":  "sta-harbor.NEED_TO_CHANGE.com/library/python:3.8-slim",
		"39":  "sta-harbor.NEED_TO_CHANGE.com/library/python:3.9-slim",
		"310": "sta-harbor.NEED_TO_CHANGE.com/library/python:3.10-slim",
		"311": "sta-harbor.NEED_TO_CHANGE.com/library/python:3.11.14-slim-trixie",
		"312": "sta-harbor.NEED_TO_CHANGE.com/library/python:3.12-slim",
		"313": "sta-harbor.NEED_TO_CHANGE.com/library/python:3.13-slim",
	}

	pythonImage, exists := pythonImageMap[pythonVersion]

	if !exists {
		log.Fatalf("Unknown python-version: %s", pythonVersion)
	}
	return pythonImage
}
