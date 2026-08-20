package term

import (
	"fmt"
	"os"
)

// ColorType defines ANSI color types.
type ColorType string

const (
	Reset   ColorType = "\033[0m"
	Red     ColorType = "\033[31m"
	Green   ColorType = "\033[32m"
	Yellow  ColorType = "\033[33m"
	Blue    ColorType = "\033[34m"
	Magenta ColorType = "\033[35m"
	Cyan    ColorType = "\033[36m"
	White   ColorType = "\033[37m"
)

// SprintfColor formats a string with color.
func SprintfColor(color ColorType, format string, a ...any) string {
	text := fmt.Sprintf(format, a...)
	return string(color) + text + string(Reset)
}

// PrintfColored prints a colored string.
func PrintfColored(color ColorType, format string, a ...any) {
	fmt.Println(SprintfColor(color, format, a...))
}

// PrintfGreen prints green text.
func PrintfGreen(format string, a ...any) { PrintfColored(Green, format, a...) }

// PrintfRed prints red text.
func PrintfRed(format string, a ...any) { PrintfColored(Red, format, a...) }

// PrintfYellow prints yellow text.
func PrintfYellow(format string, a ...any) { PrintfColored(Yellow, format, a...) }

// SprintlnColor formats a string with color (no trailing newline in the color wrapping).
func SprintlnColor(color ColorType, format string) string {
	return string(color) + format + string(Reset)
}

// PrintlnColored prints a colored string with newline.
func PrintlnColored(color ColorType, format string) {
	fmt.Println(SprintlnColor(color, format))
}

// PrintlnGreen prints green text with newline.
func PrintlnGreen(format string) { PrintlnColored(Green, format) }

// PrintlnRed prints red text with newline.
func PrintlnRed(format string) { PrintlnColored(Red, format) }

// PrintlnYellow prints yellow text with newline.
func PrintlnYellow(format string) { PrintlnColored(Yellow, format) }

// IsTerminal checks if stdout is a terminal.
func IsTerminal() bool {
	_, err := os.Stdout.Stat()
	return err == nil
}

// PrintIfTerminal prints colored output if stdout is a terminal, plain otherwise.
func PrintIfTerminal(color ColorType, format string, a ...any) {
	if IsTerminal() {
		PrintfColored(color, format, a...)
	} else {
		fmt.Printf(format, a...)
	}
}

// ManItems prints a description and a list of commands.
func ManItems(desc string, cmd []string) {
	fmt.Println(desc)
	for _, c := range cmd {
		fmt.Printf("    %s\n", c)
	}
}

// ManItem prints a description and a single command.
func ManItem(desc, cmd string) {
	ManItems(desc, []string{cmd})
}
