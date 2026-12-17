import { WebLink } from "@/components/link";
import { Figure } from "@/components/figure";
import { Paper, paperMetadata } from "../components/paper";
import { SaveInterruption } from "./components/interruption";
import { SaveSequence } from "./components/sequence";

const SLUG = "when-a-save-is-really-saved";

export const metadata = paperMetadata(SLUG);

/** The paper on saving a file safely. Its text is as first published; only the design is new. */
export default function WhenASaveIsReallySaved() {
  return (
    <Paper slug={SLUG}>
      <p>
        You save a document, close the application, and expect to find your work
        when you come back. Getting that right takes more than writing the new
        contents to a file.
      </p>
      <p>
        Consider one document on a local Linux filesystem, with one process
        making changes. A common approach writes a temporary file beside the
        original, synchronizes it, replaces the original, then synchronizes the
        directory.
      </p>
      <Figure>
        <SaveSequence />
      </Figure>

      <h2>Keep the original until the replacement is ready</h2>
      <p>
        Opening the original file with truncation discards its contents before
        the replacement has finished writing. If the process stops halfway
        through, the destination can contain only part of the new document.
      </p>
      <p>
        Writing to a separate file leaves the original alone. Once the new file
        is complete,{" "}
        <WebLink href="https://man7.org/linux/man-pages/man2/rename.2.html">
          <code>rename</code>
        </WebLink>{" "}
        can replace the destination atomically on the same filesystem. A process
        opening that path gets the old file or the new one. A reader that
        already has the old file open can keep reading it.
      </p>
      <Figure caption="Destination after interruption during the write, before replacement.">
        <SaveInterruption />
      </Figure>

      <h2>Visible does not mean durable</h2>
      <p>
        Replacement changes which file the name points to. Surviving a machine
        crash is a separate concern.
      </p>
      <p>
        On Linux,{" "}
        <WebLink href="https://man7.org/linux/man-pages/man2/fsync.2.html">
          <code>fsync</code>
        </WebLink>{" "}
        waits for the device to report that the file&rsquo;s data and metadata
        have been synchronized. The directory entry needs its own
        synchronization. Sync the temporary file before replacement, then the
        directory afterwards. Check every result.
      </p>
      <p>
        If replacement succeeds but the directory sync fails, the new document
        may already be visible. The application cannot honestly report that
        nothing changed, or that durability was confirmed. It should keep the
        edits available and report the failure.
      </p>

      <h2>Test the interrupted save</h2>
      <p>
        Stop the writer at each boundary and reopen the destination in a fresh
        process. Inject write, sync, and replacement errors. Check the recovered
        document as well as what the application tells its user.
      </p>
      <p>
        Killing a process leaves the operating system running; it does not test
        power loss. SQLite&rsquo;s{" "}
        <WebLink href="https://sqlite.org/atomiccommit.html#_testing_atomic_commit_behavior">
          crash tests
        </WebLink>{" "}
        go further by simulating incomplete and reordered writes before checking
        recovery.
      </p>
      <p>
        This is a design outline, not a report on an Aro product. Permissions,
        concurrent writers, and the actual filesystem still need attention. The
        rule we would build around is straightforward: keep the previous work
        until its replacement is ready, and only claim the guarantee we have
        checked.
      </p>
    </Paper>
  );
}
