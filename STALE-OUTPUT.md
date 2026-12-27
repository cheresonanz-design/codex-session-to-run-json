# Did this Codex run actually write the file?

[Deutsch](#deutsch) · [Back to the offline helper](README.md)

A fictional export should produce the two bytes `42`, with no line break. Yesterday's file is still there. Today the export stops before writing anything. The checker reads `42` and reports a match. **Which claim can you make?**

- The file at this path contained the expected bytes when checked.
- Today's run wrote those bytes.

Only the first claim is supported. You can try the following exercise without an account, upload or purchase.

## One record, four outcomes

In each row, use the same record from folder D of the [five fictional examples](FILE-CHECK.md). The path is `evidence/result.txt`. Its expected SHA-256 comes from the independently chosen file in A. The table shows the exit code of Agent Run Audit 0.2.3, separate from the exit status of the export itself.

| Folder before export | Export writes | Exit | File finding |
| --- | --- | --- | --- |
| Old `42` present | Nothing | 0 | Match |
| Empty | Nothing | 2 | `evidence_unavailable` |
| Empty | `24` | 2 | `hash_mismatch` |
| Empty | `42` | 0 | Match |

All four reports also have two warnings because the expected agent count and model list are unspecified. Compare rows one and four. Their identical file results cannot tell you who produced the file.

## Try it by hand

1. Unpack a fresh copy of the [example ZIP](https://raw.githubusercontent.com/cheresonanz-design/codex-session-to-run-json/main/file-check-examples.zip). Keep the originals intact. Make four new folders. In each, copy only `D/fictional-run.json` and create an empty `evidence` folder next to it.
2. Before the exercise, put a copy of `A/evidence/result.txt` in the first evidence folder. Leave the second empty. To simulate two new exports, copy D's result into the third and A's result into the fourth.
3. Inspect the four result files or their absence. Compare their bytes with A. Copy the files unchanged to avoid adding a line break. If you already have the local checker, give it each folder's JSON and use separate report directories.

**For your own runs**, reserve a different, initially empty output folder each time. Record the expected path before starting. Check the producer's exit status and the new artifact separately. Keep the report together with the run identifier. If another process could have written the file, record that uncertainty. A matching hash alone does not establish authorship or correctness.

A manual check is enough for the exercise. For repeated comparisons, see [what the local checker covers](https://losbrief-reinigung.alert-crab-1890.chatgpt.site/agent-run-audit-en#price-fit-en). It cannot reconstruct missing provenance.

## Deutsch

[Zurück zur Offline-Hilfe](README.md#deutsch)

Ein fiktiver Export soll genau die zwei Zeichen `42` ohne Zeilenumbruch schreiben. Die Datei von gestern liegt noch im Zielordner. Heute bricht der Export vor dem Schreiben ab. Die Prüfung meldet trotzdem einen Treffer. **Welche Aussage ist belegt?**

- Zum Prüfzeitpunkt enthält die Datei die erwarteten Bytes.
- Der heutige Lauf hat diese Bytes geschrieben.

Nur die erste Aussage ist belegt. Für die Übung brauchen Sie weder ein Konto noch einen Upload oder Kauf.

### Eine Vorgabe, vier Ergebnisse

Alle vier Fälle verwenden dasselbe Protokoll aus Ordner D der [fünf fiktiven Beispiele](FILE-CHECK.md#deutsch). Der Pfad lautet `evidence/result.txt`. Der erwartete SHA-256-Wert stammt aus der unabhängig gewählten Vorlage in A. Die Spalte „Exit“ zeigt den Rückgabewert von Agent Run Audit 0.2.3. Den Rückgabewert des Exports prüfen Sie gesondert.

| Vor dem Export | Export schreibt | Exit | Dateiprüfung |
| --- | --- | --- | --- |
| Alte `42` vorhanden | Nichts | 0 | Treffer |
| Leer | Nichts | 2 | `evidence_unavailable` |
| Leer | `24` | 2 | `hash_mismatch` |
| Leer | `42` | 0 | Treffer |

In allen vier Berichten bleiben zwei Warnungen. Vorgaben zur Agentenzahl und zur Modellliste fehlen. Zeile eins und vier liefern dasselbe Prüfergebnis. Wer die Datei erzeugt hat, bleibt dabei offen.

### Selbst ausprobieren

1. Entpacken Sie das [Beispielarchiv](https://raw.githubusercontent.com/cheresonanz-design/codex-session-to-run-json/main/file-check-examples.zip) und lassen Sie die Originale unverändert. Legen Sie vier neue Ordner an. Kopieren Sie in jeden nur `D/fictional-run.json` und legen Sie daneben einen leeren Unterordner `evidence` an.
2. Kopieren Sie vor Beginn `A/evidence/result.txt` in den ersten Unterordner. Lassen Sie den zweiten leer. Für zwei simulierte Exporte kopieren Sie die Ergebnisdatei aus D in den dritten und die aus A in den vierten Unterordner.
3. Prüfen Sie, welche Dateien vorliegen und welche mit A bytegenau übereinstimmen. Kopieren Sie die Dateien unverändert, damit kein Zeilenumbruch hinzukommt. Falls Sie den lokalen Prüfer schon besitzen, prüfen Sie jede JSON-Datei mit einem eigenen Berichtsordner.

**Für eigene Läufe** wählen Sie jeweils einen neuen, anfangs leeren Ausgabeordner. Halten Sie vorher den erwarteten Pfad fest. Prüfen Sie den Rückgabewert des erzeugenden Programms und die erstellte Datei getrennt. Bewahren Sie den Bericht mit der Laufkennung auf. Falls ein anderer Prozess die Datei geschrieben haben könnte, bleibt die Zuordnung offen. Die Prüfsumme allein belegt weder Urheberschaft noch fachliche Richtigkeit.

Für diese Übung reicht die manuelle Kontrolle. Bei wiederholten Vergleichen hilft die [Übersicht der lokalen Prüffunktionen](https://losbrief-reinigung.alert-crab-1890.chatgpt.site/agent-run-audit?lang=de#price-fit-de). Eine fehlende Zuordnung zum Lauf kann das Programm nicht nachträglich herstellen.
