import { useEffect, useRef, useState, type FormEvent } from "react";

import { Button, type ButtonVariant } from "./components/Button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTrigger,
} from "./components/Dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./components/Tabs";
import { TextField } from "./components/TextField";
import { Tooltip, TooltipContent, TooltipTrigger } from "./components/Tooltip";
import { useEmailField } from "./examples/useEmailField";

import styles from "./App.module.css";

const SAVE_DELAY_MS = 1500;

// The Storybook address is injected at build time (VITE_STORYBOOK_URL, see CI).
// Locally there is none, and plain text is shown instead of a link.
const STORYBOOK_URL: string | undefined = import.meta.env.VITE_STORYBOOK_URL;
const STORYBOOK_LABEL = "in Storybook";

const VARIANTS = [
  { variant: "primary", label: "Primary" },
  { variant: "secondary", label: "Secondary" },
  { variant: "outline", label: "Outline" },
  { variant: "danger", label: "Danger" },
] as const satisfies readonly {
  variant: ButtonVariant;
  label: string;
}[];

const PROJECT_TABS = [
  {
    value: "overview",
    label: "Overview",
    text: "General project information: description, members and deadlines.",
  },
  {
    value: "activity",
    label: "Activity",
    text: "Latest changes and team comments.",
  },
  {
    value: "settings",
    label: "Settings",
    text: "Name, access and notification settings.",
  },
] as const;

function StorybookLink() {
  return STORYBOOK_URL ? (
    <a href={STORYBOOK_URL}>{STORYBOOK_LABEL}</a>
  ) : (
    STORYBOOK_LABEL
  );
}

function SubscribeForm() {
  const email = useEmailField();
  const [message, setMessage] = useState("");

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!email.validate()) {
      setMessage("");
      return;
    }

    email.reset();
    setMessage("Subscribed. This is a demo: nothing was sent.");
  };

  return (
    <form className={styles.form} noValidate onSubmit={handleSubmit}>
      <TextField
        {...email.fieldProps}
        label="Email"
        description="We will send a sign-in link to this address."
        type="email"
        name="email"
        autoComplete="email"
        required
        onChange={(event) => {
          email.fieldProps.onChange(event);
          setMessage("");
        }}
      />

      <div>
        <Button type="submit">Subscribe</Button>
      </div>

      <output className={styles.status}>{message}</output>
    </form>
  );
}

export default function App() {
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");
  const [deleteMessage, setDeleteMessage] = useState("");

  const saveTimer = useRef<number | undefined>(undefined);

  useEffect(() => {
    return () => {
      window.clearTimeout(saveTimer.current);
    };
  }, []);

  const handleSave = () => {
    setIsSaving(true);
    setSaveMessage("Saving…");

    saveTimer.current = window.setTimeout(() => {
      setIsSaving(false);
      setSaveMessage("Changes saved.");
    }, SAVE_DELAY_MS);
  };

  const handleDelete = () => {
    setDeleteMessage("Project deleted. This is a demo: nothing was deleted.");
  };

  return (
    <>
      <a className={styles.skipLink} href="#main">
        Skip to main content
      </a>

      <header className={styles.header}>
        <h1 className={styles.title}>a11y-ui-kit</h1>

        <p className={styles.lead}>
          Accessible React components built on Radix UI: keyboard navigation,
          ARIA and focus management. Full documentation and tests are{" "}
          <StorybookLink />.
        </p>
      </header>

      <main id="main" className={styles.main} tabIndex={-1}>
        <section className={styles.section} aria-labelledby="variants-title">
          <h2 id="variants-title" className={styles.sectionTitle}>
            Button: variants
          </h2>

          <div className={styles.row}>
            {VARIANTS.map(({ variant, label }) => (
              <Button key={variant} variant={variant}>
                {label}
              </Button>
            ))}
          </div>
        </section>

        <section className={styles.section} aria-labelledby="states-title">
          <h2 id="states-title" className={styles.sectionTitle}>
            Button: states
          </h2>

          <p className={styles.sectionText}>
            While saving, the button stays in the focus order but ignores
            clicks. The result is announced by screen readers through a live
            region.
          </p>

          <div className={styles.row}>
            <Button isLoading={isSaving} onClick={handleSave}>
              Save
            </Button>

            <Button disabled>Unavailable</Button>
          </div>

          <output className={styles.status}>{saveMessage}</output>
        </section>

        <section className={styles.section} aria-labelledby="dialog-title">
          <h2 id="dialog-title" className={styles.sectionTitle}>
            Dialog
          </h2>

          <p className={styles.sectionText}>
            Focus is trapped inside the dialog. Esc closes it and returns focus
            to the button that opened it.
          </p>

          <Dialog
            onOpenChange={(open) => {
              if (open) {
                setDeleteMessage("");
              }
            }}
          >
            <DialogTrigger asChild>
              <Button variant="danger">Delete project</Button>
            </DialogTrigger>

            <DialogContent title="Delete project?">
              <DialogDescription>
                This action cannot be undone. All project data will be deleted.
              </DialogDescription>

              <DialogFooter>
                <DialogClose asChild>
                  <Button variant="secondary">Cancel</Button>
                </DialogClose>

                <DialogClose asChild>
                  <Button variant="danger" onClick={handleDelete}>
                    Delete
                  </Button>
                </DialogClose>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          <output className={styles.status}>{deleteMessage}</output>
        </section>

        <section className={styles.section} aria-labelledby="tabs-title">
          <h2 id="tabs-title" className={styles.sectionTitle}>
            Tabs
          </h2>

          <p className={styles.sectionText}>
            Only the active tab is in the tab order. Arrow keys switch between
            tabs, and Tab moves focus into the open panel.
          </p>

          <Tabs defaultValue={PROJECT_TABS[0].value}>
            <TabsList aria-label="Project details">
              {PROJECT_TABS.map(({ value, label }) => (
                <TabsTrigger key={value} value={value}>
                  {label}
                </TabsTrigger>
              ))}
            </TabsList>

            {PROJECT_TABS.map(({ value, text }) => (
              <TabsContent key={value} value={value}>
                {text}
              </TabsContent>
            ))}
          </Tabs>
        </section>

        <section className={styles.section} aria-labelledby="tooltip-title">
          <h2 id="tooltip-title" className={styles.sectionTitle}>
            Tooltip
          </h2>

          <p className={styles.sectionText}>
            The tooltip opens on focus and hover, closes on Esc, and stays open
            while the pointer is over it. It does not open on touch screens, so
            nothing essential goes into a tooltip. The unavailable button uses
            aria-disabled: it receives focus and explains why the action is
            unavailable.
          </p>

          <div className={styles.row}>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="outline">Export</Button>
              </TooltipTrigger>

              <TooltipContent>Table as CSV, up to 10 MB</TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <Button aria-disabled="true">Send</Button>
              </TooltipTrigger>

              <TooltipContent>Fill in all fields to send</TooltipContent>
            </Tooltip>
          </div>
        </section>

        <section className={styles.section} aria-labelledby="field-title">
          <h2 id="field-title" className={styles.sectionTitle}>
            Text field
          </h2>

          <p className={styles.sectionText}>
            The field has a visible label, a hint and an error message, linked
            to it through aria-describedby. When a submitted form has an error,
            focus returns to the field.
          </p>

          <SubscribeForm />
        </section>

        <section className={styles.section} aria-labelledby="keys-title">
          <h2 id="keys-title" className={styles.sectionTitle}>
            Keyboard
          </h2>

          <p className={styles.sectionText}>
            The keys of every component, such as the arrows in tabs or Esc in a
            dialog, are listed in the documentation <StorybookLink />.
          </p>
        </section>
      </main>

      <footer className={styles.footer}>
        <p>Demo page. The goal of the project is WCAG 2.2 AA conformance.</p>
      </footer>
    </>
  );
}
