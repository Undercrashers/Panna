"use client";

import { useEffect, useRef, useState, type ChangeEvent, type ReactNode } from "react";
import Link from "next/link";
import { defaultContent, parseContent, STORAGE_KEY, type InvitationContent } from "../invitation-content";

function Field({
  label,
  value,
  onChange,
  multiline = false,
  hint,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  multiline?: boolean;
  hint?: string;
}) {
  return (
    <label className="editor-field">
      <span>{label}</span>
      {multiline
        ? <textarea value={value} onChange={(event) => onChange(event.target.value)} rows={3} />
        : <input value={value} onChange={(event) => onChange(event.target.value)} />}
      {hint && <small>{hint}</small>}
    </label>
  );
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return <section className="editor-group"><h2>{title}</h2><div className="editor-fields">{children}</div></section>;
}

export default function EditorForm() {
  const [content, setContent] = useState<InvitationContent>(defaultContent);
  const [selectedEvent, setSelectedEvent] = useState(0);
  const [status, setStatus] = useState("Changes save to this browser automatically.");
  const fileInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) setContent(parseContent(JSON.parse(saved)));
      } catch {
        setStatus("Saved data could not be read. The template defaults are shown.");
      }
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  function update(change: (draft: InvitationContent) => void) {
    const draft = structuredClone(content);
    change(draft);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(draft));
    setContent(draft);
    setStatus("Saved locally · Preview updates automatically");
  }

  function exportJson() {
    const blob = new Blob([JSON.stringify(content, null, 2)], { type: "application/json" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "panna-invitation-content.json";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }

  async function importJson(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const loaded = parseContent(JSON.parse(await file.text()));
      setContent(loaded);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(loaded));
      setStatus(`Imported ${file.name} · Preview updated`);
    } catch {
      setStatus("Could not import that file. Please choose a valid JSON export.");
    }
    event.target.value = "";
  }

  const event = content.events[selectedEvent];
  const places = Object.entries(content.places);

  return (
    <main className="editor-layout">
      <div className="editor-panel">
        <header className="editor-header">
          <Link href="/" className="editor-back">← Invitation</Link>
          <span className="editor-kicker">PANNA · CONTENT STUDIO</span>
          <h1>Make it yours.</h1>
          <p>Edit the invitation here. Your preview updates as you type; no build or code changes needed.</p>
          <div className="editor-actions">
            <button onClick={exportJson}>↓ Export JSON</button>
            <button onClick={() => fileInput.current?.click()}>↑ Import JSON</button>
            <input type="file" ref={fileInput} accept=".json,application/json" hidden onChange={importJson} />
            <button className="editor-reset" onClick={() => {
              if (!window.confirm("Reset all local invitation edits to the original demo content?")) return;
              localStorage.removeItem(STORAGE_KEY);
              setContent(defaultContent);
              setStatus("Original template restored.");
            }}>Reset</button>
          </div>
          <p className="editor-status" role="status">{status}</p>
        </header>

        <Group title="The couple & cover">
          <Field label="First name" value={content.first} onChange={(value) => update((draft) => { draft.first = value; draft.couple[0].name = value; })} />
          <Field label="Second name" value={content.second} onChange={(value) => update((draft) => { draft.second = value; draft.couple[1].name = value; })} />
          <Field label="Wedding hashtag" value={content.hashtag} onChange={(value) => update((draft) => { draft.hashtag = value; })} />
          <Field label="Welcome message" value={content.welcome} multiline onChange={(value) => update((draft) => { draft.welcome = value; })} />
        </Group>

        <Group title="Blessings & family">
          {content.invocations.map((line, i) => (
            <Field key={i} label={`Invocation ${i + 1}`} value={line} onChange={(value) => update((draft) => { draft.invocations[i] = value; })} />
          ))}
          {content.couple.map((person, i) => (
            <div className="editor-subgroup" key={i}>
              <h3>{person.name || `Person ${i + 1}`}&apos;s family</h3>
              {person.lines.map((line, j) => (
                <Field key={j} label={`Family line ${j + 1}`} value={line} onChange={(value) => update((draft) => { draft.couple[i].lines[j] = value; })} />
              ))}
            </div>
          ))}
        </Group>

        <Group title="Ceremonies">
          <div className="editor-event-tabs">
            {content.events.map((item, i) => (
              <button key={item.key} className={i === selectedEvent ? "selected" : ""} onClick={() => setSelectedEvent(i)}>{item.ev || `Event ${i + 1}`}</button>
            ))}
          </div>
          <Field label="Function title" value={event.ev} onChange={(value) => update((draft) => { draft.events[selectedEvent].ev = value; })} />
          <div className="editor-pair">
            <Field label="Day" value={event.day} onChange={(value) => update((draft) => { draft.events[selectedEvent].day = value; })} />
            <Field label="Date" value={event.date} onChange={(value) => update((draft) => { draft.events[selectedEvent].date = value; })} />
          </div>
          {event.times.map((time, i) => (
            <div className="editor-pair" key={i}>
              <Field label={`Part ${i + 1} label`} value={time.label || ""} onChange={(value) => update((draft) => { draft.events[selectedEvent].times[i].label = value; })} />
              <Field label={`Part ${i + 1} time`} value={time.time} onChange={(value) => update((draft) => { draft.events[selectedEvent].times[i].time = value; })} />
            </div>
          ))}
          <div className="editor-inline-actions">
            <button onClick={() => update((draft) => { draft.events[selectedEvent].times.push({ label: "", time: "" }); })}>+ Add time</button>
            {event.times.length > 1 && <button onClick={() => update((draft) => { draft.events[selectedEvent].times.pop(); })}>− Remove last time</button>}
          </div>
          <label className="editor-field"><span>Venue for this function</span>
            <select value={event.place} onChange={(e) => update((draft) => { draft.events[selectedEvent].place = e.target.value; })}>
              {places.map(([key, value]) => <option key={key} value={key}>{value.venue}</option>)}
            </select>
          </label>
          {event.quote.map((line, i) => (
            <Field key={i} label={`Couplet line ${i + 1}`} value={line} onChange={(value) => update((draft) => { draft.events[selectedEvent].quote[i] = value; })} />
          ))}
        </Group>

        <Group title="Venues & map links">
          {places.map(([key, place]) => (
            <div className="editor-subgroup" key={key}>
              <h3>{place.venue}</h3>
              <Field label="Venue name" value={place.venue} onChange={(value) => update((draft) => { draft.places[key].venue = value; })} />
              <Field label="Address shown on card" value={place.address.join(", ")} onChange={(value) => update((draft) => { draft.places[key].address = [value]; })} />
              <Field label="Google Maps search location" value={place.map} onChange={(value) => update((draft) => { draft.places[key].map = value; })} />
            </div>
          ))}
        </Group>

        <Group title="Closing page">
          <Field label="Closing title" value={content.closing.title} onChange={(value) => update((draft) => { draft.closing.title = value; })} />
          <Field label="Family name" value={content.closing.groups[0]?.[0] || ""} onChange={(value) => update((draft) => { draft.closing.groups = [[value]]; })} />
          {content.closing.calls.map((person, i) => (
            <div className="editor-pair" key={i}>
              <Field label="Contact name" value={person.name} onChange={(value) => update((draft) => { draft.closing.calls[i].name = value; })} />
              <Field label="Contact phone" value={person.phone} onChange={(value) => update((draft) => { draft.closing.calls[i].phone = value; })} />
            </div>
          ))}
        </Group>

        <Group title="Media">
          <p className="editor-note">Use filenames of files placed in <code>public/panna/</code>. The painted ceremony artwork stays the same unless you replace those WebP files.</p>
          <Field label="Background image" value={content.media.lake} onChange={(value) => update((draft) => { draft.media.lake = value; })} />
          <Field label="Wax seal image" value={content.media.seal} onChange={(value) => update((draft) => { draft.media.seal = value; })} />
          <Field label="Music file" value={content.media.music} onChange={(value) => update((draft) => { draft.media.music = value; })} />
        </Group>
        <p className="editor-footnote">These changes live in this browser only. Export the JSON to keep a copy or move it to another device. No guest data is sent to a server.</p>
      </div>
      <aside className="editor-preview">
        <div className="preview-heading"><span>LIVE PREVIEW</span><a href="/" target="_blank" rel="noopener noreferrer">Open full size ↗</a></div>
        <iframe title="Invitation live preview" src="/" />
      </aside>
    </main>
  );
}
