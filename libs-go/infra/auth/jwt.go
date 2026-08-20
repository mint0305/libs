// Copyright 2017 The Kubernetes Authors.
//
// Licensed under the Apache License, Version 2.0 (the "License");
// you may not use this file except in compliance with the License.
// You may obtain a copy of the License at
//
// http://www.apache.org/licenses/LICENSE-2.0
//
// Unless required by applicable law or agreed to in writing, software
// distributed under the License is distributed on an "AS IS" BASIS,
// WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
// See the License for the specific language governing permissions and
// limitations under the License.

package auth

import (
	"crypto/rsa"
	"encoding/base64"
	"encoding/json"
	"errors"
	"io"
	"math/big"
	"net/http"
	"time"

	"github.com/golang-jwt/jwt/v5"
)

// ParseToken parses a JWT token and extracts claims
func Parse(tokenString string, keyFunc jwt.Keyfunc) (jwt.Claims, error) {
	token, err := jwt.Parse(tokenString, keyFunc)
	if err != nil {
		return nil, err
	}

	if !token.Valid {
		return nil, errors.New("invalid token")
	}

	if claims, ok := token.Claims.(jwt.MapClaims); ok {
		return claims, nil
	}

	return nil, errors.New("failed to parse claims")
}

// ParseUnverified parses a JWT token without verifying the signature
func ParseUnverified(tokenString string) (jwt.Claims, error) {
	token, _, err := jwt.NewParser().ParseUnverified(tokenString, jwt.MapClaims{})
	if err != nil {
		return nil, err
	}

	if claims, ok := token.Claims.(jwt.MapClaims); ok {
		return claims, nil
	}

	return nil, errors.New("failed to parse claims")
}

// GenerateToken creates a JWT token with the given claims and private key
func GenerateToken(claims jwt.Claims, privateKey *rsa.PrivateKey) (string, error) {
	token := jwt.NewWithClaims(jwt.SigningMethodRS256, claims)
	tokenString, err := token.SignedString(privateKey)
	if err != nil {
		return "", err
	}
	return tokenString, nil
}

func ExpireIn(d time.Duration) *jwt.NumericDate {
	return jwt.NewNumericDate(time.Now().Add(d))
}

// GenJwt generates a JWT token with the given struct data
func GenJwt(data interface{}, privateKey *rsa.PrivateKey) (string, error) {
	if privateKey == nil {
		return "", errors.New("private key not initialized")
	}

	claims := jwt.MapClaims{}

	switch m := data.(type) {
	case map[string]interface{}:
		for k, v := range m {
			claims[k] = v
		}
	case jwt.MapClaims:
		for k, v := range m {
			claims[k] = v
		}
	default:
		return "", errors.New("unsupported data type, please use map[string]interface{}")
	}

	return GenerateToken(claims, privateKey)
}

// ParseMap parses a JWT token and extracts data as a struct
func ParseMap(tokenString string, publicKey *rsa.PublicKey) (jwt.MapClaims, error) {
	if publicKey == nil {
		return nil, errors.New("public key not initialized")
	}

	keyFunc := func(token *jwt.Token) (interface{}, error) {
		return publicKey, nil
	}

	claims, err := Parse(tokenString, keyFunc)
	if err != nil {
		return nil, err
	}

	// Convert the parsed claims back into jwt.MapClaims.
	if mapClaims, ok := claims.(jwt.MapClaims); ok {
		// Keep the return type as MapClaims for now instead of decoding into a struct.
		return mapClaims, nil
	}

	return nil, errors.New("failed to parse claims to data")
}

// GetPublicKeyFromJWKS fetches a public key from a JWKS endpoint by key ID
func GetPublicKeyFromJWKS(jwksURL, keyID string) (interface{}, error) {
	// Fetch the JWKS document over HTTP.
	resp, err := http.Get(jwksURL)
	if err != nil {
		return nil, err
	}
	defer resp.Body.Close()

	body, err := io.ReadAll(resp.Body)
	if err != nil {
		return nil, err
	}

	// Decode the JWKS payload.
	var jwks struct {
		Keys []struct {
			Kty string `json:"kty"`
			Kid string `json:"kid"`
			N   string `json:"n"`
			E   string `json:"e"`
		} `json:"keys"`
	}

	if err := json.Unmarshal(body, &jwks); err != nil {
		return nil, err
	}

	// Find the matching key.
	for _, key := range jwks.Keys {
		if key.Kid == keyID && key.Kty == "RSA" {
			// Decode the modulus and exponent.
			nBytes, err := base64.RawURLEncoding.DecodeString(key.N)
			if err != nil {
				return nil, err
			}

			eBytes, err := base64.RawURLEncoding.DecodeString(key.E)
			if err != nil {
				return nil, err
			}

			// Build the RSA public key.
			publicKey := &rsa.PublicKey{
				N: big.NewInt(0).SetBytes(nBytes),
				E: int(big.NewInt(0).SetBytes(eBytes).Int64()),
			}

			return publicKey, nil
		}
	}

	return nil, errors.New("public key not found")
}

// GetFirstPublicKeyFromJWKS fetches the first RSA public key from a JWKS endpoint
func GetFirstPublicKeyFromJWKS(jwksURL string) (interface{}, error) {
	// Fetch the JWKS document over HTTP.
	resp, err := http.Get(jwksURL)
	if err != nil {
		return nil, err
	}
	defer resp.Body.Close()

	body, err := io.ReadAll(resp.Body)
	if err != nil {
		return nil, err
	}

	// Decode the JWKS payload.
	var jwks struct {
		Keys []struct {
			Kty string `json:"kty"`
			Kid string `json:"kid"`
			N   string `json:"n"`
			E   string `json:"e"`
		} `json:"keys"`
	}

	if err := json.Unmarshal(body, &jwks); err != nil {
		return nil, err
	}

	// Find the first RSA public key.
	for _, key := range jwks.Keys {
		if key.Kty == "RSA" {
			// Decode the modulus and exponent.
			nBytes, err := base64.RawURLEncoding.DecodeString(key.N)
			if err != nil {
				return nil, err
			}

			eBytes, err := base64.RawURLEncoding.DecodeString(key.E)
			if err != nil {
				return nil, err
			}

			// Build the RSA public key.
			publicKey := &rsa.PublicKey{
				N: big.NewInt(0).SetBytes(nBytes),
				E: int(big.NewInt(0).SetBytes(eBytes).Int64()),
			}

			return publicKey, nil
		}
	}

	return nil, errors.New("no RSA public key found in JWKS")
}
