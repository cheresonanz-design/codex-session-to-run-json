# Why did my file go missing after I moved run.json?

[Deutsch](#deutsch) · [Back to the free converter](README.md)

A note should contain `42`. You saved the [fictional example](README.md#try-it-with-fictional-data) and copied the JSON to another folder. You can still open the note in your editor. **Which copy of the note does the new record point to?**

You can work this out on the page. No installation or log upload needed.

[Download all five fictional cases (ZIP)](https://raw.githubusercontent.com/cheresonanz-design/codex-session-to-run-json/main/file-check-examples.zip). Extract to a new folder. Open the text files in A and C side by side. B is missing its note on purpose. D and E are for question 3. No code or real session data is included.

```text
A/
├── fictional-run.json       → evidence/result.txt
└── evidence/
    └── result.txt           → 42

B/
└── fictional-run.json       → evidence/result.txt

C/
├── fictional-run.json       → evidence/result.txt
└── evidence/
    └── result.txt           → 24
```

All three JSON files are identical. Each note contains just two ASCII digits, with no spaces or line break.

<details>
<summary><strong>1. Can B read the original note?</strong></summary>

No. Agent Run Audit resolves the path from the folder containing the input JSON. For B it looks for `B/evidence/result.txt`, even if you start the checker in A. Copy the original `evidence` folder next to the JSON in B, keeping the names unchanged. For real work, keep only the necessary files together in a private folder.

</details>

<details>
<summary><strong>2. Which mistake can slip through in C?</strong></summary>

The wrong note is present. Both notes have the same name and length. The exported record contains a path but no expected checksum. The checker can read the file and still report zero errors. Open it and compare the two digits with the task.

</details>

<details>
<summary><strong>3. What changes if you know the original checksum?</strong></summary>

In PowerShell, open the folder containing A–E and run this command on the trusted original in A. To compare the copy, replace `A` with `C` and run it again. Keep the value from A as the reference.

```powershell
(Get-FileHash -LiteralPath .\A\evidence\result.txt -Algorithm SHA256).Hash.ToLowerInvariant()
```

Use a copy of the JSON. In its first agent's `evidence` array, replace the path-only object with the object below. The reference comes from the original two bytes, `42`. Using the suspect copy to set the reference would defeat the comparison.

```json
{
  "path": "evidence/result.txt",
  "sha256": "73475cb40a568e8da8a045ced110137e159f890ac4da883b6b17dc651b3a8049"
}
```

A different line ending or a byte order mark also changes the checksum. A match tells you the bytes agree with your reference. You still need to decide whether that reference was correct.

</details>

## Five results from the local checker

We ran these cases with Agent Run Audit 0.2.3. Rows A–C use the converter's fictional record as exported. Rows D and E add the reference above.

| Case | File contents | Expected SHA-256 | Exit | Errors | Warnings | File finding |
|---|---|---|---:|---:|---:|---|
| A | `42` | — | 0 | 0 | 3 | `hash_not_supplied` |
| B | missing | — | 2 | 1 | 2 | `evidence_unavailable` |
| C | `24` | — | 0 | 0 | 3 | `hash_not_supplied` |
| D | `24` | for `42` | 2 | 1 | 2 | `hash_mismatch` |
| E | `42` | for `42` | 0 | 0 | 2 | match |

Two warnings remain in every row. The example leaves the expected number of agents and model counts unspecified. These exit codes come from the separate checker. The converter only prepares the record.

## Why evidence_outside_root appears

**Both files exist. Why does the check fail?** Use the A–E folders from the [free exercise ZIP](https://raw.githubusercontent.com/cheresonanz-design/codex-session-to-run-json/main/file-check-examples.zip). The new [two-files.json](two-files.json) asks for two copies of `42`. It includes a reference for each file and expects one agent using the fictional model. You can compare the digits by eye.

[Save the example JSON](https://raw.githubusercontent.com/cheresonanz-design/codex-session-to-run-json/main/two-files.json) **next to A and C**, at the top of the extracted folder. Leave the original folders intact.

```text
practice/
├── two-files.json
├── A/evidence/result.txt    42
├── B/
└── C/evidence/result.txt    24
```

**Try just the JSON first.** Choose `two-files.json` in the [free browser check](https://losbrief-reinigung.alert-crab-1890.chatgpt.site/agent-run-audit-en#audit-format-controls). Expect **2 paths and 2 reference hashes**. The browser reads only the JSON. It cannot tell that the second note says `24` instead of `42`. In a practice copy, change the first path to `../A/evidence/result.txt`. Check the copy again to see which field needs attention.

Which result changes if you open a terminal in C? What if you move the JSON into B instead?

<details>
<summary><strong>See the four checks and how to fix each problem</strong></summary>

The input JSON sets the base folder for file references. Switching terminal folders leaves that base unchanged when you pass the same absolute input path. A relative `--input` argument is resolved from the terminal folder.

| Input and files | Finding in 0.2.3 | Exit |
|---|---|---:|
| JSON beside A and C, original notes | 1 × `hash_mismatch` in C | 2 |
| Same JSON inside B, unchanged paths | 2 × `evidence_unavailable` | 2 |
| JSON inside B, paths start with `../A/` and `../C/` | 2 × `evidence_outside_root` | 2 |
| JSON back at the top, both notes restored to the two bytes `42` | Both match | 0 |

All four checks give zero warnings. In B, the original paths point to subfolders of B. Adding `../` leads outside the allowed folder. Keep the JSON and the files you mean to check together in a dedicated folder. For the last row, use the original JSON and a fresh practice copy. Replace C’s note with a copy of A’s. Leave both reference values unchanged.

</details>

**Already have the checker?** Open PowerShell in the practice folder. For the command below, extract your purchased 0.2.3 package to a new sibling folder named `audit-kit`. Use a new output folder each time. The first run should flag C in `pair-report/report.html`.

```powershell
node ..\audit-kit\skills\agent-run-audit\scripts\audit.mjs --input .\two-files.json --out .\pair-report
```

**Why is there no hash for a large file?** Agent Run Audit 0.2.3 accepts up to 5 MiB for `run.json` and 10 MiB for each file it references. At 10,485,761 bytes the checker reports `evidence_too_large` and skips that file’s hash. [Check both limits using only a byte count](https://losbrief-reinigung.alert-crab-1890.chatgpt.site/agent-run-audit-en#evidence-size).

**One note?** Check its location and open it yourself. **Several files to check each time?** [Compare two free example reports](https://losbrief-reinigung.alert-crab-1890.chatgpt.site/agent-run-audit-demo#en) before deciding whether you need [Agent Run Audit on Payhip](https://payhip.com/b/hwcBJ). We sell it for **19 EUR once** for personal, non-commercial use. It requires Node.js 20 or later.

## Deutsch

### Warum fehlt meine Datei, nachdem ich die run.json kopiert habe?

[Fünf fiktive Fälle herunterladen (ZIP)](https://raw.githubusercontent.com/cheresonanz-design/codex-session-to-run-json/main/file-check-examples.zip) und in einen neuen Ordner entpacken. Öffnen Sie die Textdateien in A und C nebeneinander. In B fehlt die Notiz absichtlich. D und E gehören zur dritten Frage. Das Archiv enthält weder Programme noch echte Sitzungsdaten.

In der Notiz sollte `42` stehen. Sie haben den Datensatz aus dem [kostenlosen Beispiel](README.md#deutsch) in einen anderen Ordner kopiert. **Welche Datei gehört jetzt dazu?** Die Skizze oben zeigt drei Ordner mit derselben JSON-Datei. Die Notizen enthalten jeweils nur zwei Ziffern ohne Leerzeichen oder Zeilenumbruch.

<details>
<summary><strong>1. Findet die Kopie in B die Notiz in A?</strong></summary>

Nein. Der Prüfer sucht ab dem Ordner der eingelesenen JSON-Datei. Selbst wenn Sie ihn in A starten, braucht er für B die Datei `B/evidence/result.txt`. Kopieren Sie den ursprünglichen Unterordner `evidence` neben die JSON-Datei in B. Bewahren Sie echte Unterlagen in einem privaten Ordner auf.

</details>

<details>
<summary><strong>2. Wieso meldet der Prüfer bei C keinen Fehler?</strong></summary>

Die Datei ist lesbar. Name und Größe stimmen. In der Datei steht aber `24`. Im Beispiel fehlt eine vorgegebene Prüfsumme. Öffnen Sie die Notiz und vergleichen Sie die beiden Ziffern mit der Aufgabe.

</details>

<details>
<summary><strong>3. Wie fallen vertauschte Ziffern automatisch auf?</strong></summary>

Öffnen Sie PowerShell im entpackten Ordner, in dem A bis E liegen. Berechnen Sie die Prüfsumme des vertrauenswürdigen Originals in A. Ersetzen Sie anschließend im Befehl `A` durch `C` und vergleichen Sie die beiden Ergebnisse. Als Referenz dient der Wert aus A.

```powershell
(Get-FileHash -LiteralPath .\A\evidence\result.txt -Algorithm SHA256).Hash.ToLowerInvariant()
```

Verwenden Sie eine Kopie des Datensatzes. Ersetzen Sie im Feld `evidence` des ersten Agenten den Eintrag mit dem Dateipfad durch diesen Eintrag mit der bekannten Prüfsumme der ursprünglichen Notiz.

```json
{
  "path": "evidence/result.txt",
  "sha256": "73475cb40a568e8da8a045ced110137e159f890ac4da883b6b17dc651b3a8049"
}
```

Die Referenz muss aus dem vertrauenswürdigen Original stammen. Schon ein zusätzlicher Zeilenumbruch oder ein Byte Order Mark verändert die Prüfsumme. Ob das Original die Aufgabe erfüllt, müssen Sie selbst beurteilen.

</details>

In der [Tabelle](#five-results-from-the-local-checker) stehen die Ergebnisse des separaten Prüfers in Version 0.2.3. In B fehlt die Datei, in D weicht sie von der Referenz ab. In E passt die Prüfsumme. Zwei Warnungen bleiben in allen fünf Fällen, weil im Beispiel die erwartete Anzahl der Agenten und die Anzahl je Modell fehlen. Die kostenlose Konvertierung speichert nur den Verweis.

### Was evidence_outside_root bedeutet

**Beide Dateien sind da. Warum schlägt die Prüfung fehl?** Verwenden Sie die Ordner A bis E aus dem [kostenlosen Übungsarchiv](https://raw.githubusercontent.com/cheresonanz-design/codex-session-to-run-json/main/file-check-examples.zip). Die zusätzliche [two-files.json](two-files.json) erwartet zweimal `42` und enthält für beide Kopien eine Referenz. Auch die erwartete Anzahl der Agenten und der Modellangaben ist vorgegeben. Die beiden Zahlen können Sie direkt im Texteditor vergleichen.

[Beispieldatei speichern](https://raw.githubusercontent.com/cheresonanz-design/codex-session-to-run-json/main/two-files.json) und **neben A und C** in den gemeinsamen Ordner legen. Die übrigen Ordner bleiben unverändert.

```text
Uebung/
├── two-files.json
├── A/evidence/result.txt    42
├── B/
└── C/evidence/result.txt    24
```

**Zuerst nur die JSON-Datei testen.** Wählen Sie `two-files.json` im [kostenlosen Browsercheck](https://losbrief-reinigung.alert-crab-1890.chatgpt.site/agent-run-audit?lang=de#audit-format-controls). Erwarten Sie **2 Pfade und 2 Vergleichswerte**. Der Browser liest nur die JSON-Datei. Deshalb erkennt er nicht, dass die zweite Notiz `24` statt `42` enthält. Ändern Sie in einer Übungskopie den ersten Pfad in `../A/evidence/result.txt`. Prüfen Sie die Kopie erneut. Der Hinweis zeigt das betroffene Feld.

Was ändert sich, wenn Sie das Terminal in C öffnen? Und was passiert, wenn Sie stattdessen die JSON-Datei nach B verschieben?

<details>
<summary><strong>Vier Ergebnisse und die jeweilige Ursache anzeigen</strong></summary>

Der Prüfer sucht die Dateien vom Ordner der Eingabe-JSON aus. Bei demselben absoluten Eingabepfad ändert ein anderer Terminalordner daran nichts. Ein relativer Pfad bei `--input` beginnt hingegen im Terminalordner.

| Eingabe und Dateien | Befund in 0.2.3 | Exit |
|---|---|---:|
| JSON neben A und C, ursprüngliche Notizen | 1 × `hash_mismatch` in C | 2 |
| Dieselbe JSON in B, Pfade unverändert | 2 × `evidence_unavailable` | 2 |
| JSON in B, Pfade beginnen mit `../A/` und `../C/` | 2 × `evidence_outside_root` | 2 |
| JSON zurück im gemeinsamen Ordner, beide Notizen enthalten genau die zwei Bytes `42` | Beide stimmen überein | 0 |

Alle vier Prüfungen ergeben null Warnungen. In B zeigen die ursprünglichen Pfade auf Unterordner von B. Mit `../` führen sie aus dem erlaubten Ordner heraus. Legen Sie die Eingabe mit den benötigten Dateien in einem eigenen Übungsordner ab. Für die letzte Zeile verwenden Sie die unveränderte JSON-Datei. Ersetzen Sie in einer frischen Übungskopie die Notiz in C durch eine Kopie der Notiz aus A. Beide Referenzwerte bleiben unverändert.

</details>

**Sie haben den Prüfer bereits?** Öffnen Sie PowerShell im Übungsordner. Entpacken Sie das gekaufte Paket 0.2.3 für diesen Befehl in einen neuen Ordner namens `audit-kit` neben dem Übungsordner. Wählen Sie bei jeder Wiederholung einen neuen Ausgabeordner. Beim ersten Durchgang zeigt `pair-report/report.html` die Abweichung in C.

```powershell
node ..\audit-kit\skills\agent-run-audit\scripts\audit.mjs --input .\two-files.json --out .\pair-report
```

**Warum fehlt die Prüfsumme einer großen Datei?** Agent Run Audit 0.2.3 erlaubt bis zu 5 MiB für die `run.json` und 10 MiB je verknüpfter Datei. Ab 10.485.761 Byte meldet der Prüfer `evidence_too_large` und überspringt die Prüfsumme dieser Datei. [Beide Grenzen mit einer Bytezahl prüfen](https://losbrief-reinigung.alert-crab-1890.chatgpt.site/agent-run-audit?lang=de#evidence-size).

Für eine einzelne Notiz reichen Ordneransicht und Texteditor. Wer regelmäßig viele Dateien prüft, kann zuerst [zwei kostenlose Musterberichte vergleichen](https://losbrief-reinigung.alert-crab-1890.chatgpt.site/agent-run-audit-demo#de). Wir bieten [Agent Run Audit auf Payhip](https://payhip.com/b/hwcBJ) für **einmalig 19 EUR** zur persönlichen, nicht gewerblichen Nutzung an. Voraussetzung ist Node.js ab Version 20.

[Impressum](https://losbrief-reinigung.alert-crab-1890.chatgpt.site/impressum) · [Datenschutz](https://losbrief-reinigung.alert-crab-1890.chatgpt.site/datenschutz)
