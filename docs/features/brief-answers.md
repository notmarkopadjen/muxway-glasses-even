# Brief answers

A text sent from the glasses to a pane that runs an AI CLI asks for a
short answer: two or three sentences where that is enough, since the
answer will be read on a display of nine rows. It is a wish, never a
limit; a question that needs a long answer still gets one. Nothing is
added to the text and nothing on the glasses changes: what is typed
into the pane is what was said or typed.

The core has the other half
([`docs/features/brief-answers.md`](https://github.com/notmarkopadjen/muxway/blob/main/docs/features/brief-answers.md)
there): the host's agent hands the wish to the AI CLI's own prompt
hook, as one fixed sentence of the agent's, with the prompt it belongs
to.

## Using it

The phone pane has a setting, **brief answers**, on by default. It is
shown only while a host of the hub lists the flag (`hosts[].brief`): a
hub or a host from before it offers nothing to set.

With it on, every **text** the glasses send carries `"brief": true`
when both hold:

- the pane runs an AI CLI, as the list names it (*Claude*, *Codex*,
  *Gemini*, …; see [lenses](lenses.md)): a shell, an editor or any
  other program is never sent the flag;
- the pane's host lists `brief` in the latest `GET /v1/hosts`.

That is what was [said](spoken-replies.md), what was typed on the
[phone pane](phone-pane.md), Claude's suggestion, and the text of a
fixed answer or a command (`y`, `/compact`). The `Enter` that follows
is a key and goes without the flag, as every key does: the hub refuses
the flag with a key.

```mermaid
sequenceDiagram
    participant G as Glasses app
    participant H as Hub
    participant A as Host agent
    participant P as AI CLI in the pane
    G->>H: GET /v1/hosts
    H-->>G: [{"name": "alice-laptop", "online": true, "brief": true}]
    Note over G: the setting is on, the pane runs Claude, its host lists brief
    G->>H: POST /v1/panes/alice-laptop/work/1.0/input?read=1 {"text": "why did the build fail", "brief": true}
    H->>A: input {text, brief}
    A->>P: types the text
    H-->>G: 200, the screen
    G->>H: POST …/input?read=1 {"key": "Enter"}
    H->>A: input {key}
    A->>P: Enter
    P->>A: its prompt hook asks: is this prompt's hash pending?
    A-->>P: the agent's sentence, with that prompt
    H-->>G: 200, the screen
```

A prompt is matched by the host only when it is submitted as it was
sent. The glasses send a text in one request (4096 bytes at most, and
what is longer is cut before it goes), so the whole prompt carries the
flag, and its `Enter` comes right after it.

| | The flag goes |
|---|---|
| a text to a Claude, Codex, Gemini, … pane, the host lists `brief`, the setting on | yes |
| the same with the setting off | no |
| a text to a shell or any other program | no |
| a host that does not list `brief` (an older hub or agent, or `--no-brief` on the host) | no |
| a key: `Enter`, `Esc`, `Ctrl-C`, the console keys | never |
| a question's choice (`POST …/answer`), a mail, a session's name | never: they are not input |

An AI CLI the host's agent has no hint for (aider, goose, Amp, Cursor)
is typed into as before and gives no hint; the hub's answer is the
same either way.

## Security considerations

- The flag is one boolean beside a write the token could already make:
  the hub checks the write grant and the pane's mark as for every
  input. No word of the client's reaches the model with it; the
  sentence is the host agent's own.
- It is sent only where the host lists it, because a hub from before
  the field refuses a field it does not know (`400 bad_json`) and
  types nothing. A hub or proxy that lists the flag falsely earns that
  refusal, said on the pane as `refused by the hub`.
- A flag that is not `true` (`"yes"`, `1`) is no flag: the setting is
  not offered for it and nothing is sent (S75 and the unit tests).
- The key call cannot carry the flag: it has no argument for it.
- Which pane runs an AI CLI is read as everywhere on the glass: by the
  hub's command, and for Claude also by the spark in the title, which a
  program in the pane can write. A shell that forged the spark gets the
  flag with a text (S63). It is a wish and changes nothing typed: the
  sentence reaches a model only through an AI CLI's own prompt hook,
  and a shell has none.
- The setting is a boolean in the settings record on the phone, which
  is never logged; the log's lines for an input are unchanged.
