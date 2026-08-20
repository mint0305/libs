package auth

import (
	"crypto/rsa"
	"fmt"
)

var publicKey *rsa.PublicKey
var privateKey *rsa.PrivateKey

// InitKeys initializes the JWT key pair from base64-encoded strings.
// Must be called during application startup before any JWT operations.
func InitKeys(privateKeyStr, publicKeyStr string) error {
	if privateKeyStr == "" || publicKeyStr == "" {
		return fmt.Errorf("jwt.private-key and jwt.public-key are required")
	}
	priv, err := FromPrivateKeyString(privateKeyStr)
	if err != nil {
		return fmt.Errorf("parse jwt private key: %w", err)
	}
	pub, err := FromPublicKeyString(publicKeyStr)
	if err != nil {
		return fmt.Errorf("parse jwt public key: %w", err)
	}
	privateKey = priv
	publicKey = pub
	return nil
}

func PublicKey() (*rsa.PublicKey, error) {
	if publicKey == nil {
		return nil, fmt.Errorf("jwt keys not initialised: call auth.InitKeys at startup")
	}
	return publicKey, nil
}

func PrivateKey() (*rsa.PrivateKey, error) {
	if privateKey == nil {
		return nil, fmt.Errorf("jwt keys not initialised: call auth.InitKeys at startup")
	}
	return privateKey, nil
}
