# Shell Command Execution Pattern

## Rule

Use `libs/core/sh` as a small command execution boundary for CLI and build tooling.

## API Choice

- Use `sh.Run(ctx, name, args, opts)` or `sh.RunQuiet`/`sh.RunPrint` for ordinary commands with fixed arguments.
- Use `sh.Shell(ctx, script, opts)` or `sh.ShellQuiet`/`sh.ShellPrint` only when the command needs shell syntax such as pipes, redirects, glob expansion, `sed`, `awk`, or remote shell snippets.
- Keep tool-specific actions such as downloading files or checking service state in the calling tool package, not in `libs/core/sh`.

## Error Handling

- Check `Result.IsError()` and return or log `Result.OutputError()`.
- Use `Result.ExitCode` for commands where non-zero status is part of normal control flow.
- Do not add panic-oriented helpers to `libs/core/sh`; callers decide whether a failure should return, log, or exit.
