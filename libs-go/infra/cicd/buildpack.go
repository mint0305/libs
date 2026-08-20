package cicd

type ClusterName string

const (
	K8s01 ClusterName = "k8s01"
	K8s02 ClusterName = "k8s02"
	K8s03 ClusterName = "k8s03"
	K8s04 ClusterName = "k8s04"
)

type BuildTemplate string

const (
	GradleJava  BuildTemplate = "gradle-java"
	MavenJava   BuildTemplate = "maven-java"
	NodejsNginx BuildTemplate = "nodejs-nginx"
	Go          BuildTemplate = "go"
	Python      BuildTemplate = "python"
)
