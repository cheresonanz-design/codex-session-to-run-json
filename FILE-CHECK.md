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

Für eine einzelne Notiz reichen Ordneransicht und Texteditor. Wer regelmäßig viele Dateien prüft, kann zuerst [zwei kostenlose Musterberichte vergleichen](https://losbrief-reinigung.alert-crab-1890.chatgpt.site/agent-run-audit-demo#de). Wir bieten [Agent Run Audit auf Payhip](https://payhip.com/b/hwcBJ) für **einmalig 19 EUR** zur persönlichen, nicht gewerblichen Nutzung an. Voraussetzung ist Node.js ab Version 20.

[Impressum](https://losbrief-reinigung.alert-crab-1890.chatgpt.site/impressum) · [Datenschutz](https://losbrief-reinigung.alert-crab-1890.chatgpt.site/datenschutz)
