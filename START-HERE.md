# From a Codex session to run.json · Deutsch weiter unten

Can you tell whether a file contains the right answer just by looking at a run record? Try this with the fictional files in this folder. One agent using the label `example-model` was asked to write the two digits `42` to `evidence/result.txt`.

## Try the offline exercise

Extract the ZIP into a new folder. Keep the subfolder `evidence` in place. Both HTML files run locally in a modern browser. You can disconnect from the internet for steps 1–4. Use the file picker in each tool, even if you see a built-in example.

1. Open `codex-jsonl-size-1.0.html`. Choose `example-session.jsonl`. Expect **335 bytes and 3 lines**. The file is UTF-8 and fits the converter limits. This check does not validate JSON.
2. Open `codex-jsonl-1.0.html`. Choose the same file. Look for one turn from **10:00 to 10:03 UTC** on 1 December 2026 and the label `example-model`.
3. Open `evidence/result.txt` in a text editor. It contains `42`. Enter **Write 42 to result.txt** as the task, select **Succeeded** and enter `evidence/result.txt` as the path. For this fictional turn you can confirm the single agent and the model label.
4. Choose **Create preview**, then **Save JSON**. Put the new `run.json` next to this guide, outside the `evidence` folder. Keep any existing files intact.

Look for `local-turn-1` in the preview. It records the path and your assessment. The converter never read the result file. If you change a **copy** of the result to `24`, the original preview still says `succeeded`. For one file, opening it yourself may be enough.

**Optional online comparison** · [What happens if the file is missing or changed?](https://losbrief-reinigung.alert-crab-1890.chatgpt.site/agent-run-audit-demo#en) The separate Agent Run Audit checker (19 EUR, Node.js 20 or later, personal, non-commercial use) can check paths and compare files against SHA-256 values you supply. Without an expected hash it cannot detect the swap above. No purchase is needed for this exercise.

## Deutsch

Erkennt man am Protokoll, ob die Ergebnisdatei stimmt? In dieser Übung sollte ein einzelner fiktiver Agent mit der Modellangabe `example-model` die beiden Ziffern `42` in `evidence/result.txt` schreiben.

Entpacken Sie das ZIP in einen neuen Ordner. Lassen Sie den Unterordner `evidence` an seinem Platz. Beide HTML-Dateien funktionieren lokal in einem aktuellen Browser. Für die Schritte 1 bis 4 können Sie die Internetverbindung trennen. Nutzen Sie in beiden Werkzeugen die Dateiauswahl, auch wenn ein eingebautes Beispiel angeboten wird.

1. Öffnen Sie `codex-jsonl-size-1.0.html` und wählen Sie `example-session.jsonl`. Erwarten Sie **335 Byte und 3 Zeilen**. Die Datei ist in UTF-8 kodiert und liegt innerhalb der Grenzen des Konverters. Die JSON-Struktur bleibt ungeprüft.
2. Öffnen Sie `codex-jsonl-1.0.html` und wählen Sie dieselbe Datei. Ein Schritt am 1. Dezember 2026 von **10:00 bis 10:03 Uhr UTC** mit der Modellangabe `example-model` sollte erscheinen.
3. Öffnen Sie `evidence/result.txt` in einem Texteditor. Darin steht `42`. Tragen Sie **42 in result.txt schreiben** als Aufgabe ein. Wählen Sie **Erfolgreich** und geben Sie `evidence/result.txt` als Pfad an. Für diese Übung können Sie den einzelnen Agenten und die Modellangabe bestätigen.
4. Klicken Sie auf **Vorschau erstellen** und dann auf **JSON speichern**. Legen Sie die neue `run.json` neben diese Anleitung, außerhalb von `evidence`. Überschreiben Sie keine vorhandene Datei.

Suchen Sie in der Vorschau nach `local-turn-1`. Darin stehen der Pfad und Ihre Einschätzung. Der Konverter hat die Ergebnisdatei nie gelesen. Ändern Sie in einer **Kopie** das Ergebnis auf `24`, steht in der ursprünglichen Vorschau weiterhin `succeeded`. Bei einer einzelnen Datei kann ein Blick in die Datei genügen.

**Optionaler Onlinevergleich** · [Was passiert, wenn die Datei fehlt oder sich geändert hat?](https://losbrief-reinigung.alert-crab-1890.chatgpt.site/agent-run-audit-demo#de) Agent Run Audit ist separat erhältlich (19 EUR, Node.js ab Version 20, private Nutzung ohne gewerbliche Zwecke). Es prüft Dateipfade und vergleicht Dateien mit von Ihnen vorgegebenen SHA-256-Prüfsummen. Ohne Sollwert erkennt es den Zahlentausch nicht. Die Übung ist kostenlos.

---

For personal, non-commercial use. Keep real session logs private. Do not upload them to issues or send them by email. The converter handles a supported single-agent turn in a UTF-8 JSONL file up to 16 MiB and 100,000 lines including blanks.

Für die persönliche, nicht gewerbliche Nutzung. Behalten Sie echte Sitzungsprotokolle bei sich. Veröffentlichen oder versenden Sie diese nicht. Der Konverter verarbeitet einen unterstützten Einzelagentenschritt aus einer UTF-8-JSONL-Datei bis 16 MiB und 100.000 Zeilen einschließlich Leerzeilen.

CheDataCheck by VeriTakt Collective · [Source / Quelltext](https://github.com/cheresonanz-design/codex-session-to-run-json/tree/v1.2) · [Impressum](https://losbrief-reinigung.alert-crab-1890.chatgpt.site/impressum) · [Privacy / Datenschutz](https://losbrief-reinigung.alert-crab-1890.chatgpt.site/datenschutz)
