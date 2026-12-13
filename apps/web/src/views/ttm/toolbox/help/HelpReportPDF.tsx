import { Document, Page, StyleSheet, Text, View } from "@react-pdf/renderer";

import type { HelpDemographics } from "./demo";
import type { HelpResponses, HelpResult } from "./lib";
import { HELP_DOMAINS, markKey } from "./lib";

const styles = StyleSheet.create({
  page: { padding: 32, fontSize: 9, fontFamily: "Helvetica", color: "#0a2a00" },
  h1: { fontSize: 15, marginBottom: 2, fontFamily: "Helvetica-Bold" },
  h2: {
    fontSize: 10,
    marginTop: 8,
    marginBottom: 2,
    paddingVertical: 2,
    paddingHorizontal: 4,
    fontFamily: "Helvetica-Bold",
    color: "#ffffff",
    backgroundColor: "#1f2a37",
  },
  small: { fontSize: 7.5, color: "#5b6b55" },
  card: {
    borderWidth: 1,
    borderColor: "#d8e0d3",
    borderRadius: 4,
    padding: 8,
    marginTop: 8,
  },
  row: { flexDirection: "row" },
  pRow: {
    flexDirection: "row",
    borderBottomWidth: 0.5,
    borderBottomColor: "#e3e8df",
    paddingVertical: 2,
  },
  pName: { flex: 1 },
  pDal: { width: 90, textAlign: "right", fontFamily: "Helvetica-Bold" },
  pCounts: { width: 120, textAlign: "right", fontSize: 7.5, color: "#5b6b55" },
  skRow: {
    flexDirection: "row",
    paddingVertical: 1.5,
    borderBottomWidth: 0.25,
    borderBottomColor: "#eef1ec",
  },
  skId: { width: 36, fontSize: 7.5 },
  skAge: { width: 40, fontSize: 7.5, color: "#5b6b55" },
  skText: { flex: 1, fontSize: 7.5 },
  skMark: {
    width: 52,
    fontSize: 8,
    textAlign: "right",
    fontFamily: "Helvetica-Bold",
  },
  footer: {
    marginTop: 12,
    paddingTop: 6,
    borderTopWidth: 0.5,
    borderTopColor: "#c8d1c3",
  },
});

interface Props {
  demo: HelpDemographics;
  ageMonths: number | null;
  responses: HelpResponses;
  result: HelpResult;
  notes: string;
  includeDetail: boolean;
  generatedAt: string;
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ flex: 1 }}>
      <Text style={styles.small}>{label}</Text>
      <Text>{value || "—"}</Text>
    </View>
  );
}

export function HelpReportPDF({
  demo,
  ageMonths,
  responses,
  result,
  notes,
  includeDetail,
  generatedAt,
}: Props) {
  return (
    <Document>
      <Page size="LETTER" style={styles.page}>
        <Text style={styles.h1}>HELP Strands 0-3 Profile</Text>
        <Text style={styles.small}>
          Approximate developmental age levels (DALs), worked out with the
          booklet&apos;s profile rules. Generated {generatedAt}.
        </Text>

        <View style={styles.card}>
          <View style={[styles.row, { gap: 12 }]}>
            <Field label="Date of birth" value={demo.dob} />
            <Field label="Date of assessment" value={demo.assessmentDate} />
            <Field
              label="Prematurity (months)"
              value={
                demo.prematurityMonths ? String(demo.prematurityMonths) : ""
              }
            />
            <Field
              label="Age used (months)"
              value={ageMonths != null ? ageMonths.toFixed(1) : ""}
            />
          </View>
          <View style={[styles.row, { gap: 12, marginTop: 6 }]}>
            <Field label="Examiner" value={demo.examiner} />
            <Field label="Program" value={demo.program} />
            <Field label="Skills credited" value={String(result.entered)} />
            <Field label="Support (circled)" value={String(result.support)} />
          </View>
        </View>

        {HELP_DOMAINS.map((d) => (
          <View key={d.code} wrap={false}>
            <Text style={styles.h2}>
              {d.code} {d.name}
            </Text>
            {d.strands.map((s) => {
              const r = result.strands[s.key];
              if (s.sensory) {
                return (
                  <View key={s.key}>
                    <View style={styles.pRow}>
                      <Text style={styles.pName}>
                        # of hypersensitive responses (A+)
                      </Text>
                      <Text style={styles.pDal}>
                        {result.hypersensitive || "—"}
                      </Text>
                      <Text style={styles.pCounts} />
                    </View>
                    <View style={styles.pRow}>
                      <Text style={styles.pName}>
                        # of hyposensitive responses (A-)
                      </Text>
                      <Text style={styles.pDal}>
                        {result.hyposensitive || "—"}
                      </Text>
                      <Text style={styles.pCounts} />
                    </View>
                  </View>
                );
              }
              return (
                <View key={s.key} style={styles.pRow}>
                  <Text style={styles.pName}>
                    {s.code} {s.name}
                    {s.subsection ? `: ${s.subsection}` : ""}
                  </Text>
                  <Text style={styles.pDal}>
                    {r?.dal !== undefined && r.dal !== "" ? r.dal : "—"}
                  </Text>
                  <Text style={styles.pCounts}>
                    {r?.entered
                      ? `+${r.plus} ±${r.emerging} -${r.minus} A${r.atypical} N/A${r.na}`
                      : ""}
                  </Text>
                </View>
              );
            })}
          </View>
        ))}

        {notes.trim() ? (
          <View style={styles.card} wrap={false}>
            <Text style={[styles.small, { marginBottom: 2 }]}>Notes</Text>
            <Text>{notes}</Text>
          </View>
        ) : null}

        <View style={styles.footer}>
          <Text style={styles.small}>
            Key: OK = age level within the child&apos;s age, or the strand ends
            within 3 months of the child&apos;s age with the final skills
            credited +. A next to a level = some skills credited A. A alone =
            every skill assessed was atypical. N/A = strand not assessed. HELP
            is a curriculum-based assessment; levels are approximate. HELP®
            Strands 0-3 © Shine Early Learning, Inc.
          </Text>
        </View>
      </Page>

      {includeDetail ? (
        <Page size="LETTER" style={styles.page}>
          <Text style={styles.h1}>Skill detail</Text>
          <Text style={styles.small}>Every skill credited, by strand.</Text>
          {HELP_DOMAINS.flatMap((d) => d.strands).map((s) => {
            const rows = s.rows.filter((row) => responses[markKey(s, row)]);
            if (rows.length === 0) return null;
            return (
              <View key={s.key}>
                <Text style={styles.h2}>
                  {s.code} {s.name}
                  {s.subsection ? `: ${s.subsection}` : ""}
                </Text>
                {rows.map((row) => {
                  const m = responses[markKey(s, row)];
                  const credit = s.bilateral
                    ? `L ${m?.left ?? "·"}  R ${m?.right ?? "·"}`
                    : (m?.credit ?? "");
                  return (
                    <View key={row.id} style={styles.skRow} wrap={false}>
                      <Text style={styles.skId}>{row.id}</Text>
                      <Text style={styles.skAge}>{row.age}</Text>
                      <Text style={styles.skText}>{row.text}</Text>
                      <Text style={styles.skMark}>
                        {credit}
                        {m?.support ? " (O)" : ""}
                      </Text>
                    </View>
                  );
                })}
              </View>
            );
          })}
        </Page>
      ) : null}
    </Document>
  );
}
