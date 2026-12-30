# Codex session JSONL to run.json

Turn one completed step from a saved Codex session into a small record you can inspect. The offline HTML file reads the recorded times and model label. You describe the task, decide whether it worked and can add a relative file path.

**[Download the offline helper (ZIP, 7 KB)](https://github.com/cheresonanz-design/codex-session-to-run-json/releases/download/v1.0/codex-jsonl-1.0.zip)** · [Try a fictional example](#try-it-with-fictional-data) · [Check your format without uploading a log](https://losbrief-reinigung.alert-crab-1890.chatgpt.site/codex-jsonl-check) · [Deutsch](#deutsch)

Free for personal use. No sign-in, API key, browser extension or purchase required. The file works offline. This is an independent tool from CheDataCheck by VeriTakt Collective.

**[Try a session from start to finish (codex-session-starter-1.2.zip)](https://github.com/cheresonanz-design/codex-session-to-run-json/releases/download/v1.2/codex-session-starter-1.2.zip)** · Open [START-HERE.md](START-HERE.md). Try the JSONL size check before importing a file. Check a fictional log, save `run.json` and see why changing `42` to `24` goes unnoticed. No installation or private log needed.

**Right file, wrong contents?** In our example the file opens but contains `24` instead of `42`. You can check one file by hand. For repeated checks, [compare the free tools with Agent Run Audit (19 EUR once)](https://losbrief-reinigung.alert-crab-1890.chatgpt.site/agent-run-audit-en#price-fit-en). The paid checker compares files to hashes you supply. It requires Node.js 20 or later and is for personal, non-commercial use.

**[Try the free example before you install anything](https://losbrief-reinigung.alert-crab-1890.chatgpt.site/agent-run-audit-demo#en)**. Both agents say they succeeded. One file is missing. In “When are only warnings left?”, tick the first two boxes. Why does Agent Run Audit return `Exit 0` with two warnings?

<details>
<summary>Check your answer against the four steps</summary>

This fictional run expects two files and two agents reporting model A. Each row keeps the previous changes.

| Change | Errors | Warnings | Exit code |
| --- | ---: | ---: | ---: |
| Start with one file and models A and B | 3 | 1 | 2 |
| Restore the second file | 2 | 2 | 2 |
| Both agents now report A | 0 | 2 | 0 |
| Supply matching SHA-256 values for both files | 0 | 0 | 0 |

Restoring the second file clears one error. Now both files are readable, and each lacks a reference hash. Those two warnings remain when the model labels match. Even a clean report leaves you to judge whether the work is correct.

</details>

**[Plan a check before you run Codex](https://losbrief-reinigung.alert-crab-1890.chatgpt.site/codex-evidence-plan#install)** · [Read the free skill](skills/plan-run-evidence/SKILL.md) · [Try the notes exercise in your browser](https://losbrief-reinigung.alert-crab-1890.chatgpt.site/codex-evidence-plan#example)

**Try it in your browser.** Can a successful build prove a note survived a restart? The exercise needs no GitHub account, installation or personal logs.

**Install the optional skill without GitHub CLI.** Review the skill above, then [download the skill ZIP (2 KB)](https://github.com/cheresonanz-design/codex-session-to-run-json/releases/download/v1.1/plan-run-evidence-1.0.zip). Extract it into `.agents/skills/` at the root of your Git project. Check that the file is at `.agents/skills/plan-run-evidence/SKILL.md`. Keep any existing skill of that name intact. You can skip the commands below.

<details>
<summary>Prefer GitHub CLI? Preview and install v1.1 in this project.</summary>

If you saw “no skills found” with `v1.0`, that release only had the converter. The skill is included in `v1.1`. The unpinned install now works in GitHub CLI 2.103.3. To review and install the same release, run these commands from the root of your Git project.

```sh
gh skill preview cheresonanz-design/codex-session-to-run-json plan-run-evidence@v1.1
```

If the project does not already have this skill and you accept its instructions, install the same revision. Then look for `plan-run-evidence` in the project list.

```sh
gh skill install cheresonanz-design/codex-session-to-run-json plan-run-evidence --pin v1.1 --agent codex --scope project
gh skill list --agent codex --scope project
```

</details>

**After installation**, open a new Codex session in that project. Try both prompts in the same conversation.

1. Ask Codex `$plan-run-evidence Plan separate checks for a note's title and body after restart, and for a complete text export. Give me only a checklist. Do not edit files.`
2. Continue with this fictional observation. `After restart, the title was correct. I did not inspect the body in the app. The text export contained the title but omitted the expected body. Reassess the same checks from these facts alone.`
3. Compare the conclusion. The title is supported, the body after restart is unverified, and the export failed. A missing body in the export alone cannot tell you what was saved in the app.

**[Empty file after codex exec -o?](https://losbrief-reinigung.alert-crab-1890.chatgpt.site/codex-output-last-message)** Check the process status and saved text before passing it on. The [standalone script](check-final-message.mjs) runs locally on Node.js 20 or later. Use a fresh path for each run. It cannot determine whether an answer is current or correct.

**[Valid JSON from the wrong run?](CODEX-OUTPUT-SCHEMA.md)** Try four offline replies with Python 3.10+. The `codex exec --output-schema` example catches a swapped file as `wrong_run` before the next step reads it.

**[Missing subagent in `codex exec --json`?](SPAWN-CHECK.md)** Compare a `collab_tool_call` for `spawn_agent` with the saved rollout. Four fictional examples show why empty `receiver_thread_ids` in a wait event leave the question open. Python 3.10+, offline.

**[Missing tool output after an interrupted Codex session?](TOOL-OUTPUT.md)** Find the call by line number. Save the [separate offline checker](tool-output-check.html) with **Download raw file**. Try both examples before choosing a log. No upload required.

**[How can a stale output file pass a SHA-256 check?](STALE-OUTPUT.md)** A Codex run stops before writing anything. An old file still passes. Try four cases with one `run.json` record and see which claim the check supports.

**[Why can a failed task still get exit code 0?](https://losbrief-reinigung.alert-crab-1890.chatgpt.site/agent-run-audit-en#exit-code)** A fictional agent was asked to export a note. Switch between four reported statuses to see when Agent Run Audit 0.2.3 warns and when it returns an error. The exit code shown belongs to the checker. If you use `codex exec`, verify the outcome separately. You choose the status in the converter.

**[Why did my file go missing after I moved run.json?](FILE-CHECK.md)** Predict which note the record points to, then compare five results. You can try it right here on GitHub.

[Download all five fictional cases (ZIP)](https://raw.githubusercontent.com/cheresonanz-design/codex-session-to-run-json/main/file-check-examples.zip) and open folders A–E. Only JSON and text files are included.

## Try it with fictional data

1. Unzip the download or save [codex-jsonl-1.0.html](codex-jsonl-1.0.html) using **Download raw file** on GitHub. Open it locally in a browser. Use **English** if the page opens in German. Select the example again after changing the language to refresh its task text.
2. Select **Try a fictional turn**, then **Create preview**. Two details to check are the three-minute interval and the model label `example-model`.
3. Select **Save JSON** to download `fictional-run.json`. The built-in example references `evidence/result.txt`. It never creates or verifies that file.
4. Open the [free file format check](https://losbrief-reinigung.alert-crab-1890.chatgpt.site/agent-run-audit-en#audit-format-controls). Choose `fictional-run.json`. Expect **1 file path and 0 reference hashes**. The browser counts the reference without opening `evidence/result.txt`. You can still get this result if the text file is missing.
5. You can also [add a trusted reference hash without editing JSON](https://losbrief-reinigung.alert-crab-1890.chatgpt.site/agent-run-audit-en#reference-copy). In the five-case ZIP below, use `A/evidence/result.txt` (the expected `42`) as the reference. Confirm the path, then save `run-reference.json` in folder C beside its original JSON. Reopen the copy in the free check to see one path and one hash. The local checker now flags the changed `24` in C as `hash_mismatch`. For real work choose a separately verified earlier copy.

These are the three records in the example. All three use the same turn ID.

```jsonl
{"type":"event_msg","timestamp":"2026-12-01T10:00:00Z","payload":{"type":"task_started","turn_id":"example"}}
{"type":"turn_context","timestamp":"2026-12-01T10:00:01Z","payload":{"turn_id":"example","model":"example-model"}}
{"type":"event_msg","timestamp":"2026-12-01T10:03:00Z","payload":{"type":"task_complete","turn_id":"example"}}
```

With the default English example values, the preview contains this record.

```json
{
  "schema_version": "1.0",
  "run_id": "fictional-local-turn-1",
  "started_at": "2026-12-01T10:00:00.000Z",
  "ended_at": "2026-12-01T10:03:00.000Z",
  "agents": [
    {
      "id": "agent-1",
      "task": "Export a fictional note",
      "reported_model": "example-model",
      "status": "succeeded",
      "started_at": "2026-12-01T10:00:00.000Z",
      "ended_at": "2026-12-01T10:03:00.000Z",
      "evidence": [{ "path": "evidence/result.txt" }]
    }
  ]
}
```

## Which JSONL do you have?

| What you see | Next step |
|---|---|
| A saved session with `event_msg` and `turn_context` | Check for one start, a consistent model context and one finish for the same `payload.turn_id`, in that order. |
| A stream from `codex exec --json` with `thread.started` or `item.completed` | Use the [command and CSV exercise](https://losbrief-reinigung.alert-crab-1890.chatgpt.site/codex-jsonl-check#command-check). The converter expects the saved session format. |
| Missing end, conflicting models, an abort or multiple agents | Review the underlying work separately. A completion event alone does not establish success. |

## Work with your own session

Keep the original and the exported record private, outside your checkout. Session files can contain prompts, local paths and secrets. **Never paste a log into an issue, a form or a chat.**

Open the HTML file from disk with a `file:` URL. Choose a copy of a completed single-agent session. Only confirm the agent and model if you can establish them. Leave the outcome unresolved if you cannot verify it. Each export uses one turn. Use a neutral task description and a relative path without names or secrets. Check the preview and save your own `run.json` in a separate folder so it cannot overwrite another record.

- Use UTF-8 and one object per line. Version 1.0 accepts up to 16 MiB, 100,000 lines including empty lines, and 5,000 distinct recognized turn IDs.
- The recorded timestamps need a time zone and can have up to three fractional digits. The displayed times are UTC.
- Selecting the example in the interface marks its output as fictional. Imported files are treated as user input, even if they contain example data.
- A model label comes from the session. A result comes from your assessment. The helper does not establish model identity, inspect evidence files or determine whether the output meets your requirements.

## Reproduce the checks

With Node.js 20 or later, run `node --test test.mjs` in the repository folder. Only the local helper and the fictional examples in this README are used. No package installation is needed. The test compares the actual example with the record above and checks rejected inputs.

The SHA-256 of the HTML file for version 1.0 is `c0e6dbeeb4090d18dcf45803bd35660c25773130d8f5c84bc75a55e41ef1e620`.

## Check a file reference

**[Both files exist, but the checker says evidence_outside_root](FILE-CHECK.md#why-evidence_outside_root-appears)**. Try one record with two notes. See how changing the working directory differs from moving the JSON.

### One path, four different findings

These fictional cases use `evidence/result.txt` and Agent Run Audit 0.2.3. You can [inspect all five cases](FILE-CHECK.md) without buying the checker.

| Case | File contents | Expected SHA-256 supplied? | File result |
| --- | --- | --- | --- |
| B | Missing file | No | `evidence_unavailable` |
| C | `24` | No | `hash_not_supplied` |
| D | `24` | Yes, for `42` | `hash_mismatch` |
| E | `42` | Yes, for `42` | `expected_hash_matched = true` |

C and D have identical file contents. Only D has a reference to compare against. Use a hash from a trusted copy of the expected file. A match tells you the bytes agree with that reference. You still decide whether the result is correct. Two separate warnings about unspecified agents and models remain in all four reports.

We also sell [Agent Run Audit on Payhip](https://payhip.com/b/hwcBJ) for **19 EUR once** for personal, non-commercial use. That separate local checker uses Node.js 20 or later and checks a prepared record and its file references. It cannot judge the contents of your work. The free converter above works independently.

## Deutsch

**Einen abgeschlossenen Codex-Schritt lokal in eine run.json übertragen**

**[Mit einer Übungsdatei starten (codex-session-starter-1.2.zip)](https://github.com/cheresonanz-design/codex-session-to-run-json/releases/download/v1.2/codex-session-starter-1.2.zip)** · Folgen Sie der [Kurzanleitung](START-HERE.md#deutsch). Mit dem JSONL-Größencheck sehen Sie vor dem Import, ob die Datei zu groß ist. Prüfen Sie ein fiktives Protokoll, speichern Sie die `run.json` und testen Sie, warum ein Zahlentausch unbemerkt bleibt. Ohne Installation und ohne eigene Daten.

**Richtige Datei, falscher Inhalt?** Im Beispiel lässt sich die Datei öffnen, enthält aber `24` statt `42`. Eine einzelne Datei können Sie von Hand prüfen. Für wiederkehrende Prüfungen können Sie [die Gratiswerkzeuge mit Agent Run Audit vergleichen (einmalig 19 EUR)](https://losbrief-reinigung.alert-crab-1890.chatgpt.site/agent-run-audit?lang=de#price-fit-de). Das Kaufpaket vergleicht Dateien mit Ihren Prüfsummen. Es erfordert Node.js ab Version 20 und ist für die persönliche, nicht gewerbliche Nutzung vorgesehen.

**[Kostenloses Beispiel ohne Installation ausprobieren](https://losbrief-reinigung.alert-crab-1890.chatgpt.site/agent-run-audit-demo#de)**. Beide Agenten melden Erfolg. Eine Datei fehlt. Setzen Sie unter „Wann bleiben nur noch Warnungen?“ die ersten beiden Häkchen. Warum meldet Agent Run Audit jetzt `Exit 0` und zwei Warnungen?

<details>
<summary>Die Lösung in vier Schritten ansehen</summary>

Im fiktiven Beispiel werden zwei Dateien und zweimal die Modellangabe A erwartet. Jede Zeile baut auf dem vorherigen Schritt auf.

| Änderung | Fehler | Warnungen | Exitcode |
| --- | ---: | ---: | ---: |
| Eine Datei vorhanden, die Agenten melden A und B | 3 | 1 | 2 |
| Die zweite Datei ist wieder da | 2 | 2 | 2 |
| Beide Agenten melden jetzt A | 0 | 2 | 0 |
| Für beide Dateien liegen passende SHA-256-Werte vor | 0 | 0 | 0 |

Mit der zweiten Datei entfällt ein Fehler. Jetzt sind beide Dateien lesbar und für jede fehlt die erwartete Prüfsumme. Diese zwei Warnungen bleiben, wenn die Modellangaben stimmen. Ob die Arbeit fachlich richtig ist, beurteilen Sie auch bei einem Bericht ohne Warnungen selbst.

</details>

1. [ZIP herunterladen](https://github.com/cheresonanz-design/codex-session-to-run-json/releases/download/v1.0/codex-jsonl-1.0.zip), entpacken und die HTML-Datei lokal öffnen. Bei Bedarf oben **Deutsch** wählen und das Beispiel anschließend neu laden.
2. **Fiktiven Schritt testen** und **Vorschau erstellen** wählen. Das Beispiel dauert drei Minuten. Der Eintrag für `evidence/result.txt` verweist auf eine Datei, deren Inhalt Sie selbst prüfen müssen.
3. Über **JSON speichern** erhalten Sie `fictional-run.json`. Für eigene Daten verwenden Sie eine Kopie einer abgeschlossenen Sitzung mit nur einem Agenten. Verwenden Sie keine vertraulichen Angaben in der Aufgabe oder im Dateipfad. Bewahren Sie Protokoll und Export außerhalb des Repositorys auf. Geben Sie die Dateien niemals öffentlich weiter.
4. Öffnen Sie den [kostenlosen Formatcheck](https://losbrief-reinigung.alert-crab-1890.chatgpt.site/agent-run-audit?lang=de#audit-format-controls) und wählen Sie `fictional-run.json`. Sie sollten **1 Dateipfad und 0 SHA-256-Vergleichswerte** sehen. Der Browser prüft die Pflichtfelder und zählt den Verweis. Auch wenn `evidence/result.txt` fehlt, erhalten Sie dieses Ergebnis.
5. Sie können auch [die Prüfsumme einer Vorlage automatisch eintragen lassen](https://losbrief-reinigung.alert-crab-1890.chatgpt.site/agent-run-audit?lang=de#reference-copy). Im Beispielarchiv mit fünf Fällen weiter unten ist `A/evidence/result.txt` die Vorlage mit dem erwarteten Wert `42`. Bestätigen Sie den Zielpfad und speichern Sie `run-reference.json` in Ordner C neben der ursprünglichen JSON-Datei. Der Gratischeck zählt in der Kopie einen Pfad und eine Prüfsumme. Der lokale Prüfer meldet für die geänderte `24` in C jetzt `hash_mismatch`. Verwenden Sie für eigene Daten eine unabhängig geprüfte frühere Version.

Die kostenlose Hilfe für den persönlichen Gebrauch übernimmt Zeitstempel und Modellangabe. Sie selbst beurteilen das Ergebnis. Für die Ausgabe aus `codex exec --json` eignet sich die [interaktive Übung zum Exitcode (Englisch)](https://losbrief-reinigung.alert-crab-1890.chatgpt.site/codex-jsonl-check#command-check).

**[Vor dem Codex-Lauf eine Prüfliste planen](https://losbrief-reinigung.alert-crab-1890.chatgpt.site/codex-lauf-pruefen#install)** · [Kostenlosen Skill lesen](skills/plan-run-evidence/SKILL.md) · [Notiz-App im Browser durchspielen](https://losbrief-reinigung.alert-crab-1890.chatgpt.site/codex-lauf-pruefen#probe)

**Im Browser ausprobieren.** Belegt ein erfolgreicher Build, dass eine Notiz den Neustart übersteht? Die Übung funktioniert ohne GitHub-Konto, Installation und eigene Protokolle.

**Optional ohne GitHub CLI installieren.** Lesen Sie den Skill oben und [laden Sie das Skill-ZIP herunter (2 KB)](https://github.com/cheresonanz-design/codex-session-to-run-json/releases/download/v1.1/plan-run-evidence-1.0.zip). Entpacken Sie es im Stammverzeichnis Ihres Git-Projekts unter `.agents/skills/`. Die Datei sollte danach unter `.agents/skills/plan-run-evidence/SKILL.md` liegen. Lassen Sie einen gleichnamigen Skill unverändert. Die folgenden Befehle können Sie dann überspringen.

<details>
<summary>Lieber mit GitHub CLI installieren? Vorschau und Einrichtung von v1.1 im Projekt.</summary>

Die Meldung „no skills found“ bei `v1.0` lag am fehlenden Skill in der älteren Ausgabe. Seit `v1.1` funktioniert die Installation auch ohne Versionsangabe mit GitHub CLI 2.103.3. Mit den folgenden Befehlen prüfen und installieren Sie gezielt v1.1. Öffnen Sie dafür ein Terminal im Stammverzeichnis Ihres Git-Projekts.

```sh
gh skill preview cheresonanz-design/codex-session-to-run-json plan-run-evidence@v1.1
```

Wenn der Skill in diesem Projekt noch fehlt und Sie dem Inhalt zustimmen, installieren Sie dieselbe Version. Prüfen Sie danach, ob `plan-run-evidence` in der Projektliste steht.

```sh
gh skill install cheresonanz-design/codex-session-to-run-json plan-run-evidence --pin v1.1 --agent codex --scope project
gh skill list --agent codex --scope project
```

</details>

**Nach der Installation** öffnen Sie eine neue Codex-Sitzung in diesem Projekt. Verwenden Sie für beide Eingaben denselben Chat.

1. Fragen Sie Codex `$plan-run-evidence Plane getrennte Prüfungen für Titel und Inhalt einer Notiz nach dem Neustart und für einen vollständigen Textexport. Nur eine Prüfliste im Chat. Ändere keine Dateien.`
2. Ergänzen Sie diese fiktive Beobachtung. `Nach dem Neustart stimmte der Titel. Den Inhalt habe ich in der App nicht geprüft. Im Textexport stand nur der Titel, der erwartete Inhalt fehlte. Bewerte dieselben Punkte nur anhand dieser Angaben.`
3. Vergleichen Sie das Ergebnis. Der Titel ist belegt, der Inhalt nach dem Neustart bleibt ungeprüft, der Export ist fehlgeschlagen. Aus der unvollständigen Exportdatei allein lässt sich der Speicherstand der App nicht ableiten.

**[Ist die letzte Antwort von Codex leer?](https://losbrief-reinigung.alert-crab-1890.chatgpt.site/codex-ausgabedatei-pruefen)** Prüfen Sie vor der Weiterverarbeitung den Exitcode und den gespeicherten Text. Das [separate Skript](check-final-message.mjs) läuft lokal mit Node.js ab Version 20. Verwenden Sie für jeden Lauf einen neuen Dateinamen. Es erkennt weder veraltete Inhalte noch fachliche Fehler.

**[Zwei gültige JSON-Antworten vertauscht?](CODEX-OUTPUT-SCHEMA.md#deutsch)** Testen Sie vier Fälle offline mit Python ab 3.10. Das Beispiel für `codex exec --output-schema` meldet eine fremde Laufkennung als `wrong_run`.

**[Fehlt ein Unteragent in der Codex-Ausgabe?](SPAWN-CHECK.md#deutsch)** Vergleichen Sie den JSONL-Stream mit dem gespeicherten Protokoll. Vier fiktive Beispiele zeigen, warum eine leere Empfängerliste allein keine Antwort gibt. Offline mit Python ab 3.10.

**[Fehlt nach einem Abbruch eine Tool-Ausgabe?](TOOL-OUTPUT.md#deutsch)** Finden Sie die Zeile mit dem offenen Aufruf. Speichern Sie den [separaten Offline-Prüfer](tool-output-check.html) über **Download raw file**. Beide Beispiele funktionieren ohne eigene Datei.

**[Warum besteht eine alte Datei die SHA-256-Prüfung?](STALE-OUTPUT.md#deutsch)** Ein Codex-Lauf bricht vor dem Schreiben ab. Der Prüfer findet trotzdem das erwartete Ergebnis. Vier Fälle mit demselben `run.json` zeigen, was sich daraus ableiten lässt.

**[Warum kann ein Prüfer trotz Fehlschlag Exit 0 melden?](https://losbrief-reinigung.alert-crab-1890.chatgpt.site/agent-run-audit?lang=de#exit-code)** Ein fiktiver Agent sollte eine Notiz exportieren. Wechseln Sie zwischen vier Statuswerten und sehen Sie, wann Agent Run Audit 0.2.3 warnt oder einen Fehler meldet. Der Exitcode gehört zum Prüfer. Kontrollieren Sie bei `codex exec` den Ausgang der Aufgabe separat. Den Status im Konverter wählen Sie selbst.

**[Warum fehlt meine Datei nach dem Kopieren?](FILE-CHECK.md#deutsch)** Sehen Sie sich drei Ordner mit zwei unterschiedlichen Notizen an und vergleichen Sie fünf Prüfergebnisse direkt auf GitHub.

[Fünf fiktive Fälle herunterladen (ZIP)](https://raw.githubusercontent.com/cheresonanz-design/codex-session-to-run-json/main/file-check-examples.zip) und die Ordner A bis E öffnen. Das Archiv enthält ausschließlich JSON- und Textdateien.

### Wann lohnt sich die zusätzliche Prüfung?

**[Beide Dateien sind da. Woher kommt evidence_outside_root?](FILE-CHECK.md#was-evidence_outside_root-bedeutet)** Prüfen Sie zwei Notizen mit einem Datensatz und vergleichen Sie, was beim Verschieben der JSON-Datei passiert.

### Ein Pfad, vier unterschiedliche Ergebnisse

Die fiktiven Fälle verwenden `evidence/result.txt` und Agent Run Audit 0.2.3. [Alle fünf Beispiele](FILE-CHECK.md#deutsch) können Sie ohne Kauf nachvollziehen.

| Fall | Dateiinhalt | Sollwert für SHA-256 angegeben? | Dateiergebnis |
| --- | --- | --- | --- |
| B | Datei fehlt | Nein | `evidence_unavailable` |
| C | `24` | Nein | `hash_not_supplied` |
| D | `24` | Ja, für `42` | `hash_mismatch` |
| E | `42` | Ja, für `42` | `expected_hash_matched = true` |

In C und D steht dasselbe in der Datei. Erst in D hat der Prüfer einen Vergleichswert. Nehmen Sie dafür die SHA-256-Prüfsumme einer verlässlichen Kopie der erwarteten Datei. Ein Treffer bestätigt die Übereinstimmung der Bytes mit dieser Vorlage. Die fachliche Bewertung bleibt bei Ihnen. In allen vier Berichten bleiben zwei Warnungen, weil die erwarteten Agenten und Modelle nicht angegeben wurden.

Wir bieten [Agent Run Audit auf Payhip](https://payhip.com/b/hwcBJ) für **einmalig 19 EUR** zur persönlichen, nicht gewerblichen Nutzung an. Das Paket prüft eine vorbereitete JSON-Datei und ihre Dateiverweise lokal mit Node.js ab Version 20. Die fachliche Bewertung übernehmen Sie selbst. Der kostenlose Konverter funktioniert unabhängig davon.

[Impressum](https://losbrief-reinigung.alert-crab-1890.chatgpt.site/impressum) · [Datenschutz](https://losbrief-reinigung.alert-crab-1890.chatgpt.site/datenschutz)
