package auth_test

import (
	"testing"

	"common.libs/auth"
	"github.com/golang-jwt/jwt/v5"
)

const testPrivateKey = "MIIEpAIBAAKCAQEA61KFefW4wdQ4l/Eg6IKo43QuI6Kqg9DwqLQWr51iuFdSjwWSm3uhFu94uYoDOSD8iadTP6QTwYa10BTDbEQ9VDupztkqKdEZEQW+LHUXXdVYrUpIDGPOKk4HEC+Xsk6pCI11nq6oZRRd0HwxL9cQDbGyiX9d6uTvdC0mqLktbWRM5U19ZgHwz2Q3Rztj89COG0ilANxSDLSDltCPyngA7YxiQKXueBPKx55YxsHj9lqUR6YFFpTvR8GrILWeByew4UnObnNCgZ40AAKQhiDMR4T8ujAit6chf4CA4lfTXjQe9KH9I1fEg2lrlvhP2w6CTIeVKQF7SmCOEWq6XFH84QIDAQABAoIBABLXWFsHtsuEIaTeuE8NeRa/DFurkEH+Fmq3gpJ8hDU0vqY3YMHkr+TtdwnJ+FCYaMfftw1jJnbKAaAfrXbrbsqh/UpTvmm7NWnUvyGBnYWUiaVUS3j8e7sM5MlhuiBbZnLKGrcCDncLXqiM7QZCzqT+C4ixQzSFsHtpiw0ayH2X0S7FZbOQYbfuRaA/xydYDvQ+EpFVFmoEhdYZFoEECdCuRzQrravUGS7EWzUJf6GfiKb7Del9I/80XYLQ+SufZU6Tf1059zKy7kcc+r0FoA343uML3YsMCy4lMkoYBf3wbUx588W0maCUPOuxXMjCbcyQPGPqF6m4srPtp+bSyfECgYEA/+1ezlEwsk0gRf4w+fNhfrvGZ1RBEfUVW7A+XaQebWYrVW/DZ286qYufXiuP0dEOgEZ2XseuJDDgrqNy0lszyFh3z1Mq5X08yoCl+MlswJXbYJVWmyMXDsVnXYRqU4sjSz2LUX8klMvhDrHZR60iOGawIKiCkf4DA+/wwb9qWGkCgYEA62Omswj1PExU0fmVMdqD/+3rBXBrZviCtSvKv27oMLYZyhbjcBFJlZlZUobEm6WvflkwSgMuSsLyXlX83yIZvxdDy9HtRMYfFjDWgfQVbxTdAJCVozLDmyPA4oOjKtzpnVvFRMcNeDsR+uik/cHfbijTOZuu83SGNSYnnS+sMbkCgYBG2pDEzfWNZ4zn09f7W0ZCr/nd4ZWiQxgGqmSZyDYkU4TrwmV23XSAPAeDKsxGanp5SQi8dMvheSa7MsU3N8i+Tr/cxkm5/1I1Pii1GA7jwplZw/6WNMDNdhmH6oEFYCAFVKSdi3W1PDyytMpS7bvroYJhiEWd5ZUwId2lxjjLAQKBgQCsRqGxtOOvPvpxNyZvd0tWm21/7Jheo5EeQa/Azc4YIJ7dXkUVN0HQwIw0Lzhj5i573ZDPCmbuBqHWUz6gnFeVmNRgrwLla89CsXm9YMPzKaTaDffGmpe4ysEXx1o7O7WrGohVXw3HqgvtxClFI4iAGlcFeaDgw66Z5ZPmogZ32QKBgQCw1bvOrpWjjKFpYTY0jSSgxMvIXKagdIo8wnFNIpV8lv737VS7Kfad1q8TIiCH1mf9DIlj+3XX1RuVntS61c+huFHzCBXsCqPXuzZhpB02397GP2QRYdzVi8XNsC/KqZ3b/NGFapjzaltu0divtiJI+SiJxIaT8usW5UmdFWRhSQ=="
const testPublicKey = "MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEA61KFefW4wdQ4l/Eg6IKo43QuI6Kqg9DwqLQWr51iuFdSjwWSm3uhFu94uYoDOSD8iadTP6QTwYa10BTDbEQ9VDupztkqKdEZEQW+LHUXXdVYrUpIDGPOKk4HEC+Xsk6pCI11nq6oZRRd0HwxL9cQDbGyiX9d6uTvdC0mqLktbWRM5U19ZgHwz2Q3Rztj89COG0ilANxSDLSDltCPyngA7YxiQKXueBPKx55YxsHj9lqUR6YFFpTvR8GrILWeByew4UnObnNCgZ40AAKQhiDMR4T8ujAit6chf4CA4lfTXjQe9KH9I1fEg2lrlvhP2w6CTIeVKQF7SmCOEWq6XFH84QIDAQAB"

func TestInitKeysAndGenerateToken(t *testing.T) {
	if err := auth.InitKeys(testPrivateKey, testPublicKey); err != nil {
		t.Fatalf("InitKeys error: %v", err)
	}

	privKey, err := auth.PrivateKey()
	if err != nil {
		t.Fatalf("PrivateKey() error: %v", err)
	}
	token, err := auth.GenJwt(map[string]interface{}{"sub": "test@example.com"}, privKey)
	if err != nil {
		t.Fatalf("GenJwt error: %v", err)
	}
	if token == "" {
		t.Fatal("token should not be empty")
	}

	pubKey, err := auth.PublicKey()
	if err != nil {
		t.Fatalf("PublicKey() error: %v", err)
	}
	claims, err := auth.ParseMap(token, pubKey)
	if err != nil {
		t.Fatalf("ParseMap error: %v", err)
	}
	if claims["sub"] != "test@example.com" {
		t.Fatalf("expected sub=test@example.com, got %v", claims["sub"])
	}
}

func TestGenJwtAcceptsMapClaims(t *testing.T) {
	if err := auth.InitKeys(testPrivateKey, testPublicKey); err != nil {
		t.Fatalf("InitKeys error: %v", err)
	}

	privKey, err := auth.PrivateKey()
	if err != nil {
		t.Fatalf("PrivateKey() error: %v", err)
	}

	token, err := auth.GenJwt(jwt.MapClaims{"sub": "test@example.com"}, privKey)
	if err != nil {
		t.Fatalf("GenJwt error: %v", err)
	}
	if token == "" {
		t.Fatal("token should not be empty")
	}
}

func TestInitKeysMissing(t *testing.T) {
	// Reset keys by testing with empty values — this tests error path
	err := auth.InitKeys("", "")
	if err == nil {
		t.Fatal("expected error for empty keys")
	}
}
