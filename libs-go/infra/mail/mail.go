package mail

import (
	"crypto/tls"
	"fmt"
	"log"
	"strings"
	"time"

	"gopkg.in/gomail.v2"
)

// Config defines the email sender configuration.
type Config struct {
	Host          string
	Port          int
	Username      string
	Password      string
	From          string
	SkipTLSVerify bool
}

// Message defines an email message.
type Message struct {
	To      []string // Required recipients.
	Cc      []string
	Bcc     []string
	Subject string
	Body    string
	Html    bool
	Headers map[string]string
}

// MailSender represents a mail sender with connection pooling
type MailSender struct {
	Channel chan *gomail.Message
	config  Config
}

// Close closes the mail sender channel
func (mailSender *MailSender) Close() {
	close(mailSender.Channel)
}

// Send sends a message asynchronously
func (mailSender *MailSender) Send(message Message) {
	m := gomail.NewMessage()
	m.SetHeader("Subject", message.Subject)
	m.SetHeader("To", message.To...)
	m.SetHeader("Cc", message.Cc...)
	m.SetHeader("Bcc", message.Bcc...)
	m.SetHeader("From", mailSender.config.From)
	if message.Html {
		m.SetBody("text/html", message.Body)
	} else {
		m.SetBody("text/plain", message.Body)
	}

	// Add custom headers if provided
	for key, value := range message.Headers {
		m.SetHeader(key, value)
	}

	mailSender.Channel <- m
}

// SendSync sends a message synchronously
func (mailSender *MailSender) SendSync(message Message) error {
	m := gomail.NewMessage()
	m.SetHeader("Subject", message.Subject)
	m.SetHeader("To", message.To...)
	m.SetHeader("Cc", message.Cc...)
	m.SetHeader("Bcc", message.Bcc...)
	m.SetHeader("From", mailSender.config.From)
	if message.Html {
		m.SetBody("text/html", message.Body)
	} else {
		m.SetBody("text/plain", message.Body)
	}

	// Add custom headers if provided
	for key, value := range message.Headers {
		m.SetHeader(key, value)
	}

	dialer := gomail.NewDialer(mailSender.config.Host, mailSender.config.Port, mailSender.config.Username, mailSender.config.Password)
	dialer.TLSConfig = &tls.Config{InsecureSkipVerify: mailSender.config.SkipTLSVerify}

	sender, err := dialer.Dial()
	if err != nil {
		return fmt.Errorf("failed to dial SMTP server: %w", err)
	}
	defer sender.Close()

	if err := gomail.Send(sender, m); err != nil {
		return fmt.Errorf("failed to send email: %w", err)
	}

	return nil
}

// NewMailSender creates a new mail sender
func NewMailSender(config Config) MailSender {
	mailSender := MailSender{Channel: make(chan *gomail.Message), config: config}

	go func() {
		dialer := gomail.NewDialer(config.Host, config.Port, config.Username, config.Password)
		dialer.TLSConfig = &tls.Config{InsecureSkipVerify: config.SkipTLSVerify}

		var s gomail.SendCloser
		var err error
		open := false
		for {
			select {
			case m, ok := <-mailSender.Channel:
				if !ok {
					return
				}
				if !open {
					if s, err = dialer.Dial(); err != nil {
						log.Printf("Failed to dial SMTP server: %v", err)
						continue
					}
					open = true
				}
				if err := gomail.Send(s, m); err != nil {
					log.Printf("Failed to send email: %v", err)
				}
			case <-time.After(30 * time.Second):
				if open {
					if err := s.Close(); err != nil {
						log.Printf("Failed to close SMTP connection: %v", err)
					}
					open = false
				}
			}
		}
	}()

	return mailSender
}

// SendSimpleEmail sends a simple email with minimal configuration
func SendSimpleEmail(config Config, to, subject, body string) error {
	message := Message{
		To:      []string{to},
		Subject: subject,
		Body:    body,
	}

	sender := NewMailSender(config)
	defer sender.Close()

	return sender.SendSync(message)
}

// DeduplicateEmails removes duplicate email addresses from a slice.
// It performs case-insensitive comparison while preserving the original case
// of the first occurrence, trims whitespace, and filters out empty strings.
func DeduplicateEmails(emails []string) []string {
	seen := make(map[string]bool)
	result := make([]string, 0, len(emails))
	for _, email := range emails {
		// Trim whitespace
		email = strings.TrimSpace(email)
		// Skip empty emails
		if email == "" {
			continue
		}
		// Use lowercase for case-insensitive comparison
		emailLower := strings.ToLower(email)
		if !seen[emailLower] {
			seen[emailLower] = true
			// Preserve original case
			result = append(result, email)
		}
	}
	return result
}

