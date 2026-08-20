import subprocess
from collections.abc import Sequence
from dataclasses import dataclass


@dataclass
class Output:
    stdout: str
    stderr: str
    return_code: int

    @property
    def ok(self) -> bool:
        return self.return_code == 0


def run(
    cmd: str | Sequence[str],
    *,
    shell: bool = False,
    capture: bool = True,
    cwd: str | None = None,
) -> Output:
    if isinstance(cmd, str) and not shell:
        cmd = cmd.split()

    result = subprocess.run(
        cmd,
        shell=shell,
        capture_output=capture,
        text=True,
        cwd=cwd,
    )

    return Output(
        stdout=result.stdout or "",
        stderr=result.stderr or "",
        return_code=result.returncode,
    )
