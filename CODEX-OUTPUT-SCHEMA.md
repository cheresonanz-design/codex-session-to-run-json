# Codex --output-schema example for catching a swapped final JSON reply

[Deutsch](#deutsch) · [Python script](check-codex-reply.py) · [Offline tests](test_codex_reply.py) · [All tools](README.md)

Two tasks finish in separate folders. Both replies are valid JSON. The next step picks up yesterday’s answer. How can you catch the mix-up before passing it on?

This example gives each invocation a fresh folder and a unique label. It asks for that label in the final reply and checks it against the original folder name. The label is public. Anyone who knows it can copy it. Use this to catch accidental swaps. It cannot prove who wrote a file or whether the work was done.

Free for personal use. This example is separate from the v1.1 release archives.

## Try it without Codex

Review and save [check-codex-reply.py](check-codex-reply.py) with **Download raw file**. Run the command from its folder with Python 3.10 or later. Use `python3` if that is your Python command. The demo uses fictional replies in memory. It needs no package install, account, API key or upload.

```sh
python check-codex-reply.py demo
```

| Label in reply | Status in reply | Finding | Check exit |
|---|---|---|---|
| today | reported_done | matched_report_only | 0 |
| yesterday | reported_done | wrong_run | 1 |
| today | blocked | blocked | 2 |
| today | needs_review | needs_review | 2 |

The demo checks all four cases and exits 0 if all four behaved as expected. To run the file tests, save [test_codex_reply.py](test_codex_reply.py) in the same folder and run `python test_codex_reply.py`.

## Use it with codex exec

This optional example starts a real Codex task. Your provider’s usage rules apply. Run it in a trusted, disposable Git project with no sensitive files. Each time, start at `init`. Keep the original folder path for `check`. Reusing the folder can make an old answer pass. Keep the exact process exit code.

- `init` creates a new working folder under the system temporary directory and writes `schema.json`. All three fields are required. The schema allows only that run’s label.
- `--output-schema` requests the shape. `-o` saves the final message in `final.json`. Adding `--json` produces an event stream on standard output. Reading the first JSON event can give you an intermediate result. See the [Codex guide](https://learn.chatgpt.com/docs/non-interactive-mode) and [one report for CLI 0.125.0](https://github.com/openai/codex/issues/19816).
- `check` accepts exactly this example format. It reads a regular UTF-8 file of up to 65,536 bytes, allows a leading UTF-8 BOM, rejects duplicate keys and requires a nonblank summary. It prints only a finding. Review the saved reply separately.

### PowerShell

```powershell
& {
    $ErrorActionPreference = 'Stop'
    Get-Command codex -ErrorAction Stop | Out-Null
    $dir = python check-codex-reply.py init
    if ($LASTEXITCODE -ne 0 -or !$dir) { throw 'init failed' }
    Write-Output $dir
    codex exec --ephemeral --sandbox read-only --output-schema "$dir/schema.json" -o "$dir/final.json" "Test only. Use reported_done and write Example only as the summary. Do not use tools."
    $producer = $LASTEXITCODE
    python check-codex-reply.py check "$dir" $producer
    if ($LASTEXITCODE -ne 0) { throw 'Stop and inspect this run' }
}
```

### Bash

```bash
(
  dir=$(python3 check-codex-reply.py init) || exit 1
  printf '%s\n' "$dir"
  producer=0
  codex exec --ephemeral --sandbox read-only --output-schema "$dir/schema.json" -o "$dir/final.json" "Test only. Use reported_done and write Example only as the summary. Do not use tools." || producer=$?
  python3 check-codex-reply.py check "$dir" "$producer"
)
```

For the commands above, expect a file like this with your own label.

```json
{
  "run_label": "19e1515ff73a40b4a30ac1f3935cf5d4",
  "status": "reported_done",
  "summary": "Example only"
}
```

A nonzero producer exit gives `producer_failed`. An unreadable or missing file gives `cannot_read_final`. Wrong labels, malformed replies and invalid fields stop the check with exit 1. A valid request for review or a block stops it with exit 2. A matching self-report gives exit 0. A false statement under the right label can still pass. Keep temporary files local and remove the specific test folders after reviewing them.

**One more check.** If the reply says a file was delivered, open that file and compare it with an independent reference. Try the [five fictional file checks](FILE-CHECK.md). If you need repeated checks, [compare the free tools and Agent Run Audit](https://losbrief-reinigung.alert-crab-1890.chatgpt.site/agent-run-audit-en#price-fit-en). The paid checker uses a separate `run.json` record. It does not import this reply.

Tested with Python 3.12.10 and Codex CLI 0.180.0-alpha.5.1 using a local simulated response. No model quality was tested.

## Deutsch

**Zwei gültige Antworten, eine davon vertauscht.** Gestern und heute hat Codex jeweils eine JSON-Datei geschrieben. Was passiert, wenn der nächste Schritt die Datei von gestern liest?

Laden Sie [das Python-Skript](check-codex-reply.py) über **Download raw file** herunter und lesen Sie es vor dem Start. Wechseln Sie in den Ordner der Datei. Für die kostenlose Probe reicht Python ab 3.10. Sie brauchen weder ein Konto noch ein Zusatzpaket. Alle vier Beispiele laufen lokal mit erfundenen Daten.

```sh
python check-codex-reply.py demo
```

| Kennung | Rückmeldung | Befund | Prüfcode |
|---|---|---|---|
| heute | als erledigt gemeldet | matched_report_only | 0 |
| gestern | als erledigt gemeldet | wrong_run | 1 |
| heute | blockiert | blocked | 2 |
| heute | Prüfung erforderlich | needs_review | 2 |

Das Beispiel ist für die persönliche Nutzung kostenlos und separat von den Archiven der Version 1.1 erhältlich. Die Demo endet mit 0, wenn alle vier Befunde stimmen. Für die Dateitests zusätzlich [test_codex_reply.py](test_codex_reply.py) im selben Ordner speichern und `python test_codex_reply.py` starten.

### Mit der eigenen Codex-CLI ausprobieren

Die Beispiele für [PowerShell](#powershell) und [Bash](#bash) führen einen echten Codex-Auftrag aus. Dabei gelten die Nutzungskonditionen Ihres Anbieters. Wählen Sie ein vertrauenswürdiges Git-Testprojekt ohne vertrauliche Daten. Nutzen Sie immer den gesamten Befehlsblock.

1. `init` legt im temporären Verzeichnis einen neuen Ordner mit zufälliger Kennung an. In `schema.json` sind `run_label`, `status` und `summary` Pflichtfelder. **Für jeden Versuch einen neuen Ordner verwenden.** Bei Wiederverwendung kann eine alte Antwort die Prüfung bestehen.
2. `--output-schema` gibt die Form vor. `-o` speichert die letzte Antwort als `final.json`. Der Ereignisstrom von `--json` kann Zwischenstände enthalten. Verwenden Sie für die Prüfung die gespeicherte Schlussantwort und den unmittelbar gesicherten Exitcode des Prozesses.
3. `check` prüft die Kennung anhand des ursprünglichen Ordnernamens. Es akzeptiert ausschließlich dieses Beispielformat, maximal 65.536 Byte UTF-8 mit optionaler BOM, ohne doppelte Schlüssel und mit ausgefüllter Kurzbeschreibung. Es gibt nur den Befund aus.

`producer_failed` meldet einen fehlgeschlagenen Prozess. `cannot_read_final` bedeutet, dass die Schlussdatei fehlt oder sich nicht lesen lässt. Fehler an der Datei oder der Kennung führen zu Prüfcode 1. Bei Blockade oder Prüfbedarf gilt Code 2. Bei Code 0 passt die Erfolgsmeldung zur Kennung. Jeder mit Kenntnis der Kennung kann sie übernehmen. Die tatsächliche Arbeit bleibt separat zu prüfen. Bewahren Sie die Daten lokal auf und entfernen Sie nach der Kontrolle die dafür angelegten Testordner.

Getestet mit Python 3.12.10 und Codex CLI 0.180.0-alpha.5.1. Die Antwort kam von einem lokalen Testdienst. Die Qualität eines Modells wurde dabei nicht geprüft.

**Wurde die versprochene Datei geliefert?** Prüfen Sie ihren Inhalt gegen eine unabhängig gewählte Referenz. Probieren Sie die [fünf fiktiven Dateiprüfungen](FILE-CHECK.md#deutsch) aus. Für wiederkehrende Prüfungen gibt es einen [Vergleich der Gratiswerkzeuge mit Agent Run Audit](https://losbrief-reinigung.alert-crab-1890.chatgpt.site/agent-run-audit?lang=de#price-fit-de). Das Kaufpaket arbeitet mit einer separaten `run.json`. Diese Schlussantwort lässt sich dort nicht direkt einlesen.
