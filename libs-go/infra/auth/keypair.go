package auth

import (
	"crypto/rand"
	"crypto/rsa"
	"crypto/x509"
	"encoding/base64"
	"encoding/pem"

	corelog "common.libs/core/log"
)

func ToString(privateKey *rsa.PrivateKey, publicKey *rsa.PublicKey) (string, string) {
	publicKeyBytes, err := x509.MarshalPKIXPublicKey(publicKey)
	if err != nil {
		return "", ""
	}

	privateKeyBytes := x509.MarshalPKCS1PrivateKey(privateKey)

	return base64.StdEncoding.EncodeToString(publicKeyBytes), base64.StdEncoding.EncodeToString(privateKeyBytes)
}

func FromPublicKeyString(publicKey string) (*rsa.PublicKey, error) {
	publicKeyBytes, err := base64.StdEncoding.DecodeString(publicKey)
	if err != nil {
		return nil, err
	}
	parsedKey, err := x509.ParsePKIXPublicKey(publicKeyBytes)
	if err != nil {
		return nil, err
	}
	rsaKey, ok := parsedKey.(*rsa.PublicKey)
	if !ok {
		return nil, err
	}
	return rsaKey, nil
}

func FromPrivateKeyString(privateKeyStr string) (*rsa.PrivateKey, error) {
	privateKeyBytes, err := base64.StdEncoding.DecodeString(privateKeyStr)
	if err != nil {
		return nil, err
	}
	return x509.ParsePKCS1PrivateKey(privateKeyBytes)
}

func FromString(privateKeyStr string, publicKeyStr string) (*rsa.PrivateKey, *rsa.PublicKey, error) {
	privateKey, err := FromPrivateKeyString(privateKeyStr)
	if err != nil {
		return nil, nil, err
	}
	publicKey, err := FromPublicKeyString(publicKeyStr)
	if err != nil {
		return nil, nil, err
	}
	return privateKey, publicKey, nil
}

// GenerateKeyPair generates an RSA key pair for JWT signing
func GenerateKeyPair(bits int) (*rsa.PrivateKey, *rsa.PublicKey, error) {
	privateKey, err := rsa.GenerateKey(rand.Reader, bits)
	if err != nil {
		corelog.Error(err, "failed to generate key pair")
		return nil, nil, err
	}

	publicKey := &privateKey.PublicKey
	return privateKey, publicKey, nil
}

// ExportPublicKey exports the RSA public key in PEM format
func ExportPublicKey(publicKey *rsa.PublicKey) ([]byte, error) {
	publicKeyBytes, err := x509.MarshalPKIXPublicKey(publicKey)
	if err != nil {
		return nil, err
	}

	publicKeyPEM := pem.EncodeToMemory(&pem.Block{
		Type:  "PUBLIC KEY",
		Bytes: publicKeyBytes,
	})

	return publicKeyPEM, nil
}

