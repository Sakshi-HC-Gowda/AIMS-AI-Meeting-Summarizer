import { FileText } from "lucide-react";
import SectionCard from "../components/SectionCard";

function escapeHtml(text) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function renderRichText(text) {
  return {
    __html: escapeHtml(text).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>"),
  };
}

export default function OutputPage({ editableMeeting, summaryPoints }) {
  return (
    <div className="space-y-6">
      <SectionCard
        title="AI Output"
        subtitle="Generated meeting minutes in a clean, structured layout."
        icon={FileText}
      >
        {editableMeeting ? (
          <article className="rounded-[2rem] border border-slate-200 bg-white p-8">
            <header className="border-b border-slate-200 pb-6">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">Meeting Title</p>
              <h3 className="mt-3 text-3xl font-semibold text-slate-900">
                {editableMeeting.metadata?.title || "Untitled Meeting"}
              </h3>
            </header>

            <div className="mt-8 space-y-8">
              <section>
                <h4 className="text-sm font-semibold uppercase tracking-[0.22em] text-slate-500">Summary</h4>
                <ul className="mt-4 list-disc space-y-3 pl-5 text-base leading-8 text-slate-700">
                  {summaryPoints.length ? (
                    summaryPoints.map((point, index) => (
                      <li
                        key={`${point}-${index}`}
                        dangerouslySetInnerHTML={renderRichText(point)}
                      />
                    ))
                  ) : (
                    <li className="text-sm text-slate-500">No summary available yet.</li>
                  )}
                </ul>
              </section>

              <section>
                <h4 className="text-sm font-semibold uppercase tracking-[0.22em] text-slate-500">Key Topics</h4>
                <div className="mt-4 space-y-3">
                  {editableMeeting.decisions.length ? (
                    editableMeeting.decisions.map((decision, index) => (
                      <div key={`${decision}-${index}`} className="rounded-2xl border border-slate-200 px-4 py-3 text-sm text-slate-700">
                        {decision}
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-slate-500">No key points extracted yet.</p>
                  )}
                </div>
              </section>

            </div>
          </article>
        ) : (
          <p className="text-sm text-slate-500">Generate meeting minutes from the Processing Pipeline page first.</p>
        )}
      </SectionCard>
    </div>
  );
}
