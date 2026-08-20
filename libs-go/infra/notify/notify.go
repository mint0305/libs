package notify

import (
	"context"
	"crypto/tls"
	_ "embed"
	"fmt"
	"net/http"
	"strings"

	"github.com/go-resty/resty/v2"
	"github.com/google/uuid"
)

type DingConfig struct {
	Url          string `yaml:"url"`
	ClientId     string `yaml:"clientId"`
	ClientSecret string `yaml:"clientSecret"`
	PlatformId   int32  `yaml:"platformId"`
	TemplateId   int32  `yaml:"templateId"`
}

type DingMessageSender struct {
	PlatformId   int32
	TemplateId   int32
	ClientSecret string
	ClientId     string
	Url          string
}

func NewDingSender(dingCfg DingConfig) DingMessageSender {
	return DingMessageSender{
		Url:          dingCfg.Url,
		ClientId:     dingCfg.ClientId,
		ClientSecret: dingCfg.ClientSecret,
		PlatformId:   dingCfg.PlatformId,
		TemplateId:   dingCfg.TemplateId,
	}
}

type DingPushResult struct {
	StatusCode int32  `json:"statusCode"`
	Message    string `json:"message"`
}

type DingPushMessage struct {
	To         string                 `json:"To"`
	UnionId    string                 `json:"UnionId"`
	BatchId    string                 `json:"BatchId"`
	PlatformId int32                  `json:"PlatformId"`
	TemplateId int32                  `json:"TemplateId"`
	Data       string                 `json:"Data"`
	Params     map[string]interface{} `json:"Params"`
}

// SendContext implements the Notifier interface.
func (s DingMessageSender) SendContext(ctx context.Context, to []string, msg string) error {
	return s.Send(to, msg)
}

// Send sends a DingTalk notification.
func (s DingMessageSender) Send(to []string, msg string) error {

	m := DingPushMessage{
		To:         strings.Join(to, ","),
		UnionId:    uuid.NewString(),
		BatchId:    uuid.NewString(),
		PlatformId: s.PlatformId,
		TemplateId: s.TemplateId,
		Data:       msg,
	}

	tr := &http.Transport{
		TLSClientConfig: &tls.Config{
			InsecureSkipVerify: true,
		},
	}

	client := resty.New()
	client.SetTransport(tr)

	resp, err := client.R().
		SetHeader("Content-Type", "application/json").
		SetHeader("ClientId", s.ClientId).
		SetHeader("Serect", s.ClientSecret).
		SetBody(m).
		SetResult(&DingPushResult{}).
		Post(s.Url)

	if err != nil {
		return fmt.Errorf("dingtalk request failed: %w", err)
	}

	r := resp.Result().(*DingPushResult)
	if r.StatusCode >= 400 {
		return fmt.Errorf("dingtalk returned status %d: %s", r.StatusCode, r.Message)
	}

	return nil
}

