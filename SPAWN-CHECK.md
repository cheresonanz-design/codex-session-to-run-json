# Did Codex start a subagent? Compare two JSONL captures

[Deutsch](#deutsch) · [Read the Python file](compare-spawns.py) · [Read the tests](test_compare_spawns.py)

A wait event has an empty list of receivers. Was there a spawn? The list alone cannot answer that. Look for an actual spawn record on each side.

**Try four fictional pairs.** Save [compare-spawns.py](compare-spawns.py) using GitHub’s **Download raw file** button. Review it and run this in the folder containing the file. Python 3.10 or later, standard library only. On Windows, use `py -3` in place of `python` if needed.

```sh
python -I -B compare-spawns.py --demo
```

The demo prints four JSON lines. Each includes a completed wait with empty receivers. Only the spawn records change.

| First field, in order | Stream | Saved session | What can you say? |
|---|---|---|---|
| `session_only` | No spawn | A | Only the saved session records a call. |
| `same_ids` | A | A | Both captured the same child identifier. |
| `ids_differ` | A | B | Counts agree, identifiers differ. |
| `no_spawn_observed` | None | None | Neither input shows a supported spawn record. Execution is unknown. |

**Before comparing real files**, make sure both are your own local captures from the same parent thread and the same single, completed turn. Keep them private. Do not paste logs into an issue. The tool reads only the two supplied inputs. It does not call Codex, follow paths mentioned in log messages or send data anywhere.

```sh
python -I -B compare-spawns.py stream.jsonl session.jsonl
```

- First input is standard output from [`codex exec --json`](https://developers.openai.com/codex/noninteractive/). Keep stderr separate. The script expects a `thread.started` record with `thread_id` and one started and completed turn. It pairs `item.started` and `item.completed` for `collab_tool_call` / `spawn_agent` by item ID. A completed spawn needs status `completed`. A single `receiver_thread_ids` entry supplies the child ID. Wait events are counted separately.
- Second input is a saved parent rollout with a matching `session_meta.payload.id`. The same turn ID must occur at `task_started` and `task_complete`. A `response_item` containing a `function_call` named `spawn_agent` counts as a request. The script pairs a `function_call_output` by `call_id` and looks for a top-level `agent_id` in its output object or encoded JSON. A task name alone does not identify a child. A request can fail.
- The script reports counts, never prompts or identifiers. `stream_only` is the reverse of `session_only`. `counts_differ` means both sides have records but different counts. `counts_only` means equal positive counts with at least one unresolved ID. `shared_child_ids` is the size of the intersection of explicitly observed IDs. Timing and execution quality are outside this comparison.

**Read the scope before using the result.** The [Codex event definitions](https://github.com/openai/codex/blob/main/codex-rs/exec/src/exec_events.rs) allow a turn start without an ID. Expect `thread_only` in that case, even with `same_ids`. Check that you captured the same turn independently. Exit 2 means review, including absent evidence, a thread-only match or an error item. Exit 1 means no comparison, for example different parents, duplicate keys, a truncated pair or an unsupported format. In file mode exit 0 requires the same resolved child IDs, a matching explicit turn ID on the stream start and no stream error items. It does not certify task completion. Demo exit 0 means the examples ran.

Use regular UTF-8 files, optionally with an initial BOM. Each file is limited to 16 MiB, 50,000 lines and 1 MiB per line, including line endings. Multi-turn and compacted histories are outside the supported format. Different clients may omit or rename records. A [closed CLI report](https://github.com/openai/codex/issues/34919) motivated this example. The example makes no claim that current versions have the same issue.

**Next step.** For a missing or different file, try the [free file exercise](FILE-CHECK.md). If you repeatedly check a prepared `run.json` against local files, [compare Agent Run Audit with the free tools](https://losbrief-reinigung.alert-crab-1890.chatgpt.site/agent-run-audit-en#price-fit-en). The separate 19 EUR package requires Node.js 20+ and is for personal, non-commercial use. It cannot recover missing events or ingest these two logs directly.

## Deutsch

**Hat Codex einen Unteragenten gestartet?** Eine leere Empfängerliste beim Warten lässt die Frage offen. Vergleichen Sie die Ausgabe von `codex exec --json` mit der gespeicherten Sitzung. Die kostenlose Probe verwendet erfundene Daten und braucht weder Anmeldung noch API-Schlüssel.

Speichern Sie [compare-spawns.py](compare-spawns.py) über **Download raw file** auf GitHub. Prüfen Sie die Datei und führen Sie im selben Ordner den folgenden Befehl aus. Voraussetzung ist Python ab 3.10. Unter Windows können Sie bei Bedarf `py -3` statt `python` verwenden.

```sh
python -I -B compare-spawns.py --demo
```

Alle vier Beispiele enthalten einen abgeschlossenen Wartevorgang mit leerer Empfängerliste. Lesen Sie das Feld `result` in jeder Zeile.

| Ergebnis | Beobachtung |
|---|---|
| `session_only` | Nur die gespeicherte Sitzung enthält einen Aufruf. |
| `same_ids` | Beide Quellen nennen dieselbe Kennung des Unteragenten. |
| `ids_differ` | Beide zählen einen Aufruf, aber die Kennungen unterscheiden sich. |
| `no_spawn_observed` | Keine der beiden Quellen liefert einen passenden Eintrag. Ob ein Agent lief, bleibt offen. |

**Eigene Dateien lokal prüfen.** Verwenden Sie zwei vollständige Mitschnitte desselben einzelnen Arbeitsschritts im selben übergeordneten Thread. Die erste Datei enthält nur die Standardausgabe der CLI, die zweite das gespeicherte Sitzungsprotokoll. Stellen Sie keine privaten Protokolle ins Netz.

```sh
python -I -B compare-spawns.py stream.jsonl session.jsonl
```

Die Probe vergleicht Paare aus Start und Abschluss eines `spawn_agent` im Stream mit den Aufrufen im Sitzungsprotokoll. Dort verbindet sie Aufruf und Antwort über `call_id`. Eine Aufgabenbezeichnung allein reicht als Agentenkennung nicht aus. Ein Aufruf kann auch fehlschlagen. Das Programm gibt die Zahlen aus und überträgt keine Daten.

- `stream_only` bedeutet, dass nur der Stream den Aufruf zeigt. Bei `counts_differ` weichen zwei positive Anzahlen voneinander ab. Bei `counts_only` stimmen die positiven Anzahlen überein, aber mindestens eine Kennung fehlt.
- `thread_only` bedeutet, dass im Start des Arbeitsschritts die Kennung fehlt. Selbst bei gleichen Agentenkennungen müssen Sie den Arbeitsschritt separat zuordnen. Das ist bei der üblichen CLI-Ausgabe zu erwarten.
- Exit 2 verlangt eine Prüfung, etwa bei fehlenden Angaben, einem Diagnoseeintrag oder unklarer Zuordnung. Exit 1 bedeutet, dass der Vergleich nicht möglich war. Im Dateimodus setzt Exit 0 übereinstimmende Kennungen der Unteragenten und des Arbeitsschritts sowie einen Stream ohne Fehlereinträge voraus. Der Erfolg der Aufgabe bleibt ungeprüft. Bei der Demo zeigt Exit 0 nur, dass die Beispiele durchliefen.

Je Datei höchstens 16 MiB, 50.000 Zeilen und 1 MiB pro Zeile einschließlich Zeilenende. Normale UTF-8-Dateien mit oder ohne anfängliche BOM. Mehrere Arbeitsschritte und verdichtete Protokolle werden nicht unterstützt. Die [ursprüngliche Fehlermeldung](https://github.com/openai/codex/issues/34919) ist geschlossen. Je nach Version kann die Aufzeichnung anders aussehen.

**Was prüfen Sie als Nächstes?** Die [kostenlose Dateiübung](FILE-CHECK.md) zeigt den Unterschied zwischen einer fehlenden und einer veränderten Datei. Wer wiederholt eine vorbereitete `run.json` und lokale Dateien prüfen möchte, kann [Agent Run Audit mit den Gratiswerkzeugen vergleichen](https://losbrief-reinigung.alert-crab-1890.chatgpt.site/agent-run-audit?lang=de#price-fit-de). Das separate Paket kostet einmalig 19 EUR, benötigt Node.js ab 20 und ist für die persönliche, nicht gewerbliche Nutzung vorgesehen. Es importiert dieses Protokollpaar nicht und kann fehlende Ereignisse nicht wiederherstellen.
